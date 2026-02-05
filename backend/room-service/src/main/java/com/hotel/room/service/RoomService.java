package com.hotel.room.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.hotel.room.entity.Room;
import com.hotel.room.mapper.RoomMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheConfig;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * 房间服务类
 */
@Slf4j
@Service
@RequiredArgsConstructor
@CacheConfig(cacheNames = "room")
public class RoomService {

    private final RoomMapper roomMapper;

    /**
     * 根据ID获取房间（带缓存）
     */
    @Cacheable(key = "#id", unless = "#result == null")
    public Room getRoomById(Long id) {
        log.debug("从数据库查询房间: {}", id);
        return roomMapper.selectById(id);
    }

    /**
     * 获取房间列表（带缓存）
     */
    @Cacheable(key = "'list:' + #page + ':' + #pageSize + ':' + #status + ':' + #roomTypeId + ':' + #floorId")
    public Page<Room> getRoomList(Integer page, Integer pageSize, String status, Long roomTypeId, Long floorId) {
        LambdaQueryWrapper<Room> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Room::getDeleted, 0);

        if (status != null && !status.isEmpty()) {
            wrapper.eq(Room::getStatus, status);
        }
        if (roomTypeId != null) {
            wrapper.eq(Room::getRoomTypeId, roomTypeId);
        }
        if (floorId != null) {
            wrapper.eq(Room::getFloorId, floorId);
        }

        wrapper.orderByDesc(Room::getId);
        return roomMapper.selectPage(new Page<>(page, pageSize), wrapper);
    }

    /**
     * 创建房间
     */
    @Transactional(rollbackFor = Exception.class)
    @CacheEvict(allEntries = true)
    public Room createRoom(Room room) {
        roomMapper.insert(room);
        log.info("房间创建成功: {}", room.getRoomNumber());
        return room;
    }

    /**
     * 更新房间
     */
    @Transactional(rollbackFor = Exception.class)
    @CacheEvict(key = "#room.id")
    public void updateRoom(Room room) {
        roomMapper.updateById(room);
        log.info("房间更新成功: {}", room.getId());
    }

    /**
     * 删除房间
     */
    @Transactional(rollbackFor = Exception.class)
    @CacheEvict(key = "#id")
    public void deleteRoom(Long id) {
        Room room = roomMapper.selectById(id);
        if (room != null) {
            room.setDeleted(1);
            roomMapper.updateById(room);
            log.info("房间删除成功: {}", id);
        }
    }

    /**
     * 更新房间状态
     */
    @Transactional(rollbackFor = Exception.class)
    @CacheEvict(key = "#id")
    public void updateRoomStatus(Long id, String status) {
        Room room = roomMapper.selectById(id);
        if (room != null) {
            room.setStatus(status);
            roomMapper.updateById(room);
            log.info("房间状态更新: {} -> {}", id, status);
        }
    }

    /**
     * 获取房态概览（带缓存，5分钟过期）
     */
    @Cacheable(key = "'overview'", cacheNames = "roomOverview")
    public List<java.util.Map<String, Object>> getRoomStatusOverview() {
        return roomMapper.countByStatus();
    }

    /**
     * 清除所有缓存
     */
    @CacheEvict(allEntries = true)
    public void clearCache() {
        log.info("清除房间缓存");
    }
}