package com.hotel.room.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 房间实体类
 */
@Data
@TableName("room")
public class Room {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long hotelId;

    private Long floorId;

    private Long roomTypeId;

    private String roomNumber;

    private String status;

    private String description;

    private Integer deleted;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    // 非数据库字段
    @TableField(exist = false)
    private Floor floor;

    @TableField(exist = false)
    private RoomType roomType;
}
