package com.hotel.employee.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 员工实体类
 */
@Data
@TableName("employees")
public class Employee {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long hotelId;

    private Long userId;

    private String employeeNumber;

    private String firstName;

    private String lastName;

    private String fullName;

    private String gender;

    private LocalDate dateOfBirth;

    private String idCard;

    private String phone;

    private String email;

    private String address;

    private String emergencyContact;

    private String emergencyPhone;

    private String department;

    private String position;

    private String employmentType;

    private LocalDate hireDate;

    private LocalDate resignationDate;

    private BigDecimal baseSalary;

    private String workStatus;

    private String education;

    private String skills;

    private String certifications;

    private String notes;

    private Integer status;

    private Integer deleted;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
