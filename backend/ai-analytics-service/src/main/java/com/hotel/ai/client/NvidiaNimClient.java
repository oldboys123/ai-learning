package com.hotel.ai.client;

import lombok.Data;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;
import reactor.util.retry.Retry;

import java.time.Duration;
import java.util.List;
import java.util.Map;

/**
 * NVIDIA NIM API客户端
 * 调用NVIDIA大语言模型生成分析报告
 */
@Slf4j
@Component
public class NvidiaNimClient {

    @Value("${nvidia.api.key}")
    private String apiKey;

    @Value("${nvidia.api.url}")
    private String apiUrl;

    @Value("${nvidia.api.model:meta/llama3-70b-instruct}")
    private String model;

    @Value("${nvidia.api.max-tokens:2000}")
    private int maxTokens;

    @Value("${nvidia.api.temperature:0.7}")
    private double temperature;

    @Value("${nvidia.api.timeout:30000}")
    private int timeout;

    private final WebClient webClient;

    public NvidiaNimClient(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder
            .codecs(configurer -> configurer
                .defaultCodecs()
                .maxInMemorySize(1024 * 1024)) // 1MB buffer
            .build();
    }

    /**
     * 流式生成分析报告
     */
    public Flux<String> streamAnalysis(String prompt) {
        log.info("开始流式调用NVIDIA API");
        
        NvidiaApiRequest request = buildRequest(prompt);
        
        return webClient.post()
            .uri(apiUrl)
            .header("Authorization", "Bearer " + apiKey)
            .header("Content-Type", "application/json")
            .header("Accept", "text/event-stream")
            .bodyValue(request)
            .retrieve()
            .bodyToFlux(String.class)
            .timeout(Duration.ofMillis(timeout))
            .retryWhen(Retry.backoff(3, Duration.ofSeconds(1))
                .filter(throwable -> {
                    log.warn("NVIDIA API调用失败，准备重试", throwable);
                    return true;
                }))
            .doOnNext(chunk -> log.debug("收到流式数据块"))
            .doOnError(error -> log.error("NVIDIA API调用失败", error))
            .doOnComplete(() -> log.info("NVIDIA API流式调用完成"));
    }

    /**
     * 非流式生成分析报告
     */
    public Mono<String> generateAnalysis(String prompt) {
        log.info("开始调用NVIDIA API");
        
        NvidiaApiRequest request = buildRequest(prompt);
        
        return webClient.post()
            .uri(apiUrl)
            .header("Authorization", "Bearer " + apiKey)
            .header("Content-Type", "application/json")
            .bodyValue(request)
            .retrieve()
            .bodyToMono(NvidiaApiResponse.class)
            .timeout(Duration.ofMillis(timeout))
            .retryWhen(Retry.backoff(3, Duration.ofSeconds(1)))
            .map(response -> {
                if (response.getChoices() != null && !response.getChoices().isEmpty()) {
                    return response.getChoices().get(0).getMessage().getContent();
                }
                return "生成失败，无响应内容";
            })
            .doOnSuccess(result -> log.info("NVIDIA API调用成功"))
            .doOnError(error -> log.error("NVIDIA API调用失败", error));
    }

    /**
     * 构建API请求
     */
    private NvidiaApiRequest buildRequest(String prompt) {
        NvidiaApiRequest request = new NvidiaApiRequest();
        request.setModel(model);
        request.setMessages(List.of(
            Map.of("role", "system", "content", "你是一位专业的酒店经营分析师，擅长数据分析并提供经营建议。"),
            Map.of("role", "user", "content", prompt)
        ));
        request.setMax_tokens(maxTokens);
        request.setTemperature(temperature);
        request.setStream(true);
        return request;
    }

    /**
     * API请求DTO
     */
    @Data
    public static class NvidiaApiRequest {
        private String model;
        private List<Map<String, String>> messages;
        private int max_tokens;
        private double temperature;
        private boolean stream;
    }

    /**
     * API响应DTO
     */
    @Data
    public static class NvidiaApiResponse {
        private String id;
        private List<Choice> choices;
        private Usage usage;

        @Data
        public static class Choice {
            private int index;
            private Message message;
            private String finish_reason;
        }

        @Data
        public static class Message {
            private String role;
            private String content;
        }

        @Data
        public static class Usage {
            private int prompt_tokens;
            private int completion_tokens;
            private int total_tokens;
        }
    }
}
