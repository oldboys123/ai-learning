package com.hotel.room.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.hotel.room.entity.Room;
import com.hotel.room.mapper.RoomMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.cache.CacheManager;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * RoomService单元测试
 */
@ExtendWith(MockitoExtension.class)
@DisplayName("房间服务测试")
class RoomServiceTest {

    @Mock
    private RoomMapper roomMapper;

    @Mock
    private CacheManager cacheManager;

    @InjectMocks
    private RoomService roomService;

    private Room testRoom;

    @BeforeEach
    void setUp() {
        testRoom = new Room();
        testRoom.setId(1L);
        testRoom.setHotelId(1L);
        testRoom.setRoomNumber("101");
        testRoom.setStatus("VACANT");
        testRoom.setRoomTypeId(1L);
        testRoom.setFloorId(1L);
        testRoom.setDeleted(0);
        testRoom.setCreatedAt(LocalDateTime.now());
        testRoom.setUpdatedAt(LocalDateTime.now());
    }

    @Test
    @DisplayName("根据ID获取房间 - 成功")
    void testGetRoomById_Success() {
        // Given
        when(roomMapper.selectById(1L)).thenReturn(testRoom);

        // When
        Room result = roomService.getRoomById(1L);

        // Then
        assertNotNull(result);
        assertEquals(1L, result.getId());
        assertEquals("101", result.getRoomNumber());
        verify(roomMapper, times(1)).selectById(1L);
    }

    @Test
    @DisplayName("根据ID获取房间 - 不存在")
    void testGetRoomById_NotFound() {
        // Given
        when(roomMapper.selectById(999L)).thenReturn(null);

        // When
        Room result = roomService.getRoomById(999L);

        // Then
        assertNull(result);
        verify(roomMapper, times(1)).selectById(999L);
    }

    @Test
    @DisplayName("创建房间 - 成功")
    void testCreateRoom_Success() {
        // Given
        when(roomMapper.insert(any(Room.class))).thenReturn(1);

        // When
        Room result = roomService.createRoom(testRoom);

        // Then
        assertNotNull(result);
        assertEquals("101", result.getRoomNumber());
        verify(roomMapper, times(1)).insert(testRoom);
    }

    @Test
    @DisplayName("更新房间 - 成功")
    void testUpdateRoom_Success() {
        // Given
        testRoom.setDescription("豪华大床房");
        when(roomMapper.updateById(any(Room.class))).thenReturn(1);

        // When
        assertDoesNotThrow(() -> roomService.updateRoom(testRoom));

        // Then
        verify(roomMapper, times(1)).updateById(testRoom);
    }

    @Test
    @DisplayName("删除房间 - 成功")
    void testDeleteRoom_Success() {
        // Given
        when(roomMapper.selectById(1L)).thenReturn(testRoom);
        when(roomMapper.updateById(any(Room.class))).thenReturn(1);

        // When
        assertDoesNotThrow(() -> roomService.deleteRoom(1L));

        // Then
        verify(roomMapper, times(1)).selectById(1L);
        verify(roomMapper, times(1)).updateById(any(Room.class));
    }

    @Test
    @DisplayName("删除房间 - 不存在")
    void testDeleteRoom_NotFound() {
        // Given
        when(roomMapper.selectById(999L)).thenReturn(null);

        // When
        assertDoesNotThrow(() -> roomService.deleteRoom(999L));

        // Then
        verify(roomMapper, times(1)).selectById(999L);
        verify(roomMapper, never()).updateById(any(Room.class));
    }

    @Test
    @DisplayName("更新房间状态 - 成功")
    void testUpdateRoomStatus_Success() {
        // Given
        when(roomMapper.selectById(1L)).thenReturn(testRoom);
        when(roomMapper.updateById(any(Room.class))).thenReturn(1);

        // When
        assertDoesNotThrow(() -> roomService.updateRoomStatus(1L, "OCCUPIED"));

        // Then
        verify(roomMapper, times(1)).selectById(1L);
        verify(roomMapper, times(1)).updateById(any(Room.class));
    }

    @Test
    @DisplayName("获取房态概览 - 成功")
    void testGetRoomStatusOverview_Success() {
        // Given
        List<java.util.Map<String, Object>> overview = Arrays.asList(
            new java.util.HashMap<String, Object>() {{ put("status", "VACANT"); put("count", 50); }},
            new java.util.HashMap<String, Object>() {{ put("status", "OCCUPIED"); put("count", 30); }}
        );
        when(roomMapper.countByStatus()).thenReturn(overview);

        // When
        List<java.util.Map<String, Object>> result = roomService.getRoomStatusOverview();

        // Then
        assertNotNull(result);
        assertEquals(2, result.size());
        verify(roomMapper, times(1)).countByStatus();
    }
}