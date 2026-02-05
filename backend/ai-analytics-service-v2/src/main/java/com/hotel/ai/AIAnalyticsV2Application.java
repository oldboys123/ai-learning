package com.hotel.ai;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cloud.openfeign.EnableFeignClients;

/**
 * AI智能分析服务V2启动类
 * 支持41个NVIDIA NIM模型的多模型AI平台
 * 
 * @author AI Assistant
 * @since 2.0.0
 */
@SpringBootApplication
@EnableDiscoveryClient
@EnableFeignClients(basePackages = "com.hotel.ai.client")
public class AIAnalyticsV2Application {

    public static void main(String[] args) {
        SpringApplication.run(AIAnalyticsV2Application.class, args);
        System.out.println("========================================");
        System.out.println("AI Analytics Service V2 Started!");
        System.out.println("Port: 8087");
        System.out.println("Features: Multi-Model AI Platform");
        System.out.println("Models: 41 NVIDIA NIM Models");
        System.out.println("========================================");
    }
}
