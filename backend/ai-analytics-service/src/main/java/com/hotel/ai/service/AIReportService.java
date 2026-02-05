package com.hotel.ai.service;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.hotel.ai.client.NvidiaNimClient;
import com.hotel.ai.entity.AIReport;
import com.hotel.ai.mapper.AIReportMapper;
import com.hotel.ai.util.DataMasker;
import com.hotel.ai.util.PromptManager;
import com.hotel.auth.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.context.request.ServletRequestAttributes;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;
import reactor.core.scheduler.Schedulers;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.concurrent.TimeUnit;

/**
 * AI报告服务
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AIReportService {

    private final DataFetcher dataFetcher;
    private final DataMasker dataMasker;
    private final PromptManager promptManager;
    private final NvidiaNimClient nvidiaNimClient;
    private final RedisTemplate<String, String> redisTemplate;
    private final AIReportMapper reportMapper;
    private final JwtUtil jwtUtil;

    /**
     * 从JWT Token获取当前用户的酒店ID
     */
    private Long getCurrentHotelId() {
        try {
            javax.servlet.http.HttpServletRequest request = ((ServletRequestAttributes) 
                org.springframework.web.context.request.RequestContextHolder.getRequestAttributes()).getRequest();
            String token = request.getHeader("Authorization");
            if (token != null && token.startsWith("Bearer ")) {
                token = token.substring(7);
                Map<String, Object> claims = jwtUtil.parseToken(token);
                Object hotelIdObj = claims.get("hotelId");
                if (hotelIdObj != null) {
                    return Long.parseLong(hotelIdObj.toString());
                }
            }
        } catch (Exception e) {
            log.warn("获取当前用户酒店ID失败，使用默认值: {}", e.getMessage());
        }
        return 1L;
    }

    /**
     * 流式生成报告
     */
    public Flux<String> generateReportStream(String reportType, String startDate, String endDate) {
        // 检查缓存
        String cacheKey = buildCacheKey(reportType, startDate, endDate);
        String cachedReport = redisTemplate.opsForValue().get(cacheKey);
        
        if (cachedReport != null) {
            log.info("返回缓存的报告");
            return Flux.just("data: " + cachedReport);
        }

        return Mono.fromCallable(() -> {
            // 1. 获取数据
            Map<String, Object> data = dataFetcher.fetchAllData(startDate, endDate);
            
            // 2. 脱敏处理
            Map<String, Object> maskedData = dataMasker.maskSensitiveData(data);
            
            // 3. 构建提示词
            String prompt = promptManager.buildAnalysisPrompt(maskedData, reportType);
            
            return prompt;
        })
        .subscribeOn(Schedulers.boundedElastic())
        .flatMapMany(prompt -> {
            // 4. 调用NVIDIA API流式生成
            return nvidiaNimClient.streamAnalysis(prompt)
                .map(chunk -> "data: " + chunk);
        })
        .timeout(Duration.ofSeconds(60))
        .doOnError(error -> log.error("生成报告失败", error));
    }

    /**
     * 获取报告列表
     */
    public Map<String, Object> getReports(int page, int size) {
        Page<AIReport> pageParam = new Page<>(page, size);
        QueryWrapper<AIReport> wrapper = new QueryWrapper<>();
        wrapper.orderByDesc("created_at");
        
        Page<AIReport> result = reportMapper.selectPage(pageParam, wrapper);
        
        return Map.of(
            "total", result.getTotal(),
            "list", result.getRecords()
        );
    }

    /**
     * 获取报告详情
     */
    public Map<String, Object> getReportDetail(Long id) {
        AIReport report = reportMapper.selectById(id);
        if (report == null) {
            return Map.of("error", "报告不存在");
        }
        return Map.of(
            "id", report.getId(),
            "title", report.getTitle(),
            "content", report.getContent(),
            "reportType", report.getReportType(),
            "status", report.getStatus(),
            "tokensUsed", report.getTokensUsed(),
            "cost", report.getCost(),
            "createdAt", report.getCreatedAt()
        );
    }

    /**
     * 删除报告
     */
    public void deleteReport(Long id) {
        reportMapper.deleteById(id);
        log.info("删除报告: {}", id);
    }

    /**
     * 保存报告到数据库
     */
    public AIReport saveReport(String reportType, String startDate, String endDate, 
                               String title, String content, Integer tokensUsed, BigDecimal cost) {
        AIReport report = new AIReport();
        report.setHotelId(getCurrentHotelId()); // ✅ 已修复：从上下文获取酒店ID
        report.setReportType(reportType);
        report.setStartDate(LocalDate.parse(startDate));
        report.setEndDate(LocalDate.parse(endDate));
        report.setTitle(title);
        report.setContent(content);
        report.setStatus("completed");
        report.setTokensUsed(tokensUsed);
        report.setCost(cost);
        report.setCreatedAt(LocalDateTime.now());
        report.setUpdatedAt(LocalDateTime.now());
        
        reportMapper.insert(report);
        log.info("保存报告成功: id={}", report.getId());
        return report;
    }

    /**
     * 构建缓存key
     */
    private String buildCacheKey(String reportType, String startDate, String endDate) {
        return String.format("ai:report:%s:%s:%s", reportType, startDate, endDate);
    }
}
