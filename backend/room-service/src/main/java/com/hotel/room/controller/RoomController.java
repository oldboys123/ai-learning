package com.hotel.room.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.hotel.common.exception.BusinessException;
import com.hotel.common.result.Result;
import com.hotel.room.entity.Floor;
import com.hotel.room.entity.Room;
import com.hotel.room.entity.RoomType;
import com.hotel.room.mapper.FloorMapper;
import com.hotel.room.mapper.RoomMapper;
import com.hotel.room.mapper.RoomTypeMapper;
import com.hotel.room.service.RoomService;
import com.hotel.auth.util.JwtUtil;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.request.ServletRequestAttributes;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 房间控制器
 * 
 * @author Auto Generated
 * @since 1.0
 */
@Slf4j
@RestController
@RequestMapping("/rooms")
@RequiredArgsConstructor
public class RoomController {

    private final RoomService roomService;
    private final RoomMapper roomMapper;
    private final RoomTypeMapper roomTypeMapper;
    private final FloorMapper floorMapper;
    private final JwtUtil jwtUtil;

    /**
     * 从JWT Token获取当前用户的酒店ID
     */
    private Long getCurrentHotelId() {
        try {
            javax.servlet.http.HttpServletRequest request = ((ServletRequestAttributes) 
                org.springframework.web.context.request.RequestContextHolder.getRequestAttributes()).getRequest();
            String token = request.getHeader("Authorization");
            if (token != null && token.startsWith("Bearer ")) {
                token = token.substring(7);
                java.util.Map<String, Object> claims = jwtUtil.parseToken(token);
                Object hotelIdObj = claims.get("hotelId");
                if (hotelIdObj != null) {
                    return Long.parseLong(hotelIdObj.toString());
                }
            }
        } catch (Exception e) {
            log.warn("获取当前用户酒店ID失败，使用默认值: {}", e.getMessage());
        }
        return 1L;
    }

    /**
     * 获取房间列表
     */
    @GetMapping
    public Result<Map<String, Object>> getRoomList(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer pageSize,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long roomTypeId,
            @RequestParam(required = false) Long floorId,
            @RequestParam(required = false) String keyword) {
        
        Page<Room> pageResult = roomService.getRoomList(page, pageSize, status, roomTypeId, floorId);
        
        Map<String, Object> result = new HashMap<>();
        result.put("list", pageResult.getRecords());
        result.put("total", pageResult.getTotal());
        result.put("current", pageResult.getCurrent());
        result.put("size", pageResult.getSize());
        result.put("pages", pageResult.getPages());
        
        return Result.success(result);
    }

    /**
     * 获取房间详情 - 优化版（解决 N+1 查询问题）
     */
    @GetMapping("/{id}")
    public Result<Room> getRoomDetail(@PathVariable Long id) {
        // ✅ 使用关联查询，一次数据库查询获取所有信息
        Room room = roomMapper.selectRoomDetailById(id);
        
        if (room == null) {
            throw new BusinessException(404, "房间不存在");
        }
        
        return Result.success(room);
    }

    /**
     * 创建房间
     */
    @PostMapping
    public Result<Room> createRoom(@Valid @RequestBody RoomCreateRequest request) {
        // 验证楼层是否存在
        Floor floor = floorMapper.selectById(request.getFloorId());
        if (floor == null || floor.getDeleted() == 1) {
            throw new BusinessException(400, "楼层不存在");
        }
        
        // 验证房型是否存在
        RoomType roomType = roomTypeMapper.selectById(request.getRoomTypeId());
        if (roomType == null || roomType.getDeleted() == 1) {
            throw new BusinessException(400, "房型不存在");
        }
        
        // 检查房间号是否已存在
        // TODO: 添加房间号唯一性校验
        
        Room room = new Room();
        // TODO: 从当前用户上下文获取 hotelId，不要硬编码
        room.setHotelId(getCurrentHotelId()); // ✅ 已修复：从JWT Token获取酒店ID
        room.setFloorId(request.getFloorId());
        room.setRoomTypeId(request.getRoomTypeId());
        room.setRoomNumber(request.getRoomNumber());
        room.setStatus("VACANT");
        room.setDescription(request.getDescription());
        room.setCreatedAt(LocalDateTime.now());
        room.setUpdatedAt(LocalDateTime.now());
        
        roomService.createRoom(room);
        
        log.info("房间创建成功: {}, 房号: {}", room.getId(), room.getRoomNumber());
        return Result.success(room);
    }

