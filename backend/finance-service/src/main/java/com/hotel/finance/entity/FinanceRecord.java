package com.hotel.finance.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 财务记录实体类
 */
@Data
@TableName("finance_records")
public class FinanceRecord {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long hotelId;

    private Long orderId;

    private String recordNumber;

    private String recordType;

    private String category;

    private String subCategory;

    private BigDecimal amount;

    private String currency;

    private String paymentMethod;

    private String paymentStatus;

    private LocalDate transactionDate;

    private String description;

    private String referenceNumber;

    private Long relatedId;

    private String relatedType;

    private Long createdBy;

    private Integer deleted;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
