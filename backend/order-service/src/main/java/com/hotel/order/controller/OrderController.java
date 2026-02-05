package com.hotel.order.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.hotel.order.entity.Order;
import com.hotel.order.entity.OrderRoom;
import com.hotel.order.mapper.OrderMapper;
import com.hotel.order.mapper.OrderRoomMapper;
import com.hotel.room.entity.Room;
import com.hotel.room.entity.RoomType;
import com.hotel.room.mapper.RoomMapper;
import com.hotel.room.mapper.RoomTypeMapper;
import com.hotel.common.result.Result;
import com.hotel.auth.util.JwtUtil;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 订单控制器
 */
@Slf4j
@RestController
@RequestMapping("/orders")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:5173"})
public class OrderController {

    private final OrderMapper orderMapper;
    private final OrderRoomMapper orderRoomMapper;
    private final RoomMapper roomMapper;
    private final RoomTypeMapper roomTypeMapper;
    private final JwtUtil jwtUtil;

    /**
     * 从JWT Token获取当前用户的酒店ID
     * 如果用户是系统管理员（hotelId为null），则返回1作为默认值
     */
    private Long getCurrentHotelId() {
        try {
            // 从请求头获取token
            javax.servlet.http.HttpServletRequest request = ((org.springframework.web.context.request.ServletRequestAttributes) 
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
        // 默认返回1，实际生产环境应从登录用户上下文中获取
        return 1L;
    }

    /**
     * 获取订单列表
     */
    @GetMapping
    public ResponseEntity<?> getOrderList(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer pageSize,
            @RequestParam(required = false) String orderStatus,
            @RequestParam(required = false) Long customerId,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate,
            @RequestParam(required = false) String keyword) {
        
        LambdaQueryWrapper<Order> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Order::getDeleted, 0);
        
        if (orderStatus != null && !orderStatus.isEmpty()) {
            wrapper.eq(Order::getOrderStatus, orderStatus);
        }
        if (customerId != null) {
            wrapper.eq(Order::getCustomerId, customerId);
        }
        if (startDate != null && !startDate.isEmpty()) {
            wrapper.ge(Order::getCheckInDate, LocalDate.parse(startDate));
        }
        if (endDate != null && !endDate.isEmpty()) {
            wrapper.le(Order::getCheckOutDate, LocalDate.parse(endDate));
        }
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like(Order::getOrderNumber, keyword);
        }
        
        wrapper.orderByDesc(Order::getId);
        
        Page<Order> pageResult = orderMapper.selectPage(new Page<>(page, pageSize), wrapper);
        
        // 填充关联房间信息
        pageResult.getRecords().forEach(order -> {
            List<OrderRoom> rooms = orderRoomMapper.selectByOrderId(order.getId());
            order.setRooms(rooms);
        });
        
        Map<String, Object> result = new HashMap<>();
        result.put("list", pageResult.getRecords());
        result.put("total", pageResult.getTotal());
        
        return ResponseEntity.ok(Result.success(result));
    }

    /**
     * 获取订单详情
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> getOrderDetail(@PathVariable Long id) {
        Order order = orderMapper.selectById(id);
        if (order == null || order.getDeleted() == 1) {
            return ResponseEntity.badRequest().body(Result.error("订单不存在"));
        }
        
        // 填充关联房间
        List<OrderRoom> rooms = orderRoomMapper.selectByOrderId(order.getId());
        order.setRooms(rooms);
        
        return ResponseEntity.ok(Result.success(order));
    }

    /**
     * 创建订单
     */
    @PostMapping
    @Transactional(rollbackFor = Exception.class)
    public ResponseEntity<?> createOrder(@Valid @RequestBody OrderCreateRequest request) {
        // 生成订单号
        String orderNumber = generateOrderNumber();
        
        // 计算总金额
        BigDecimal totalAmount = calculateTotalAmount(request);
        
        Order order = new Order();
        order.setHotelId(getCurrentHotelId()); // ✅ 已修复：从JWT Token获取酒店ID
        order.setCustomerId(request.getCustomerId());
        order.setOrderNumber(orderNumber);
        order.setOrderType(request.getOrderType());
        order.setCheckInDate(LocalDate.parse(request.getCheckInDate()));
        order.setCheckOutDate(LocalDate.parse(request.getCheckOutDate()));
        order.setExpectedArrivalTime(LocalTime.parse(request.getExpectedArrivalTime()));
        order.setExpectedDepartureTime(LocalTime.parse(request.getExpectedDepartureTime()));
        order.setAdultsCount(request.getAdultsCount());
        order.setChildrenCount(request.getChildrenCount());
        order.setSpecialRequests(request.getSpecialRequests());
        order.setOrderStatus("PENDING");
        order.setTotalAmount(totalAmount);
        order.setPaidAmount(BigDecimal.ZERO);
        order.setDepositAmount(BigDecimal.ZERO);
        order.setRefundAmount(BigDecimal.ZERO);
        order.setCurrency("CNY");
        order.setSource(request.getSource());
        order.setRemark(request.getRemark());
        order.setCreatedBy(1L);
        order.setDeleted(0);
        order.setCreatedAt(LocalDateTime.now());
        order.setUpdatedAt(LocalDateTime.now());
        
        orderMapper.insert(order);
        
        // 保存订单房间关联
        if (request.getRoomIds() != null) {
            for (Long roomId : request.getRoomIds()) {
                OrderRoom orderRoom = new OrderRoom();
                orderRoom.setOrderId(order.getId());
                orderRoom.setRoomId(roomId);
                orderRoom.setRoomPrice(BigDecimal.ZERO); // 实际应从房间类型获取
                orderRoom.setAssignedAt(LocalDateTime.now());
                orderRoom.setCreatedAt(LocalDateTime.now());
                orderRoom.setUpdatedAt(LocalDateTime.now());
                orderRoomMapper.insert(orderRoom);
            }
        }
        
        log.info("订单创建成功: {}", orderNumber);
        return ResponseEntity.ok(Result.success(order));
    }

