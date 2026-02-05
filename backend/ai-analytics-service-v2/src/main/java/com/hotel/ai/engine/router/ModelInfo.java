package com.hotel.ai.engine.router;

import lombok.Data;
import lombok.Builder;
import java.time.LocalDateTime;

/**
 * 模型信息
 * 存储NVIDIA NIM API模型的元数据和性能指标
 */
@Data
@Builder
public class ModelInfo {
    
    /**
     * 模型ID（NVIDIA API格式）
     */
    private String modelId;
    
    /**
     * 模型名称（友好显示）
     */
    private String name;
    
    /**
     * 提供商（NVIDIA/Meta/Qwen等）
     */
    private String provider;
    
    /**
     * 模型类别
     */
    private ModelCategory category;
    
    /**
     * 支持的上下文长度
     */
    private Integer contextLength;
    
    /**
     * 模型能力描述
     */
    private String capabilities;
    
    /**
     * 平均响应时间（毫秒）
     */
    private Double avgResponseTime;
    
    /**
     * 成功率（0-1）
     */
    private Double successRate;
    
    /**
     * 成本估算（每1K tokens）
     */
    private Double costPer1KTokens;
    
    /**
     * 是否可用
     */
    private Boolean available;
    
    /**
     * 最后更新时间
     */
    private LocalDateTime lastUpdated;
    
    /**
     * 模型类别枚举
     */
    public enum ModelCategory {
        LLM_SMALL,      // 小参数LLM（快速响应）
        LLM_LARGE,      // 大参数LLM（复杂推理）
        MULTIMODAL,     // 多模态（文本+图像）
        CODE,           // 代码专用
        REASONING,      // 推理专用
        CHAT            // 对话优化
    }
    
    /**
     * 获取模型性能评分
     * 综合考虑响应时间和成功率
     */
    public Double getPerformanceScore() {
        if (avgResponseTime == null || successRate == null) {
            return 0.0;
        }
        // 响应时间越短越好，成功率越高越好
        double timeScore = Math.max(0, 1 - (avgResponseTime / 5000)); // 5秒内满分
        return (timeScore * 0.4 + successRate * 0.6) * 100;
    }
}
