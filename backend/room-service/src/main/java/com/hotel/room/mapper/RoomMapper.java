package com.hotel.room.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.hotel.room.entity.Room;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 房间Mapper
 */
@Mapper
public interface RoomMapper extends BaseMapper<Room> {

    /**
     * 查询房间列表（包含关联信息）
     */
    @Select("SELECT r.*, f.name as floor_name, f.floor_number, rt.name as room_type_name, rt.base_price " +
            "FROM room r " +
            "LEFT JOIN floor f ON r.floor_id = f.id " +
            "LEFT JOIN room_type rt ON r.room_type_id = rt.id " +
            "WHERE r.deleted = 0 " +
            "ORDER BY r.id DESC")
    List<Room> selectRoomListWithRelations();

    /**
     * 根据状态统计房间数量
     */
    @Select("SELECT COUNT(*) FROM room WHERE status = #{status} AND deleted = 0")
    int countByStatus(@Param("status") String status);

    /**
     * 统计总房间数
     */
    @Select("SELECT COUNT(*) FROM room WHERE deleted = 0")
    int countTotal();

    /**
     * 根据ID查询房间详情（包含关联信息）- 解决 N+1 查询问题
     */
    @Select("SELECT r.*, " +
            "f.name as floor_name, f.floor_number, f.description as floor_description, " +
            "rt.name as room_type_name, rt.base_price, rt.max_occupancy, rt.description as room_type_description " +
            "FROM room r " +
            "LEFT JOIN floor f ON r.floor_id = f.id AND f.deleted = 0 " +
            "LEFT JOIN room_type rt ON r.room_type_id = rt.id AND rt.deleted = 0 " +
            "WHERE r.id = #{id} AND r.deleted = 0")
    Room selectRoomDetailById(@Param("id") Long id);
}