    /**
     * 更新订单
     */
    @PutMapping("/{id}")
    public ResponseEntity<?> updateOrder(@PathVariable Long id, @Valid @RequestBody OrderUpdateRequest request) {
        Order order = orderMapper.selectById(id);
        if (order == null || order.getDeleted() == 1) {
            return ResponseEntity.badRequest().body(Result.error("订单不存在"));
        }
        
        if (request.getCheckInDate() != null) {
            order.setCheckInDate(LocalDate.parse(request.getCheckInDate()));
        }
        if (request.getCheckOutDate() != null) {
            order.setCheckOutDate(LocalDate.parse(request.getCheckOutDate()));
        }
        if (request.getAdultsCount() != null) {
            order.setAdultsCount(request.getAdultsCount());
        }
        if (request.getChildrenCount() != null) {
            order.setChildrenCount(request.getChildrenCount());
        }
        if (request.getSpecialRequests() != null) {
            order.setSpecialRequests(request.getSpecialRequests());
        }
        if (request.getRemark() != null) {
            order.setRemark(request.getRemark());
        }
        order.setUpdatedAt(LocalDateTime.now());
        
        orderMapper.updateById(order);
        
        return ResponseEntity.ok(Result.success("更新成功"));
    }

    /**
     * 取消订单
     */
    @PostMapping("/{id}/cancel")
    public ResponseEntity<?> cancelOrder(@PathVariable Long id, @RequestBody CancelRequest request) {
        Order order = orderMapper.selectById(id);
        if (order == null || order.getDeleted() == 1) {
            return ResponseEntity.badRequest().body(Result.error("订单不存在"));
        }
        
        // 检查订单状态
        if ("CHECKED_IN".equals(order.getOrderStatus()) || "CHECKED_OUT".equals(order.getOrderStatus())) {
            return ResponseEntity.badRequest().body(Result.error("已入住或已退房的订单不能取消"));
        }
        
        order.setOrderStatus("CANCELLED");
        order.setRemark(request.getReason());
        order.setUpdatedAt(LocalDateTime.now());
        orderMapper.updateById(order);
        
        log.info("订单取消成功: {}", order.getOrderNumber());
        return ResponseEntity.ok(Result.success("取消成功"));
    }

    /**
     * 办理入住
     */
    @PostMapping("/{id}/check-in")
    public ResponseEntity<?> checkIn(@PathVariable Long id) {
        Order order = orderMapper.selectById(id);
        if (order == null || order.getDeleted() == 1) {
            return ResponseEntity.badRequest().body(Result.error("订单不存在"));
        }
        
        // 检查订单状态
        if (!"CONFIRMED".equals(order.getOrderStatus()) && !"PENDING".equals(order.getOrderStatus())) {
            return ResponseEntity.badRequest().body(Result.error("订单状态不正确，无法办理入住"));
        }
        
        order.setOrderStatus("CHECKED_IN");
        order.setActualCheckInTime(LocalDateTime.now());
        order.setUpdatedAt(LocalDateTime.now());
        orderMapper.updateById(order);
        
        log.info("订单入住成功: {}", order.getOrderNumber());
        return ResponseEntity.ok(Result.success("入住办理成功"));
    }

