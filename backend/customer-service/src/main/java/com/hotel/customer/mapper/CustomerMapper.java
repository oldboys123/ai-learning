package com.hotel.customer.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.hotel.customer.entity.Customer;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 客户Mapper
 */
@Mapper
public interface CustomerMapper extends BaseMapper<Customer> {

    /**
     * 根据手机号查询客户
     */
    @Select("SELECT * FROM customers WHERE phone = #{phone} AND deleted = 0 LIMIT 1")
    Customer selectByPhone(@Param("phone") String phone);

    /**
     * 根据身份证号查询客户
     */
    @Select("SELECT * FROM customers WHERE id_card = #{idCard} AND deleted = 0 LIMIT 1")
    Customer selectByIdCard(@Param("idCard") String idCard);

    /**
     * 统计客户总数
     */
    @Select("SELECT COUNT(*) FROM customers WHERE deleted = 0")
    int countTotal();

    /**
     * 统计今日新增客户
     */
    @Select("SELECT COUNT(*) FROM customers WHERE DATE(created_at) = CURDATE() AND deleted = 0")
    int countTodayNew();

    /**
     * 统计会员客户数
     */
    @Select("SELECT COUNT(*) FROM customers WHERE customer_type = 'MEMBER' AND deleted = 0")
    int countMembers();
}
