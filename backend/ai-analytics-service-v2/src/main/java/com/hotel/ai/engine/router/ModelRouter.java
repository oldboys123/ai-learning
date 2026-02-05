package com.hotel.ai.engine.router;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.stream.Collectors;

/**
 * 模型路由器
 * 根据任务类型智能选择最优的AI模型
 */
@Slf4j
@Component
public class ModelRouter {

    @Autowired
    private ModelRegistry modelRegistry;

    /**
     * 为任务选择最佳模型
     */
    public String route(AITask task) {
        log.info("Routing task: type={}, priority={}", task.getType(), task.getPriority());
        
        // 1. 获取候选模型
        List<ModelInfo> candidates = getCandidateModels(task);
        
        if (candidates.isEmpty()) {
            throw new RuntimeException("No available models for task type: " + task.getType());
        }
        
        // 2. 评分排序
        List<ModelScore> scoredModels = candidates.stream()
            .map(model -> new ModelScore(model, scoreModel(model, task)))
            .sorted(Comparator.comparing(ModelScore::getScore).reversed())
            .collect(Collectors.toList());
        
        // 3. 选择最佳模型
        ModelInfo selected = scoredModels.get(0).getModel();
        log.info("Selected model: {} (score: {})", 
            selected.getModelId(), 
            scoredModels.get(0).getScore());
        
        return selected.getModelId();
    }
    
    /**
     * 获取候选模型
     */
    private List<ModelInfo> getCandidateModels(AITask task) {
        return modelRegistry.getModelsByCategory(
            mapTaskTypeToCategory(task.getType())
        );
    }
    
    /**
     * 任务类型映射到模型类别
     */
    private ModelInfo.ModelCategory mapTaskTypeToCategory(AITask.TaskType type) {
        return switch (type) {
            case TEXT_ANALYSIS -> ModelInfo.ModelCategory.LLM_SMALL;
            case COMPLEX_REASONING -> ModelInfo.ModelCategory.LLM_LARGE;
            case VISUALIZATION, MULTIMODAL -> ModelInfo.ModelCategory.MULTIMODAL;
            case CODE_GENERATION -> ModelInfo.ModelCategory.CODE;
            case PREDICTION, ANOMALY_DETECTION -> ModelInfo.ModelCategory.REASONING;
            case CHAT_DIALOG -> ModelInfo.ModelCategory.CHAT;
            default -> ModelInfo.ModelCategory.LLM_SMALL;
        };
    }
    
    /**
     * 评分模型
     */
    private double scoreModel(ModelInfo model, AITask task) {
        double score = 0.0;
        
        // 性能评分 (40%)
        score += model.getPerformanceScore() * 0.4;
        
        // 成功率评分 (30%)
        if (model.getSuccessRate() != null) {
            score += model.getSuccessRate() * 30;
        }
        
        // 响应时间评分 (20%)
        if (model.getAvgResponseTime() != null) {
            double timeScore = Math.max(0, 1 - (model.getAvgResponseTime() / 3000));
            score += timeScore * 20;
        }
        
        // 成本评分 (10%) - 成本越低越好
        if (model.getCostPer1KTokens() != null) {
            double costScore = Math.max(0, 1 - (model.getCostPer1KTokens() / 0.02));
            score += costScore * 10;
        }
        
        // 优先级加成
        if (task.getPriority() == AITask.Priority.CRITICAL) {
            // 关键任务优先选择最快模型
            if (model.getAvgResponseTime() != null && model.getAvgResponseTime() < 1000) {
                score += 10;
            }
        }
        
        return score;
    }
    
    /**
     * 模型评分内部类
     */
    private static class ModelScore {
        private final ModelInfo model;
        private final double score;
        
        public ModelScore(ModelInfo model, double score) {
            this.model = model;
            this.score = score;
        }
        
        public ModelInfo getModel() {
            return model;
        }
        
        public double getScore() {
            return score;
        }
    }
}
