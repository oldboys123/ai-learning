package com.hotel.order.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

/**
 * 订单实体类
 */
@Data
@TableName("orders")
public class Order {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long hotelId;

    private Long customerId;

    private String orderNumber;

    private String orderType;

    private LocalDate checkInDate;

    private LocalDate checkOutDate;

    private LocalTime expectedArrivalTime;

    private LocalTime expectedDepartureTime;

    private LocalDateTime actualCheckInTime;

    private LocalDateTime actualCheckOutTime;

    private Integer adultsCount;

    private Integer childrenCount;

    private String specialRequests;

    private String orderStatus;

    private BigDecimal totalAmount;

    private BigDecimal paidAmount;

    private BigDecimal depositAmount;

    private BigDecimal refundAmount;

    private String currency;

    private String source;

    private String remark;

    private Long createdBy;

    private Integer deleted;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    // 非数据库字段
    @TableField(exist = false)
    private List<OrderRoom> rooms;

    @TableField(exist = false)
    private Customer customer;
}