    /**
     * 办理退房
     */
    @PostMapping("/{id}/check-out")
    public ResponseEntity<?> checkOut(@PathVariable Long id) {
        Order order = orderMapper.selectById(id);
        if (order == null || order.getDeleted() == 1) {
            return ResponseEntity.badRequest().body(Result.error("订单不存在"));
        }
        
        // 检查订单状态
        if (!"CHECKED_IN".equals(order.getOrderStatus())) {
            return ResponseEntity.badRequest().body(Result.error("订单未入住，无法办理退房"));
        }
        
        order.setOrderStatus("CHECKED_OUT");
        order.setActualCheckOutTime(LocalDateTime.now());
        order.setUpdatedAt(LocalDateTime.now());
        orderMapper.updateById(order);
        
        log.info("订单退房成功: {}", order.getOrderNumber());
        return ResponseEntity.ok(Result.success("退房办理成功"));
    }

    /**
     * 删除订单
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteOrder(@PathVariable Long id) {
        Order order = orderMapper.selectById(id);
        if (order == null || order.getDeleted() == 1) {
            return ResponseEntity.badRequest().body(Result.error("订单不存在"));
        }
        
        order.setDeleted(1);
        order.setUpdatedAt(LocalDateTime.now());
        orderMapper.updateById(order);
        
        return ResponseEntity.ok(Result.success("删除成功"));
    }

    /**
     * 获取订单统计
     */
    @GetMapping("/statistics")
    public ResponseEntity<?> getOrderStatistics() {
        Map<String, Object> statistics = new HashMap<>();
        statistics.put("todayOrders", orderMapper.countTodayOrders());
        statistics.put("todayCheckIns", orderMapper.countTodayCheckIns());
        statistics.put("todayCheckOuts", orderMapper.countTodayCheckOuts());
        
        return ResponseEntity.ok(Result.success(statistics));
    }

    // 辅助方法
    private String generateOrderNumber() {
        return "ORD" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")) + 
               String.format("%04d", (int)(Math.random() * 10000));
    }

    private BigDecimal calculateTotalAmount(OrderCreateRequest request) {
        // 计算入住天数
        LocalDate checkInDate = LocalDate.parse(request.getCheckInDate());
        LocalDate checkOutDate = LocalDate.parse(request.getCheckOutDate());
        long nights = java.time.temporal.ChronoUnit.DAYS.between(checkInDate, checkOutDate);
        if (nights <= 0) {
            nights = 1; // 至少按1天计算
        }
        
        // 获取房间单价并计算总金额
        BigDecimal totalAmount = BigDecimal.ZERO;
        int roomCount = request.getRoomIds() != null ? request.getRoomIds().size() : 1;
        
        for (Long roomId : request.getRoomIds()) {
            // 从房间服务获取房间信息（包括价格）
            com.hotel.room.entity.Room room = roomMapper.selectById(roomId);
            if (room != null && room.getRoomTypeId() != null) {
                com.hotel.room.entity.RoomType roomType = roomTypeMapper.selectById(room.getRoomTypeId());
                if (roomType != null && roomType.getBasePrice() != null) {
                    BigDecimal roomPrice = roomType.getBasePrice();
                    // 总金额 = 单价 × 天数
                    totalAmount = totalAmount.add(roomPrice.multiply(BigDecimal.valueOf(nights)));
                }
            }
        }
        
        // 如果房间数为多个，还需要乘以房间数
        if (roomCount > 1) {
            totalAmount = totalAmount.multiply(BigDecimal.valueOf(roomCount));
        }
        
        log.info("计算订单总金额: 入睡天数={}, 房间数={}, 总金额={}", nights, roomCount, totalAmount);
        return totalAmount;
    }

    // DTO类
    @Data
    public static class OrderCreateRequest {
        @NotNull(message = "客户ID不能为空")
        private Long customerId;
        
        @NotEmpty(message = "房间ID不能为空")
        private List<Long> roomIds;
        
        @NotBlank(message = "入住日期不能为空")
        private String checkInDate;
        
        @NotBlank(message = "退房日期不能为空")
        private String checkOutDate;
        
        private String expectedArrivalTime = "14:00";
        private String expectedDepartureTime = "12:00";
        
        @NotNull(message = "成人数不能为空")
        private Integer adultsCount;
        
        private Integer childrenCount = 0;
        private String specialRequests;
        private String orderType = "ROOM";
        private String source = "DIRECT";
        private String remark;
    }

    @Data
    public static class OrderUpdateRequest {
        private String checkInDate;
        private String checkOutDate;
        private Integer adultsCount;
        private Integer childrenCount;
        private String specialRequests;
        private String remark;
    }

    @Data
    public static class CancelRequest {
        private String reason;
    }

    // ============================================================
    // NOTE: 本地Result类已移除，统一使用 com.hotel.common.result.Result
    // ============================================================
    
}
