package com.hotel.room.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 房型实体类
 */
@Data
@TableName("room_type")
public class RoomType {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long hotelId;

    private String name;

    private String description;

    private BigDecimal basePrice;

    private Integer capacity;

    private String bedType;

    private Integer area;

    private String amenities;

    private String images;

    private Integer status;

    private Integer deleted;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
