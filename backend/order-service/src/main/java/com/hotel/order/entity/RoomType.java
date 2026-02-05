package com.hotel.order.entity;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 房型实体类（简化版）
 */
@Data
public class RoomType {

    private Long id;

    private Long hotelId;

    private String name;

    private String description;

    private BigDecimal basePrice;

    private Integer capacity;

    private String bedType;

    private Integer area;

    private String amenities;

    private Integer status;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
