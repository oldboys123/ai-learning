package com.hotel.ai.controller;

import com.hotel.ai.service.AIReportService;
import com.hotel.common.result.Result;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;

import java.util.Map;

/**
 * AI分析报告控制器
 */
@Slf4j
@RestController
@RequestMapping("/api/ai-analytics")
@RequiredArgsConstructor
public class AIAnalyticsController {

    private final AIReportService reportService;

    /**
     * 流式生成AI报告
     */
    @PostMapping(value = "/generate", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public Flux<String> generateReportStream(@RequestBody GenerateReportRequest request) {
        log.info("流式生成报告请求: type={}, startDate={}, endDate={}", 
            request.getReportType(), request.getStartDate(), request.getEndDate());
        
        return reportService.generateReportStream(
            request.getReportType(),
            request.getStartDate(),
            request.getEndDate()
        );
    }

    /**
     * 获取报告列表
     */
    @GetMapping("/reports")
    public Result<Map<String, Object>> getReports(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        log.info("获取报告列表: page={}, size={}", page, size);
        return Result.success(reportService.getReports(page, size));
    }

    /**
     * 获取报告详情
     */
    @GetMapping("/reports/{id}")
    public Result<Map<String, Object>> getReportDetail(@PathVariable Long id) {
        log.info("获取报告详情: id={}", id);
        return Result.success(reportService.getReportDetail(id));
    }

    /**
     * 删除报告
     */
    @DeleteMapping("/reports/{id}")
    public Result<Void> deleteReport(@PathVariable Long id) {
        log.info("删除报告: id={}", id);
        reportService.deleteReport(id);
        return Result.success();
    }

    /**
     * 请求DTO
     */
    @lombok.Data
    public static class GenerateReportRequest {
        private String reportType; // overview/finance/customer/room
        private String startDate;
        private String endDate;
    }
}
