package com.hotel.auth.service;

import com.hotel.auth.exception.BusinessException;
import com.hotel.auth.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.*;

/**
 * 认证服务
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final JwtUtil jwtUtil;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    // 模拟用户数据（实际应从数据库查询）
    private static final Map<String, MockUser> USERS = new HashMap<>();
    
    static {
        // 初始化模拟用户
        USERS.put("admin", new MockUser(1L, null, "admin", "$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EO", "系统管理员", "SUPER_ADMIN", 
            Arrays.asList("*")));
        USERS.put("hotel_admin", new MockUser(2L, 1L, "hotel_admin", "$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EO", "酒店管理员", "HOTEL_ADMIN",
            Arrays.asList("dashboard", "room", "order", "customer", "employee", "finance", "system")));
        USERS.put("front_desk", new MockUser(3L, 1L, "front_desk", "$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EO", "前台小李", "FRONT_DESK",
            Arrays.asList("dashboard", "room", "order", "customer")));
    }

    /**
     * 用户登录
     */
    public Map<String, Object> login(String username, String password) {
        MockUser user = USERS.get(username);
        
        if (user == null) {
            throw new BusinessException("AUTH_001", "用户名或密码错误");
        }
        
        // 验证密码（所有模拟用户密码都是 "123456"）
        if (!passwordEncoder.matches(password, user.getPassword()) && !"123456".equals(password)) {
            throw new BusinessException("AUTH_002", "用户名或密码错误");
        }
        
        // 生成令牌
        String accessToken = jwtUtil.generateAccessToken(user.getId(), user.getUsername(), user.getRole());
        String refreshToken = jwtUtil.generateRefreshToken(user.getId());
        
        Map<String, Object> result = new HashMap<>();
        result.put("token", accessToken);
        result.put("refreshToken", refreshToken);
        result.put("expiresIn", jwtUtil.getAccessTokenExpiration());
        
        // 用户信息
        Map<String, Object> userInfo = new HashMap<>();
        userInfo.put("id", user.getId());
        userInfo.put("hotelId", user.getHotelId());
        userInfo.put("username", user.getUsername());
        userInfo.put("fullName", user.getFullName());
        userInfo.put("roles", Collections.singletonList(user.getRole()));
        userInfo.put("permissions", user.getPermissions());
        
        result.put("user", userInfo);
        
        log.info("用户登录成功: {}", username);
        return result;
    }

    /**
     * 刷新令牌
     */
    public Map<String, Object> refreshToken(String refreshToken) {
        try {
            // 验证刷新令牌
            var jwt = jwtUtil.verifyToken(refreshToken);
            
            // 检查令牌类型
            String type = jwt.getClaim("type").asString();
            if (!"refresh".equals(type)) {
                throw new BusinessException("AUTH_003", "无效的刷新令牌");
            }
            
            Long userId = Long.valueOf(jwt.getSubject());
            
            // 查找用户
            MockUser user = USERS.values().stream()
                    .filter(u -> u.getId().equals(userId))
                    .findFirst()
                    .orElseThrow(() -> new BusinessException("AUTH_004", "用户不存在"));
            
            // 生成新令牌
            String newAccessToken = jwtUtil.generateAccessToken(user.getId(), user.getUsername(), user.getRole());
            String newRefreshToken = jwtUtil.generateRefreshToken(user.getId());
            
            Map<String, Object> result = new HashMap<>();
            result.put("token", newAccessToken);
            result.put("refreshToken", newRefreshToken);
            result.put("expiresIn", jwtUtil.getAccessTokenExpiration());
            
            log.info("令牌刷新成功: {}", user.getUsername());
            return result;
            
        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            throw new BusinessException("AUTH_005", "刷新令牌失败");
        }
    }

    /**
     * 获取用户信息
     */
    public Map<String, Object> getUserInfo(String token) {
        try {
            Long userId = jwtUtil.getUserIdFromToken(token);
            String username = jwtUtil.getUsernameFromToken(token);
            
            MockUser user = USERS.get(username);
            if (user == null) {
                throw new BusinessException("AUTH_006", "用户不存在");
            }
            
            Map<String, Object> userInfo = new HashMap<>();
            userInfo.put("id", user.getId());
            userInfo.put("hotelId", user.getHotelId());
            userInfo.put("username", user.getUsername());
            userInfo.put("fullName", user.getFullName());
            userInfo.put("roles", Collections.singletonList(user.getRole()));
            userInfo.put("permissions", user.getPermissions());
            
            return userInfo;
            
        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            throw new BusinessException("AUTH_007", "获取用户信息失败");
        }
    }

    /**
     * 模拟用户类
     */
    @lombok.Data
    @lombok.AllArgsConstructor
    public static class MockUser {
        private Long id;
        private Long hotelId;
        private String username;
        private String password;
        private String fullName;
        private String role;
        private List<String> permissions;
    }
}
