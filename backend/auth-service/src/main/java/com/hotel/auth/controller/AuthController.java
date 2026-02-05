package com.hotel.auth.controller;

import com.hotel.auth.service.AuthService;
import com.hotel.auth.util.JwtUtil;
import com.hotel.common.result.Result;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.util.Map;

/**
 * 认证控制器
 * 
 * @author Auto Generated
 * @since 1.0
 */
@Slf4j
@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final JwtUtil jwtUtil;

    /**
     * 用户登录
     */
    @PostMapping("/login")
    public Result<Map<String, Object>> login(@Valid @RequestBody LoginRequest request) {
        // 日志脱敏：隐藏部分用户名
        String maskedUsername = maskUsername(request.getUsername());
        log.info("用户登录: {}", maskedUsername);
        
        Map<String, Object> result = authService.login(request.getUsername(), request.getPassword());
        return Result.success(result);
    }

    /**
     * 刷新令牌
     */
    @PostMapping("/refresh")
    public Result<Map<String, Object>> refreshToken(@Valid @RequestBody RefreshRequest request) {
        log.info("刷新令牌");
        Map<String, Object> result = authService.refreshToken(request.getRefreshToken());
        return Result.success(result);
    }

    /**
     * 获取当前用户信息
     */
    @GetMapping("/me")
    public Result<Map<String, Object>> getCurrentUser(@RequestHeader("Authorization") String authHeader) {
        String token = authHeader.replace("Bearer ", "");
        Map<String, Object> userInfo = authService.getUserInfo(token);
        return Result.success(userInfo);
    }

    /**
     * 登出
     */
    @PostMapping("/logout")
    public Result<String> logout(@RequestHeader("Authorization") String authHeader) {
        log.info("用户登出");
        // TODO: 实现令牌黑名单逻辑，将 token 加入 Redis 黑名单
        // redisTemplate.opsSet().add("token:blacklist", token);
        return Result.success("登出成功");
    }

    /**
     * 用户名脱敏
     * 例如: admin -> a****n
     */
    private String maskUsername(String username) {
        if (username == null || username.length() <= 2) {
            return username;
        }
        return username.charAt(0) + "****" + username.charAt(username.length() - 1);
    }

    // 请求DTO
    @Data
    public static class LoginRequest {
        @NotBlank(message = "用户名不能为空")
        private String username;
        
        @NotBlank(message = "密码不能为空")
        private String password;
    }

    @Data
    public static class RefreshRequest {
        @NotBlank(message = "刷新令牌不能为空")
        private String refreshToken;
    }
}
