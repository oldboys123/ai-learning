package com.hotel.ai.engine;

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
 * 多模型NVIDIA客户端
 * 支持调用41个不同的NVIDIA NIM模型
 */
@Slf4j
@Component
public class MultiModelNvidiaClient {

    @Value("${nvidia.api.key}")
    private String apiKey;

    @Value("${nvidia.api.url:https://integrate.api.nvidia.com/v1/chat/completions}")
    private String apiUrl;

    private final WebClient webClient;

    public MultiModelNvidiaClient(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder
            .codecs(configurer -> configurer
                .defaultCodecs()
                .maxInMemorySize(1024 * 1024))
            .build();
    }

    /**
     * 使用指定模型生成文本
     */
    public Mono<String> generate(String modelId, String prompt) {
        log.info("Generating with model: {}", modelId);
        
        NvidiaRequest request = buildRequest(modelId, prompt, false);
        
        return webClient.post()
            .uri(apiUrl)
            .header("Authorization", "Bearer " + apiKey)
            .header("Content-Type", "application/json")
            .bodyValue(request)
            .retrieve()
            .bodyToMono(NvidiaResponse.class)
            .timeout(Duration.ofSeconds(60))
            .retryWhen(Retry.backoff(3, Duration.ofSeconds(1))
                .doBeforeRetry(signal -> log.warn("Retrying API call, attempt: {}", signal.totalRetries())))
            .map(response -> extractContent(response))
            .doOnSuccess(result -> log.info("Generation successful with model: {}", modelId))
            .doOnError(error -> log.error("Generation failed with model: {}", modelId, error));
    }

    /**
     * 使用指定模型流式生成
     */
    public Flux<String> generateStream(String modelId, String prompt) {
        log.info("Streaming generation with model: {}", modelId);
        
        NvidiaRequest request = buildRequest(modelId, prompt, true);
        
        return webClient.post()
            .uri(apiUrl)
            .header("Authorization", "Bearer " + apiKey)
            .header("Content-Type", "application/json")
            .header("Accept", "text/event-stream")
            .bodyValue(request)
            .retrieve()
            .bodyToFlux(String.class)
            .timeout(Duration.ofSeconds(120))
            .retryWhen(Retry.backoff(2, Duration.ofSeconds(1)))
            .doOnNext(chunk -> log.debug("Received chunk from model: {}", modelId))
            .doOnError(error -> log.error("Stream error with model: {}", modelId, error));
    }

    /**
     * 构建请求体
     */
    private NvidiaRequest buildRequest(String modelId, String prompt, boolean stream) {
        NvidiaRequest request = new NvidiaRequest();
        request.setModel(modelId);
        request.setMessages(List.of(
            Map.of("role", "system", "content", "You are a professional hotel management analyst."),
            Map.of("role", "user", "content", prompt)
        ));
        request.setMax_tokens(2000);
        request.setTemperature(0.7);
        request.setStream(stream);
        return request;
    }

    /**
     * 提取响应内容
     */
    private String extractContent(NvidiaResponse response) {
        if (response.getChoices() != null && !response.getChoices().isEmpty()) {
            return response.getChoices().get(0).getMessage().getContent();
        }
        return "Error: No content generated";
    }

    // DTO classes
    public static class NvidiaRequest {
        private String model;
        private List<Map<String, String>> messages;
        private int max_tokens;
        private double temperature;
        private boolean stream;

        // Getters and setters
        public String getModel() { return model; }
        public void setModel(String model) { this.model = model; }
        public List<Map<String, String>> getMessages() { return messages; }
        public void setMessages(List<Map<String, String>> messages) { this.messages = messages; }
        public int getMax_tokens() { return max_tokens; }
        public void setMax_tokens(int max_tokens) { this.max_tokens = max_tokens; }
        public double getTemperature() { return temperature; }
        public void setTemperature(double temperature) { this.temperature = temperature; }
        public boolean isStream() { return stream; }
        public void setStream(boolean stream) { this.stream = stream; }
    }

    public static class NvidiaResponse {
        private List<Choice> choices;

        public List<Choice> getChoices() { return choices; }
        public void setChoices(List<Choice> choices) { this.choices = choices; }

        public static class Choice {
            private Message message;
            public Message getMessage() { return message; }
            public void setMessage(Message message) { this.message = message; }
        }

        public static class Message {
            private String content;
            public String getContent() { return content; }
            public void setContent(String content) { this.content = content; }
        }
    }
}
