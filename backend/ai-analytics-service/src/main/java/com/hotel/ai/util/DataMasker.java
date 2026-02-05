package com.hotel.ai.util;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.Map;

/**
 * 数据脱敏工具
 * 保护客户敏感信息
 */
@Slf4j
@Component
public class DataMasker {

    /**
     * 手机号脱敏
     * 13812345678 -> 138****5678
     */
    public String maskPhone(String phone) {
        if (phone == null || phone.length() < 7) {
            return phone;
        }
        return phone.substring(0, 3) + "****" + phone.substring(phone.length() - 4);
    }

    /**
     * 身份证号脱敏
     * 310101199001011234 -> 310***********1234
     */
    public String maskIdCard(String idCard) {
        if (idCard == null || idCard.length() < 8) {
            return idCard;
        }
        return idCard.substring(0, 3) + "***********" + idCard.substring(idCard.length() - 4);
    }

    /**
     * 姓名脱敏
     * 张三 -> 张*
     * 张三丰 -> 张*丰
     */
    public String maskName(String name) {
        if (name == null || name.isEmpty()) {
            return name;
        }
        if (name.length() == 2) {
            return name.substring(0, 1) + "*";
        }
        return name.substring(0, 1) + "*" + name.substring(name.length() - 1);
    }

    /**
     * 对数据进行脱敏处理
     */
    @SuppressWarnings("unchecked")
    public Map<String, Object> maskSensitiveData(Map<String, Object> data) {
        if (data == null) {
            return null;
        }

        // 递归处理Map
        for (Map.Entry<String, Object> entry : data.entrySet()) {
            Object value = entry.getValue();
            
            if (value instanceof String) {
                String str = (String) value;
                // 检测并脱敏手机号
                if (isPhoneNumber(str)) {
                    entry.setValue(maskPhone(str));
                }
                // 检测并脱敏身份证号
                else if (isIdCard(str)) {
                    entry.setValue(maskIdCard(str));
                }
            } else if (value instanceof Map) {
                entry.setValue(maskSensitiveData((Map<String, Object>) value));
            }
        }

        return data;
    }

    /**
     * 判断是否为手机号
     */
    private boolean isPhoneNumber(String str) {
        return str != null && str.matches("^1[3-9]\\d{9}$");
    }

    /**
     * 判断是否为身份证号
     */
    private boolean isIdCard(String str) {
        return str != null && str.matches("^\\d{17}[\\dXx]$|^\\d{15}$");
    }
}
