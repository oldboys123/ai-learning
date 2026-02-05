package com.hotel.ai;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cloud.openfeign.EnableFeignClients;

/**
 * AI智能数据分析服务启动类
 * 
 * 功能：集成NVIDIA NIM API，为酒店管理系统提供智能数据分析能力
 * 包括：经营概览、财务分析、客户分析、房型分析
 * 
 * @author AI Assistant
 * @since 1.0.0
 */
@SpringBootApplication
@EnableDiscoveryClient
@EnableFeignClients(basePackages = "com.hotel.ai.client")
public class AIAnalyticsApplication {

    public static void main(String[] args) {
        SpringApplication.run(AIAnalyticsApplication.class, args);
        System.out.println("========================================");
        System.out.println("AI Analytics Service Started Successfully!");
        System.out.println("Port: 8086");
        System.out.println("Features: AI-powered hotel data analysis");
        System.out.println("========================================");
    }
}
