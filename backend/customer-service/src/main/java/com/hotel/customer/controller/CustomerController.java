package com.hotel.customer.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.hotel.customer.entity.Customer;
import com.hotel.customer.mapper.CustomerMapper;
import com.hotel.auth.util.JwtUtil;
import com.hotel.common.result.Result;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.request.ServletRequestAttributes;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;

/**
 * 客户控制器
 */
@Slf4j
@RestController
@RequestMapping("/customers")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:5173"})
public class CustomerController {

    private final CustomerMapper customerMapper;
    private final JwtUtil jwtUtil;

    /**
     * 从JWT Token获取当前用户的酒店ID
     */
    private Long getCurrentHotelId() {
        try {
            javax.servlet.http.HttpServletRequest request = ((ServletRequestAttributes) 
                org.springframework.web.context.request.RequestContextHolder.getRequestAttributes()).getRequest();
            String token = request.getHeader("Authorization");
            if (token != null && token.startsWith("Bearer ")) {
                token = token.substring(7);
                java.util.Map<String, Object> claims = jwtUtil.parseToken(token);
                Object hotelIdObj = claims.get("hotelId");
                if (hotelIdObj != null) {
                    return Long.parseLong(hotelIdObj.toString());
                }
            }
        } catch (Exception e) {
            log.warn("获取当前用户酒店ID失败，使用默认值: {}", e.getMessage());
        }
        return 1L;
    }

    /**
     * 获取客户列表
     */
    @GetMapping
    public ResponseEntity<?> getCustomerList(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer pageSize,
            @RequestParam(required = false) String customerType,
            @RequestParam(required = false) String memberLevel,
            @RequestParam(required = false) String keyword) {
        
        LambdaQueryWrapper<Customer> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Customer::getDeleted, 0);
        
