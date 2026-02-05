package com.hotel.ai.engine.sql;

import com.hotel.ai.engine.router.AITask;
import com.hotel.ai.engine.router.ModelRouter;
import com.hotel.ai.engine.MultiModelNvidiaClient;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Mono;

/**
 * SQL生成引擎
 * 使用代码生成模型将自然语言转换为SQL查询
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class SQLGenerationEngine {

    private final ModelRouter modelRouter;
    private final MultiModelNvidiaClient nvidiaClient;
    
    /**
     * 自然语言转SQL
     */
    public Mono<String> generateSQL(String naturalLanguageQuery, String schema) {
        AITask task = AITask.builder()
            .type(AITask.TaskType.CODE_GENERATION)
            .content(buildSQLPrompt(naturalLanguageQuery, schema))
            .priority(AITask.Priority.NORMAL)
            .streamResponse(false)
            .build();
        
        String modelId = modelRouter.route(task);
        return nvidiaClient.generate(modelId, task.getContent())
            .map(this::extractSQL);
    }
    
    /**
     * 解释SQL查询
     */
    public Mono<String> explainSQL(String sql) {
        AITask task = AITask.builder()
            .type(AITask.TaskType.TEXT_ANALYSIS)
            .content(buildExplainPrompt(sql))
            .priority(AITask.Priority.NORMAL)
            .streamResponse(false)
            .build();
        
        String modelId = modelRouter.route(task);
        return nvidiaClient.generate(modelId, task.getContent());
    }
    
    /**
     * 构建SQL生成提示词
     */
    private String buildSQLPrompt(String query, String schema) {
        return String.format("""
            你是一位专业的SQL工程师。请将以下自然语言查询转换为标准的MySQL SQL语句。
            
            【数据库Schema】
            %s
            
            【用户查询】
            %s
            
            要求：
            1. 只返回SQL语句，不要解释
            2. 使用标准MySQL语法
            3. 添加适当的WHERE条件
            4. 使用JOIN时指定连接条件
            5. 添加LIMIT防止大数据量查询
            
            SQL:
            """, schema, query);
    }
    
    /**
     * 构建SQL解释提示词
     */
    private String buildExplainPrompt(String sql) {
        return String.format("""
            请解释以下SQL查询的含义和作用：
            
            ```sql
            %s
            ```
            
            请用中文解释：
            1. 这个查询做什么
            2. 涉及哪些表
            3. 返回什么结果
            4. 性能注意事项
            """, sql);
    }
    
    /**
     * 从响应中提取SQL
     */
    private String extractSQL(String response) {
        // 提取SQL代码块
        if (response.contains("```sql")) {
            int start = response.indexOf("```sql") + 6;
            int end = response.indexOf("```", start);
            if (end > start) {
                return response.substring(start, end).trim();
            }
        }
        // 如果没有代码块，返回整个响应
        return response.trim();
    }
}
