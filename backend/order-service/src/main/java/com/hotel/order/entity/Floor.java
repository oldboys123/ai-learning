package com.hotel.order.entity;

import lombok.Data;

import java.time.LocalDateTime;

/**
 * 楼层实体类（简化版）
 */
@Data
public class Floor {

    private Long id;

    private Long hotelId;

    private Integer floorNumber;

    private String name;

    private String description;

    private Integer status;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
