package com.hotel.ai.util;

import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.util.StreamUtils;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Map;

/**
 * 提示词管理器
 * 加载和管理AI分析提示词模板
 */
@Slf4j
@Component
public class PromptManager {

    private static final String TEMPLATE_PATH = "prompts/";

    /**
     * 构建分析提示词
     */
    public String buildAnalysisPrompt(Map<String, Object> data, String analysisType) {
        String template = loadTemplate(analysisType);
        String formattedData = formatData(data);
        
        return template
            .replace("{{data}}", formattedData)
            .replace("{{startDate}}", getStartDate(data))
            .replace("{{endDate}}", getEndDate(data));
    }

    /**
     * 加载模板文件
     */
    private String loadTemplate(String type) {
        String filename = switch (type) {
            case "overview" -> "analytics_overview.txt";
            case "finance" -> "analytics_finance.txt";
            case "customer" -> "analytics_customer.txt";
            case "room" -> "analytics_room.txt";
            default -> "analytics_overview.txt";
        };

        try {
            ClassPathResource resource = new ClassPathResource(TEMPLATE_PATH + filename);
            return StreamUtils.copyToString(resource.getInputStream(), StandardCharsets.UTF_8);
        } catch (IOException e) {
            log.error("加载模板文件失败: {}", filename, e);
            return getDefaultTemplate(type);
        }
    }

    /**
     * 格式化数据为字符串
     */
    private String formatData(Map<String, Object> data) {
        StringBuilder sb = new StringBuilder();
        formatMap(data, sb, 0);
        return sb.toString();
    }

    @SuppressWarnings("unchecked")
    private void formatMap(Map<String, Object> map, StringBuilder sb, int indent) {
        String prefix = "  ".repeat(indent);
        for (Map.Entry<String, Object> entry : map.entrySet()) {
            Object value = entry.getValue();
            if (value instanceof Map) {
                sb.append(prefix).append(entry.getKey()).append(":\n");
                formatMap((Map<String, Object>) value, sb, indent + 1);
            } else {
                sb.append(prefix).append(entry.getKey()).append(": ").append(value).append("\n");
            }
        }
    }

    @SuppressWarnings("unchecked")
    private String getStartDate(Map<String, Object> data) {
        if (data.containsKey("period")) {
            Map<String, Object> period = (Map<String, Object>) data.get("period");
            return (String) period.getOrDefault("startDate", "未知");
        }
        return "未知";
    }

    @SuppressWarnings("unchecked")
    private String getEndDate(Map<String, Object> data) {
        if (data.containsKey("period")) {
            Map<String, Object> period = (Map<String, Object>) data.get("period");
            return (String) period.getOrDefault("endDate", "未知");
        }
        return "未知";
    }

    /**
     * 默认模板（当文件加载失败时使用）
     */
    private String getDefaultTemplate(String type) {
        return """
            你是一位专业的酒店经营分析师。请根据以下数据进行深度分析：
            
            【数据周期】{{startDate}} 至 {{endDate}}
            
            【经营数据】
            {{data}}
            
            请生成一份专业的分析报告，包含以下内容：
            1. 经营概况总结（关键指标解读）
            2. 趋势分析（同比/环比变化）
            3. 异常情况识别
            4. 改进建议（3-5条可执行建议）
            5. 下阶段重点关注的指标
            
            要求：
            - 使用专业但易懂的语言
            - 数据要准确引用
            - 建议要具体可操作
            - 报告字数控制在1000-1500字
            """;
    }
}
