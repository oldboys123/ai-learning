package com.hotel.order.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.hotel.order.entity.Order;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 订单Mapper
 */
@Mapper
public interface OrderMapper extends BaseMapper<Order> {

    /**
     * 查询订单列表（包含关联信息）
     */
    @Select("SELECT o.*, c.full_name as customer_name, c.phone as customer_phone " +
            "FROM orders o " +
            "LEFT JOIN customers c ON o.customer_id = c.id " +
            "WHERE o.deleted = 0 " +
            "ORDER BY o.id DESC")
    List<Order> selectOrderListWithRelations();

    /**
     * 根据订单号查询
     */
    @Select("SELECT * FROM orders WHERE order_number = #{orderNumber} AND deleted = 0")
    Order selectByOrderNumber(@Param("orderNumber") String orderNumber);

    /**
     * 统计今日订单数
     */
    @Select("SELECT COUNT(*) FROM orders WHERE DATE(created_at) = CURDATE() AND deleted = 0")
    int countTodayOrders();

    /**
     * 统计今日入住数
     */
    @Select("SELECT COUNT(*) FROM orders WHERE DATE(check_in_date) = CURDATE() AND deleted = 0")
    int countTodayCheckIns();

    /**
     * 统计今日退房数
     */
    @Select("SELECT COUNT(*) FROM orders WHERE DATE(check_out_date) = CURDATE() AND deleted = 0")
    int countTodayCheckOuts();
}
