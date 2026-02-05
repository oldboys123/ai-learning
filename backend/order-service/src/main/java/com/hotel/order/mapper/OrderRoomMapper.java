package com.hotel.order.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.hotel.order.entity.OrderRoom;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 订单房间关联Mapper
 */
@Mapper
public interface OrderRoomMapper extends BaseMapper<OrderRoom> {

    /**
     * 根据订单ID查询关联房间
     */
    @Select("SELECT orm.*, r.room_number, r.status as room_status " +
            "FROM order_room orm " +
            "LEFT JOIN room r ON orm.room_id = r.id " +
            "WHERE orm.order_id = #{orderId}")
    List<OrderRoom> selectByOrderId(@Param("orderId") Long orderId);

    /**
     * 根据订单ID删除关联
     */
    @Select("DELETE FROM order_room WHERE order_id = #{orderId}")
    void deleteByOrderId(@Param("orderId") Long orderId);
}