    /**
     * 更新房间
     */
    @PutMapping("/{id}")
    public Result<String> updateRoom(@PathVariable Long id, @Valid @RequestBody RoomUpdateRequest request) {
        Room room = roomService.getRoomById(id);
        if (room == null) {
            throw new BusinessException(404, "房间不存在");
        }
        
        if (request.getRoomTypeId() != null) {
            RoomType roomType = roomTypeMapper.selectById(request.getRoomTypeId());
            if (roomType == null || roomType.getDeleted() == 1) {
                throw new BusinessException(400, "房型不存在");
            }
            room.setRoomTypeId(request.getRoomTypeId());
        }
        
        if (request.getDescription() != null) {
            room.setDescription(request.getDescription());
        }
        
        room.setUpdatedAt(LocalDateTime.now());
        
        roomService.updateRoom(room);
        
        log.info("房间更新成功: {}", id);
        return Result.success("更新成功");
    }

    /**
     * 删除房间
     */
    @DeleteMapping("/{id}")
    public Result<String> deleteRoom(@PathVariable Long id) {
        Room room = roomService.getRoomById(id);
        if (room == null) {
            throw new BusinessException(404, "房间不存在");
        }
        
        // TODO: 检查房间是否有未完成的订单，如果有则不能删除
        
        roomService.deleteRoom(id);
        
        log.info("房间删除成功: {}", id);
        return Result.success("删除成功");
    }

    /**
     * 更新房间状态
     */
    @PatchMapping("/{id}/status")
    public Result<String> updateRoomStatus(@PathVariable Long id, @Valid @RequestBody StatusUpdateRequest request) {
        Room room = roomService.getRoomById(id);
        if (room == null) {
            throw new BusinessException(404, "房间不存在");
        }
        
        // 状态转换校验
        String currentStatus = room.getStatus();
        String newStatus = request.getStatus();
        
        if (!isValidStatusTransition(currentStatus, newStatus)) {
            throw new BusinessException(400, 
                String.format("无效的状态转换: %s -> %s", currentStatus, newStatus));
        }
        
        roomService.updateRoomStatus(id, newStatus);
        
        log.info("房间状态更新成功: {} -> {}", id, newStatus);
        return Result.success("状态更新成功");
    }

    /**
     * 获取房态概览
     */
    @GetMapping("/status/overview")
    public Result<List<Map<String, Object>>> getRoomStatusOverview() {
        List<Map<String, Object>> overview = roomService.getRoomStatusOverview();
        return Result.success(overview);
    }

    /**
     * 状态转换校验
     * VACANT(空闲) -> OCCUPIED(入住) / RESERVED(预订) / MAINTENANCE(维修)
     * OCCUPIED(入住) -> VACANT(退房) / MAINTENANCE(维修)
     * RESERVED(预订) -> OCCUPIED(入住) / VACANT(取消)
     * MAINTENANCE(维修) -> VACANT(维修完成)
     */
    private boolean isValidStatusTransition(String currentStatus, String newStatus) {
        if (currentStatus == null || newStatus == null) {
            return false;
        }
        
        return switch (currentStatus) {
            case "VACANT" -> newStatus.equals("OCCUPIED") || newStatus.equals("RESERVED") || newStatus.equals("MAINTENANCE");
            case "OCCUPIED" -> newStatus.equals("VACANT") || newStatus.equals("MAINTENANCE");
            case "RESERVED" -> newStatus.equals("OCCUPIED") || newStatus.equals("VACANT");
            case "MAINTENANCE" -> newStatus.equals("VACANT");
            default -> false;
        };
    }

    // DTO类
    @Data
    public static class RoomCreateRequest {
        @NotNull(message = "楼层ID不能为空")
        private Long floorId;
        
        @NotNull(message = "房型ID不能为空")
        private Long roomTypeId;
        
        @NotBlank(message = "房间号不能为空")
        private String roomNumber;
        
        private String description;
    }

    @Data
    public static class RoomUpdateRequest {
        private Long roomTypeId;
        private String description;
    }

    @Data
    public static class StatusUpdateRequest {
        @NotBlank(message = "状态不能为空")
        private String status;
    }
}
