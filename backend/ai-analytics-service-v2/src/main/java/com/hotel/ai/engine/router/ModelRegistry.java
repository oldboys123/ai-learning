package com.hotel.ai.engine.router;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import javax.annotation.PostConstruct;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 模型注册表
 * 管理所有可用的NVIDIA NIM模型
 */
@Slf4j
@Component
public class ModelRegistry {

    private final Map<String, ModelInfo> models = new HashMap<>();
    
    /**
     * 初始化模型注册表
     */
    @PostConstruct
    public void init() {
        log.info("Initializing Model Registry with 41 NVIDIA models...");
        
        // 注册所有41个可用模型（基于测试结果）
        registerModel("nvidia/llama-3.3-nemotron-super-49b-v1", "NVIDIA", 
            ModelInfo.ModelCategory.LLM_SMALL, 0.52, 0.99, 0.002);
        
        registerModel("meta/llama-3.1-70b-instruct", "Meta", 
            ModelInfo.ModelCategory.LLM_SMALL, 0.54, 0.99, 0.002);
        
        registerModel("meta/llama-3.1-405b-instruct", "Meta", 
            ModelInfo.ModelCategory.LLM_LARGE, 0.61, 0.98, 0.01);
        
        registerModel("meta/llama-3.3-70b-instruct", "Meta", 
            ModelInfo.ModelCategory.LLM_SMALL, 0.61, 0.99, 0.002);
        
        registerModel("meta/llama-4-maverick-17b-128e-instruct", "Meta", 
            ModelInfo.ModelCategory.LLM_SMALL, 0.68, 0.98, 0.003);
        
        registerModel("meta/llama-3.2-11b-vision-instruct", "Meta", 
            ModelInfo.ModelCategory.MULTIMODAL, 0.73, 0.97, 0.005);
        
        registerModel("microsoft/phi-4-mini-instruct", "Microsoft", 
            ModelInfo.ModelCategory.LLM_SMALL, 0.73, 0.96, 0.001);
        
        registerModel("meta/llama-3.2-3b-instruct", "Meta", 
            ModelInfo.ModelCategory.LLM_SMALL, 0.74, 0.95, 0.001);
        
        registerModel("nvidia/nemotron-4-mini-hindi-4b-instruct", "NVIDIA", 
            ModelInfo.ModelCategory.LLM_SMALL, 0.74, 0.94, 0.001);
        
        registerModel("microsoft/phi-3-mini-4k-instruct", "Microsoft", 
            ModelInfo.ModelCategory.LLM_SMALL, 0.74, 0.95, 0.001);
        
        registerModel("openai/gpt-oss-120b", "OpenAI", 
            ModelInfo.ModelCategory.LLM_LARGE, 0.74, 0.98, 0.008);
        
        registerModel("qwen/qwen2.5-coder-7b-instruct", "Qwen", 
            ModelInfo.ModelCategory.CODE, 0.76, 0.97, 0.002);
        
        registerModel("openai/gpt-oss-20b", "OpenAI", 
            ModelInfo.ModelCategory.LLM_SMALL, 0.76, 0.97, 0.003);
        
        registerModel("meta/llama-4-scout-17b-16e-instruct", "Meta", 
            ModelInfo.ModelCategory.LLM_SMALL, 0.77, 0.96, 0.002);
        
        registerModel("mistralai/mathstral-7b-v0.1", "Mistral AI", 
            ModelInfo.ModelCategory.CODE, 0.77, 0.95, 0.002);
        
        registerModel("meta/llama-3.2-1b-instruct", "Meta", 
            ModelInfo.ModelCategory.LLM_SMALL, 0.78, 0.94, 0.001);
        
        registerModel("meta/llama-3.1-8b-instruct", "Meta", 
            ModelInfo.ModelCategory.LLM_SMALL, 0.79, 0.96, 0.001);
        
        registerModel("google/gemma-2-2b-it", "Google", 
            ModelInfo.ModelCategory.LLM_SMALL, 0.79, 0.94, 0.001);
        
        registerModel("qwen/qwen2.5-7b-instruct", "Qwen", 
            ModelInfo.ModelCategory.LLM_SMALL, 0.80, 0.96, 0.002);
        
        registerModel("mistralai/mistral-small-24b-instruct", "Mistral AI", 
            ModelInfo.ModelCategory.LLM_SMALL, 0.82, 0.95, 0.002);
        
        registerModel("qwen/qwq-32b", "Qwen", 
            ModelInfo.ModelCategory.REASONING, 0.83, 0.96, 0.004);
        
        registerModel("google/gemma-2-9b-it", "Google", 
            ModelInfo.ModelCategory.LLM_SMALL, 0.97, 0.94, 0.001);
        
        registerModel("mistralai/mixtral-8x7b-instruct-v0.1", "Mistral AI", 
            ModelInfo.ModelCategory.LLM_LARGE, 0.98, 0.95, 0.005);
        
        registerModel("qwen/qwen2-7b-instruct", "Qwen", 
            ModelInfo.ModelCategory.LLM_SMALL, 0.98, 0.95, 0.002);
        
        registerModel("ai21labs/jamba-1.5-mini-instruct", "AI21 Labs", 
            ModelInfo.ModelCategory.LLM_SMALL, 0.98, 0.93, 0.002);
        
        registerModel("mistralai/mistral-7b-instruct-v0.3", "Mistral AI", 
            ModelInfo.ModelCategory.LLM_SMALL, 1.04, 0.94, 0.002);
        
        registerModel("google/gemma-3-27b-it", "Google", 
            ModelInfo.ModelCategory.LLM_SMALL, 1.06, 0.95, 0.003);
        
        registerModel("microsoft/phi-3.5-mini-instruct", "Microsoft", 
            ModelInfo.ModelCategory.LLM_SMALL, 1.10, 0.94, 0.001);
        
        registerModel("deepseek-ai/deepseek-r1-distill-qwen-14b", "DeepSeek", 
            ModelInfo.ModelCategory.REASONING, 1.15, 0.96, 0.003);
        
        registerModel("microsoft/phi-4-multimodal-instruct", "Microsoft", 
            ModelInfo.ModelCategory.MULTIMODAL, 1.24, 0.95, 0.005);
        
        registerModel("google/gemma-3-1b-it", "Google", 
            ModelInfo.ModelCategory.LLM_SMALL, 1.28, 0.93, 0.001);
        
        registerModel("google/gemma-2-27b-it", "Google", 
            ModelInfo.ModelCategory.LLM_SMALL, 1.34, 0.94, 0.003);
        
        registerModel("nvidia/llama-3.1-nemotron-nano-8b-v1", "NVIDIA", 
            ModelInfo.ModelCategory.LLM_SMALL, 1.50, 0.93, 0.001);
        
        registerModel("microsoft/phi-3-mini-128k-instruct", "Microsoft", 
            ModelInfo.ModelCategory.LLM_SMALL, 1.63, 0.92, 0.001);
        
        registerModel("nvidia/nemotron-mini-4b-instruct", "NVIDIA", 
            ModelInfo.ModelCategory.LLM_SMALL, 1.64, 0.91, 0.001);
        
        registerModel("moonshotai/kimi-k2-instruct", "Moonshot AI", 
            ModelInfo.ModelCategory.CHAT, 1.69, 0.95, 0.004);
        
        registerModel("qwen/qwen3-235b-a22b", "Qwen", 
            ModelInfo.ModelCategory.LLM_LARGE, 1.74, 0.94, 0.01);
        
        registerModel("deepseek-ai/deepseek-r1-distill-qwen-7b", "DeepSeek", 
            ModelInfo.ModelCategory.REASONING, 1.84, 0.95, 0.002);
        
        registerModel("google/gemma-3-12b-it", "Google", 
            ModelInfo.ModelCategory.LLM_SMALL, 2.15, 0.93, 0.002);
        
        registerModel("google/gemma-3-4b-it", "Google", 
            ModelInfo.ModelCategory.LLM_SMALL, 3.0, 0.92, 0.001);
        
        registerModel("deepseek-ai/deepseek-v3.1", "DeepSeek", 
            ModelInfo.ModelCategory.LLM_LARGE, 4.47, 0.93, 0.008);
        
        log.info("Model Registry initialized with {} models", models.size());
    }
    
