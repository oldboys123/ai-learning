package com.hotel.order.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 订单房间关联实体类
 */
@Data
@TableName("order_room")
public class OrderRoom {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long orderId;

    private Long roomId;

    private BigDecimal roomPrice;

    private LocalDateTime assignedAt;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    // 非数据库字段
    @TableField(exist = false)
    private Room room;
}
