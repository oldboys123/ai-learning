package com.hotel.employee.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.hotel.employee.entity.Employee;
import com.hotel.employee.entity.EmployeeSchedule;
import com.hotel.employee.mapper.EmployeeMapper;
import com.hotel.employee.mapper.EmployeeScheduleMapper;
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
import java.util.List;
import java.util.Map;

/**
 * 员工控制器
 */
@Slf4j
@RestController
@RequestMapping("/employees")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:5173"})
public class EmployeeController {

    private final EmployeeMapper employeeMapper;
    private final EmployeeScheduleMapper employeeScheduleMapper;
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
     * 获取员工列表
     */
    @GetMapping
    public ResponseEntity<?> getEmployeeList(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer pageSize,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) String position,
            @RequestParam(required = false) String workStatus,
            @RequestParam(required = false) String keyword) {
        
        LambdaQueryWrapper<Employee> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Employee::getDeleted, 0);
        
        if (department != null && !department.isEmpty()) {
            wrapper.eq(Employee::getDepartment, department);
        }
        if (position != null && !position.isEmpty()) {
            wrapper.eq(Employee::getPosition, position);
        }
        if (workStatus != null && !workStatus.isEmpty()) {
            wrapper.eq(Employee::getWorkStatus, workStatus);
        }
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.and(w -> w.like(Employee::getFullName, keyword)
                    .or()
                    .like(Employee::getEmployeeNumber, keyword));
        }
        
        wrapper.orderByDesc(Employee::getId);
        
        Page<Employee> pageResult = employeeMapper.selectPage(new Page<>(page, pageSize), wrapper);
        
        Map<String, Object> result = new HashMap<>();
        result.put("list", pageResult.getRecords());
        result.put("total", pageResult.getTotal());
        
        return ResponseEntity.ok(Result.success(result));
    }

    /**
     * 获取员工详情
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> getEmployeeDetail(@PathVariable Long id) {
        Employee employee = employeeMapper.selectById(id);
        if (employee == null || employee.getDeleted() == 1) {
            return ResponseEntity.badRequest().body(Result.error("员工不存在"));
        }
        
        return ResponseEntity.ok(Result.success(employee));
    }

    /**
     * 创建员工
     */
    @PostMapping
    public ResponseEntity<?> createEmployee(@Valid @RequestBody EmployeeCreateRequest request) {
        // 生成员工编号
        String employeeNumber = generateEmployeeNumber();
        
        Employee employee = new Employee();
        employee.setHotelId(getCurrentHotelId()); // ✅ 已修复：从JWT Token获取酒店ID
        employee.setEmployeeNumber(employeeNumber);
        employee.setFirstName(request.getFirstName());
        employee.setLastName(request.getLastName());
        employee.setFullName(request.getFullName());
        employee.setGender(request.getGender());
        employee.setDateOfBirth(request.getDateOfBirth());
        employee.setIdCard(request.getIdCard());
        employee.setPhone(request.getPhone());
        employee.setEmail(request.getEmail());
        employee.setAddress(request.getAddress());
        employee.setEmergencyContact(request.getEmergencyContact());
        employee.setEmergencyPhone(request.getEmergencyPhone());
        employee.setDepartment(request.getDepartment());
        employee.setPosition(request.getPosition());
        employee.setEmploymentType(request.getEmploymentType());
        employee.setHireDate(request.getHireDate());
        employee.setBaseSalary(request.getBaseSalary());
        employee.setWorkStatus("ACTIVE");
        employee.setEducation(request.getEducation());
        employee.setSkills(request.getSkills());
        employee.setCertifications(request.getCertifications());
        employee.setNotes(request.getNotes());
        employee.setStatus(1);
        employee.setDeleted(0);
        employee.setCreatedAt(LocalDateTime.now());
        employee.setUpdatedAt(LocalDateTime.now());
        
        employeeMapper.insert(employee);
        
        log.info("员工创建成功: {}", employeeNumber);
        return ResponseEntity.ok(Result.success(employee));
    }

    /**
     * 更新员工
     */
    @PutMapping("/{id}")
    public ResponseEntity<?> updateEmployee(@PathVariable Long id, @Valid @RequestBody EmployeeUpdateRequest request) {
        Employee employee = employeeMapper.selectById(id);
        if (employee == null || employee.getDeleted() == 1) {
            return ResponseEntity.badRequest().body(Result.error("员工不存在"));
        }
        
        if (request.getFirstName() != null) {
            employee.setFirstName(request.getFirstName());
        }
        if (request.getLastName() != null) {
            employee.setLastName(request.getLastName());
        }
        if (request.getFullName() != null) {
            employee.setFullName(request.getFullName());
        }
        if (request.getPhone() != null) {
            employee.setPhone(request.getPhone());
        }
        if (request.getEmail() != null) {
            employee.setEmail(request.getEmail());
        }
        if (request.getAddress() != null) {
            employee.setAddress(request.getAddress());
        }
        if (request.getDepartment() != null) {
            employee.setDepartment(request.getDepartment());
        }
        if (request.getPosition() != null) {
            employee.setPosition(request.getPosition());
        }
        if (request.getWorkStatus() != null) {
            employee.setWorkStatus(request.getWorkStatus());
        }
        if (request.getBaseSalary() != null) {
            employee.setBaseSalary(request.getBaseSalary());
        }
        if (request.getSkills() != null) {
            employee.setSkills(request.getSkills());
        }
        if (request.getNotes() != null) {
            employee.setNotes(request.getNotes());
        }
        employee.setUpdatedAt(LocalDateTime.now());
        
        employeeMapper.updateById(employee);
        
        return ResponseEntity.ok(Result.success("更新成功"));
    }

    /**
     * 删除员工
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteEmployee(@PathVariable Long id) {
        Employee employee = employeeMapper.selectById(id);
        if (employee == null || employee.getDeleted() == 1) {
            return ResponseEntity.badRequest().body(Result.error("员工不存在"));
        }
        
        employee.setDeleted(1);
        employee.setUpdatedAt(LocalDateTime.now());
        employeeMapper.updateById(employee);
        
        return ResponseEntity.ok(Result.success("删除成功"));
    }

    /**
     * 获取员工统计
     */
    @GetMapping("/statistics")
    public ResponseEntity<?> getEmployeeStatistics() {
        Map<String, Object> statistics = new HashMap<>();
        statistics.put("total", employeeMapper.countTotal());
        statistics.put("active", employeeMapper.countActive());
        statistics.put("departmentCount", employeeMapper.countByDepartment());
        
        return ResponseEntity.ok(Result.success(statistics));
    }

    /**
     * 获取排班列表
     */
    @GetMapping("/{id}/schedules")
    public ResponseEntity<?> getEmployeeSchedules(
            @PathVariable Long id,
            @RequestParam String startDate,
            @RequestParam String endDate) {
        
        LocalDate start = LocalDate.parse(startDate);
        LocalDate end = LocalDate.parse(endDate);
        
        List<EmployeeSchedule> schedules = employeeScheduleMapper.selectByEmployeeAndDateRange(id, start, end);
        
        return ResponseEntity.ok(Result.success(schedules));
    }

    /**
     * 创建排班
     */
    @PostMapping("/{id}/schedules")
    public ResponseEntity<?> createSchedule(@PathVariable Long id, @Valid @RequestBody ScheduleCreateRequest request) {
        EmployeeSchedule schedule = new EmployeeSchedule();
        schedule.setEmployeeId(id);
        schedule.setScheduleDate(LocalDate.parse(request.getScheduleDate()));
        schedule.setShiftType(request.getShiftType());
        schedule.setStartTime(request.getStartTime());
        schedule.setEndTime(request.getEndTime());
        schedule.setStatus("SCHEDULED");
        schedule.setNotes(request.getNotes());
        schedule.setDeleted(0);
        schedule.setCreatedAt(LocalDateTime.now());
        schedule.setUpdatedAt(LocalDateTime.now());
        
        employeeScheduleMapper.insert(schedule);
        
        return ResponseEntity.ok(Result.success(schedule));
    }

    // 辅助方法
    private String generateEmployeeNumber() {
        return "EMP" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")) + 
               String.format("%04d", (int)(Math.random() * 10000));
    }

    // DTO类
    @Data
    public static class EmployeeCreateRequest {
        @NotBlank(message = "姓不能为空")
        private String firstName;
        
        @NotBlank(message = "名不能为空")
        private String lastName;
        
        @NotBlank(message = "姓名不能为空")
        private String fullName;
        
        private String gender;
        private LocalDate dateOfBirth;
        private String idCard;
        
        @NotBlank(message = "手机号不能为空")
        private String phone;
        
        private String email;
        private String address;
        private String emergencyContact;
        private String emergencyPhone;
        
        @NotBlank(message = "部门不能为空")
        private String department;
        
        @NotBlank(message = "职位不能为空")
        private String position;
        
        private String employmentType = "FULL_TIME";
        private LocalDate hireDate;
        private BigDecimal baseSalary;
        private String education;
        private String skills;
        private String certifications;
        private String notes;
    }

    @Data
    public static class EmployeeUpdateRequest {
        private String firstName;
        private String lastName;
        private String fullName;
        private String phone;
        private String email;
        private String address;
        private String department;
        private String position;
        private String workStatus;
        private BigDecimal baseSalary;
        private String skills;
        private String notes;
    }

    // ============================================================
    // NOTE: 本地Result类已移除，统一使用 com.hotel.common.result.Result
    // ============================================================
    
}