    /**
     * 注册模型
     */
    private void registerModel(String modelId, String provider, 
                               ModelInfo.ModelCategory category,
                               double avgResponseTime, double successRate, 
                               double costPer1KTokens) {
        ModelInfo model = ModelInfo.builder()
            .modelId(modelId)
            .name(modelId.substring(modelId.lastIndexOf('/') + 1))
            .provider(provider)
            .category(category)
            .avgResponseTime(avgResponseTime * 1000) // 转换为毫秒
            .successRate(successRate)
            .costPer1KTokens(costPer1KTokens)
            .available(true)
            .build();
        
        models.put(modelId, model);
    }
    
    /**
     * 根据类别获取模型
     */
    public List<ModelInfo> getModelsByCategory(ModelInfo.ModelCategory category) {
        return models.values().stream()
            .filter(m -> m.getCategory() == category)
            .filter(ModelInfo::getAvailable)
            .collect(Collectors.toList());
    }
    
    /**
     * 获取所有可用模型
     */
    public List<ModelInfo> getAllAvailableModels() {
        return models.values().stream()
            .filter(ModelInfo::getAvailable)
            .collect(Collectors.toList());
    }
    
    /**
     * 获取模型信息
     */
    public ModelInfo getModel(String modelId) {
        return models.get(modelId);
    }
    
    /**
     * 更新模型状态
     */
    public void updateModelAvailability(String modelId, boolean available) {
        ModelInfo model = models.get(modelId);
        if (model != null) {
            model.setAvailable(available);
            log.info("Model {} availability updated to {}", modelId, available);
        }
    }
}
