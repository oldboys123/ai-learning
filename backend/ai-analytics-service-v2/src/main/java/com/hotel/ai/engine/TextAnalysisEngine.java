package com.hotel.ai.engine;

import com.hotel.ai.engine.router.AITask;
import com.hotel.ai.engine.router.ModelRouter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

/**
 * 文本分析引擎
 * 使用LLM模型进行文本分析和报告生成
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class TextAnalysisEngine {

    private final ModelRouter modelRouter;
    private final MultiModelNvidiaClient nvidiaClient;
    
    /**
     * 生成经营分析报告
     */
    public Mono<String> generateBusinessReport(String data, String period) {
        AITask task = AITask.builder()
            .type(AITask.TaskType.TEXT_ANALYSIS)
            .content(buildBusinessPrompt(data, period))
            .priority(AITask.Priority.NORMAL)
            .streamResponse(false)
            .build();
        
        String modelId = modelRouter.route(task);
        return nvidiaClient.generate(modelId, task.getContent());
    }
    
    /**
     * 生成财务分析报告
     */
    public Mono<String> generateFinanceReport(String data, String period) {
        AITask task = AITask.builder()
            .type(AITask.TaskType.TEXT_ANALYSIS)
            .content(buildFinancePrompt(data, period))
            .priority(AITask.Priority.NORMAL)
            .streamResponse(false)
            .build();
        
        String modelId = modelRouter.route(task);
        return nvidiaClient.generate(modelId, task.getContent());
    }
    
    /**
     * 流式生成报告
     */
    public Flux<String> generateReportStream(String data, AITask.TaskType type) {
        AITask task = AITask.builder()
            .type(type)
            .content(data)
            .priority(AITask.Priority.NORMAL)
            .streamResponse(true)
            .build();
        
        String modelId = modelRouter.route(task);
        return nvidiaClient.generateStream(modelId, task.getContent());
    }
    
    /**
     * 构建经营分析提示词
     */
    private String buildBusinessPrompt(String data, String period) {
        return String.format("""
            你是一位专业的酒店经营分析师。请根据以下数据进行深度分析：
            
            【数据周期】%s
            
            【经营数据】
            %s
            
            请生成一份专业的经营分析报告，包含：
            1. 经营概况总结
            2. 趋势分析（同比/环比）
            3. 异常情况识别
            4. 改进建议（3-5条）
            5. 下阶段重点指标
            
            要求：专业但易懂，数据准确，建议可操作。
            """, period, data);
    }
    
    /**
     * 构建财务分析提示词
     */
    private String buildFinancePrompt(String data, String period) {
        return String.format("""
            你是一位资深财务分析师。请分析以下酒店财务数据：
            
            【数据周期】%s
            
            【财务数据】
            %s
            
            请提供：
            1. 财务健康度评估
            2. 收入结构分析
            3. 成本控制建议
            4. 现金流风险提示
            5. 盈利能力优化方案
            
            使用Markdown格式输出。
            """, period, data);
    }
}
