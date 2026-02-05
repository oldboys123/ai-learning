package com.hotel.room.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 楼层实体类
 */
@Data
@TableName("floor")
public class Floor {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long hotelId;

    private Integer floorNumber;

    private String name;

    private String description;

    private Integer status;

    private Integer deleted;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
