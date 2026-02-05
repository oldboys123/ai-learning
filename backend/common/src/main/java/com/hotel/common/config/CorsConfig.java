package com.hotel.common.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;

/**
 * 跨域配置类
 * 
 * @author Auto Generated
 * @since 1.0
 */
@Configuration
public class CorsConfig {
    
    /**
     * CORS 过滤器配置
     * 
     * ⚠️ 安全提示：生产环境应该限制具体的域名，不要设置为 *
     */
    @Bean
    public CorsFilter corsFilter() {
        CorsConfiguration config = new CorsConfiguration();
        
        // 允许的域名（生产环境应该配置具体域名）
        config.addAllowedOriginPattern("*");  // 开发环境使用，生产环境请修改为具体域名
        // config.addAllowedOrigin("http://localhost:5173");
        // config.addAllowedOrigin("https://your-domain.com");
        
        // 允许携带 Cookie
        config.setAllowCredentials(true);
        
        // 允许的请求头
        config.addAllowedHeader("*");
        config.addAllowedHeader("Authorization");
        config.addAllowedHeader("Content-Type");
        config.addAllowedHeader("Accept");
        config.addAllowedHeader("X-Requested-With");
        
        // 允许的请求方法
        config.addAllowedMethod("GET");
        config.addAllowedMethod("POST");
        config.addAllowedMethod("PUT");
        config.addAllowedMethod("DELETE");
        config.addAllowedMethod("PATCH");
        config.addAllowedMethod("OPTIONS");
        
        // 预检请求缓存时间（秒）
        config.setMaxAge(3600L);
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        
        return new CorsFilter(source);
    }
}
