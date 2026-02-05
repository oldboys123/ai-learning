package com.hotel.customer.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 客户实体类
 */
@Data
@TableName("customers")
public class Customer {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long hotelId;

    private String customerNumber;

    private String firstName;

    private String lastName;

    private String fullName;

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

    private String customerType;

    private String memberLevel;

    private Integer loyaltyPoints;

    private BigDecimal totalSpent;

    private Integer totalNights;

    private Integer totalStays;

    private String lastVisitedDate;

    private String preferences;

    private String notes;

    private Integer status;

    private Integer deleted;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