        if (customerType != null && !customerType.isEmpty()) {
            wrapper.eq(Customer::getCustomerType, customerType);
        }
        if (memberLevel != null && !memberLevel.isEmpty()) {
            wrapper.eq(Customer::getMemberLevel, memberLevel);
        }
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.and(w -> w.like(Customer::getFullName, keyword)
                    .or()
                    .like(Customer::getPhone, keyword)
                    .or()
                    .like(Customer::getIdCard, keyword));
        }
        
        wrapper.orderByDesc(Customer::getId);
        
        Page<Customer> pageResult = customerMapper.selectPage(new Page<>(page, pageSize), wrapper);
        
        Map<String, Object> result = new HashMap<>();
        result.put("list", pageResult.getRecords());
        result.put("total", pageResult.getTotal());
        
        return ResponseEntity.ok(Result.success(result));
    }

    /**
     * 获取客户详情
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> getCustomerDetail(@PathVariable Long id) {
        Customer customer = customerMapper.selectById(id);
        if (customer == null || customer.getDeleted() == 1) {
            return ResponseEntity.badRequest().body(Result.error("客户不存在"));
        }
        
        return ResponseEntity.ok(Result.success(customer));
    }

    /**
     * 创建客户
     */
    @PostMapping
    public ResponseEntity<?> createCustomer(@Valid @RequestBody CustomerCreateRequest request) {
        // 检查手机号是否已存在
        Customer existing = customerMapper.selectByPhone(request.getPhone());
        if (existing != null) {
            return ResponseEntity.badRequest().body(Result.error("手机号已存在"));
        }
        
        // 生成客户编号
        String customerNumber = generateCustomerNumber();
        
        Customer customer = new Customer();
        customer.setHotelId(getCurrentHotelId()); // ✅ 已修复：从JWT Token获取酒店ID
        customer.setCustomerNumber(customerNumber);
        customer.setFirstName(request.getFirstName());
        customer.setLastName(request.getLastName());
        customer.setFullName(request.getFullName());
        customer.setPhone(request.getPhone());
        customer.setEmail(request.getEmail());
        customer.setIdCard(request.getIdCard());
        customer.setPassportNumber(request.getPassportNumber());
        customer.setNationality(request.getNationality());
        customer.setGender(request.getGender());
        customer.setDateOfBirth(request.getDateOfBirth());
        customer.setAddress(request.getAddress());
        customer.setCity(request.getCity());
        customer.setCountry(request.getCountry());
        customer.setZipCode(request.getZipCode());
        customer.setCustomerType(request.getCustomerType());
        customer.setMemberLevel(request.getMemberLevel());
        customer.setLoyaltyPoints(0);
        customer.setTotalSpent(BigDecimal.ZERO);
        customer.setTotalNights(0);
        customer.setTotalStays(0);
        customer.setPreferences(request.getPreferences());
        customer.setNotes(request.getNotes());
        customer.setStatus(1);
        customer.setDeleted(0);
        customer.setCreatedAt(LocalDateTime.now());
        customer.setUpdatedAt(LocalDateTime.now());
        
        customerMapper.insert(customer);
        
        log.info("客户创建成功: {}", customerNumber);
        return ResponseEntity.ok(Result.success(customer));
    }

    /**
     * 更新客户
     */
    @PutMapping("/{id}")
    public ResponseEntity<?> updateCustomer(@PathVariable Long id, @Valid @RequestBody CustomerUpdateRequest request) {
        Customer customer = customerMapper.selectById(id);
        if (customer == null || customer.getDeleted() == 1) {
            return ResponseEntity.badRequest().body(Result.error("客户不存在"));
        }
        
        if (request.getFirstName() != null) {
            customer.setFirstName(request.getFirstName());
        }
        if (request.getLastName() != null) {
            customer.setLastName(request.getLastName());
        }
        if (request.getFullName() != null) {
            customer.setFullName(request.getFullName());
        }
        if (request.getPhone() != null) {
            customer.setPhone(request.getPhone());
        }
        if (request.getEmail() != null) {
            customer.setEmail(request.getEmail());
        }
        if (request.getIdCard() != null) {
            customer.setIdCard(request.getIdCard());
        }
        if (request.getAddress() != null) {
            customer.setAddress(request.getAddress());
        }
        if (request.getCustomerType() != null) {
            customer.setCustomerType(request.getCustomerType());
        }
        if (request.getMemberLevel() != null) {
            customer.setMemberLevel(request.getMemberLevel());
        }
        if (request.getPreferences() != null) {
            customer.setPreferences(request.getPreferences());
        }
        if (request.getNotes() != null) {
            customer.setNotes(request.getNotes());
        }
        customer.setUpdatedAt(LocalDateTime.now());
        
        customerMapper.updateById(customer);
        
        return ResponseEntity.ok(Result.success("更新成功"));
    }

    /**
     * 删除客户
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCustomer(@PathVariable Long id) {
        Customer customer = customerMapper.selectById(id);
        if (customer == null || customer.getDeleted() == 1) {
            return ResponseEntity.badRequest().body(Result.error("客户不存在"));
        }
        
        customer.setDeleted(1);
        customer.setUpdatedAt(LocalDateTime.now());
        customerMapper.updateById(customer);
        
        return ResponseEntity.ok(Result.success("删除成功"));
    }

    /**
     * 获取客户统计
     */
    @GetMapping("/statistics")
    public ResponseEntity<?> getCustomerStatistics() {
        Map<String, Object> statistics = new HashMap<>();
        statistics.put("total", customerMapper.countTotal());
        statistics.put("todayNew", customerMapper.countTodayNew());
        statistics.put("members", customerMapper.countMembers());
        
        return ResponseEntity.ok(Result.success(statistics));
    }

    /**
     * 根据手机号查询客户
     */
    @GetMapping("/by-phone")
    public ResponseEntity<?> getCustomerByPhone(@RequestParam String phone) {
        Customer customer = customerMapper.selectByPhone(phone);
        if (customer == null || customer.getDeleted() == 1) {
            return ResponseEntity.ok(Result.success(null));
        }
        return ResponseEntity.ok(Result.success(customer));
    }

    // 辅助方法
    private String generateCustomerNumber() {
        return "CUST" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")) + 
               String.format("%04d", (int)(Math.random() * 10000));
    }

    // DTO类
    @Data
    public static class CustomerCreateRequest {
        @NotBlank(message = "姓不能为空")
        private String firstName;
        
        @NotBlank(message = "名不能为空")
        private String lastName;
        
        @NotBlank(message = "姓名不能为空")
        private String fullName;
        
        @NotBlank(message = "手机号不能为空")
        private String phone;
        
        private String email;
        private String idCard;
        private String passportNumber;
        private String nationality;
        private String gender;
        private LocalDate dateOfBirth;
        private String address;
        private String city;
        private String country;
        private String zipCode;
        private String customerType = "REGULAR";
        private String memberLevel = "NORMAL";
        private String preferences;
        private String notes;
    }

    @Data
    public static class CustomerUpdateRequest {
        private String firstName;
        private String lastName;
        private String fullName;
        private String phone;
        private String email;
        private String idCard;
        private String address;
        private String customerType;
        private String memberLevel;
        private String preferences;
        private String notes;
    }

    // ============================================================
    // NOTE: 本地Result类已移除，统一使用 com.hotel.common.result.Result
    // ============================================================
    
}
