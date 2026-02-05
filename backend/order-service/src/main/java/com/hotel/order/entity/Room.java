package com.hotel.order.entity;

import lombok.Data;

import java.time.LocalDateTime;

/**
 * 房间实体类（简化版，用于订单服务）
 */
@Data
public class Room {

    private Long id;

    private Long hotelId;

    private Long floorId;

    private Long roomTypeId;

    private String roomNumber;

    private String status;

    private String description;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    // 关联信息
    private Floor floor;

    private RoomType roomType;
}
