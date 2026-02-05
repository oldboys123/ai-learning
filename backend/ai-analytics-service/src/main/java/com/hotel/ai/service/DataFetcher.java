package com.hotel.ai.service;

import com.hotel.ai.client.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;

/**
 * 数据聚合服务
 * 并行从各微服务获取统计数据
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class DataFetcher {

    private final RoomClient roomClient;
    private final OrderClient orderClient;
    private final CustomerClient customerClient;
    private final FinanceClient financeClient;

    /**
     * 获取所有维度的统计数据
     */
    public Map<String, Object> fetchAllData(String startDate, String endDate) {
        log.info("开始聚合数据: {} 至 {}", startDate, endDate);
        
        try {
            // 并行获取各服务数据
            CompletableFuture<Map<String, Object>> roomStats = CompletableFuture
                .supplyAsync(() -> roomClient.getStats(startDate, endDate))
                .orTimeout(10, TimeUnit.SECONDS)
                .exceptionally(ex -> {
                    log.error("获取房间统计数据失败", ex);
                    return Map.of("error", "获取房间数据失败");
                });

            CompletableFuture<Map<String, Object>> orderStats = CompletableFuture
                .supplyAsync(() -> orderClient.getStats(startDate, endDate))
                .orTimeout(10, TimeUnit.SECONDS)
                .exceptionally(ex -> {
                    log.error("获取订单统计数据失败", ex);
                    return Map.of("error", "获取订单数据失败");
                });

            CompletableFuture<Map<String, Object>> customerStats = CompletableFuture
                .supplyAsync(() -> customerClient.getStats(startDate, endDate))
                .orTimeout(10, TimeUnit.SECONDS)
                .exceptionally(ex -> {
                    log.error("获取客户统计数据失败", ex);
                    return Map.of("error", "获取客户数据失败");
                });

            CompletableFuture<Map<String, Object>> financeStats = CompletableFuture
                .supplyAsync(() -> financeClient.getStats(startDate, endDate))
                .orTimeout(10, TimeUnit.SECONDS)
                .exceptionally(ex -> {
                    log.error("获取财务统计数据失败", ex);
                    return Map.of("error", "获取财务数据失败");
                });

            // 等待所有任务完成
            CompletableFuture.allOf(roomStats, orderStats, customerStats, financeStats).join();

            // 组合结果
            Map<String, Object> result = Map.of(
                "room", roomStats.get(),
                "order", orderStats.get(),
                "customer", customerStats.get(),
                "finance", financeStats.get(),
                "period", Map.of("startDate", startDate, "endDate", endDate)
            );

            log.info("数据聚合完成");
            return result;
            
        } catch (Exception e) {
            log.error("数据聚合失败", e);
            throw new RuntimeException("数据聚合失败: " + e.getMessage(), e);
        }
    }
}
