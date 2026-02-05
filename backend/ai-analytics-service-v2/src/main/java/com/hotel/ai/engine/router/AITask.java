package com.hotel.ai.engine.router;

import lombok.Data;
import lombok.Builder;
import java.util.Map;

/**
 * AI任务定义
 * 用于描述需要AI处理的任务类型和要求
 */
@Data
@Builder
public class AITask {
    
    /**
     * 任务类型
     */
    private TaskType type;
    
    /**
     * 任务内容/提示词
     */
    private String content;
    
    /**
     * 任务上下文数据
     */
    private Map<String, Object> context;
    
    /**
     * 期望响应时间（毫秒）
     */
    private Long expectedResponseTime;
    
    /**
     * 是否需要流式响应
     */
    private Boolean streamResponse;
    
    /**
     * 任务优先级
     */
    private Priority priority;
    
    /**
     * 任务类型枚举
     */
    public enum TaskType {
        TEXT_ANALYSIS,      // 文本分析（经营报告、财务分析）
        VISUALIZATION,      // 可视化（图表生成）
        CODE_GENERATION,    // 代码生成（SQL、数据分析代码）
        PREDICTION,         // 预测分析（入住率、收入预测）
        ANOMALY_DETECTION,  // 异常检测
        CHAT_DIALOG,        // 对话交互
        COMPLEX_REASONING,  // 复杂推理
        MULTIMODAL          // 多模态处理
    }
    
    /**
     * 优先级枚举
     */
    public enum Priority {
        LOW(1),
        NORMAL(2),
        HIGH(3),
        CRITICAL(4);
        
        private final int value;
        
        Priority(int value) {
            this.value = value;
        }
        
        public int getValue() {
            return value;
        }
    }
}
