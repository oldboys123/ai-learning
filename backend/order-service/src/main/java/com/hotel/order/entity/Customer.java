package com.hotel.order.entity;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 客户实体类（简化版，用于订单服务）
 */
@Data
public class Customer {

    private Long id;

    private Long hotelId;

    private String customerNumber;

    private String firstName;

    private String lastName;

    private String fullName;

    private String phone;

    private String email;

    private String idCard;

    private String customerType;

    private String memberLevel;

    private BigDecimal totalSpent;

    private Integer totalNights;

    private String lastVisitedDate;

    private Integer status;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
