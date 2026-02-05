-- ============================================
-- 酒店管理系统 - 数据库优化脚本
-- 生成日期: 2026-01-31
-- ============================================

-- 房间表索引优化
ALTER TABLE room ADD INDEX idx_room_status (status) COMMENT '房间状态索引';
ALTER TABLE room ADD INDEX idx_room_hotel_id (hotel_id) COMMENT '酒店ID索引';
ALTER TABLE room ADD INDEX idx_room_type_id (room_type_id) COMMENT '房型ID索引';
ALTER TABLE room ADD INDEX idx_room_floor_id (floor_id) COMMENT '楼层ID索引';
ALTER TABLE room ADD INDEX idx_room_composite (hotel_id, status, room_type_id) COMMENT '复合查询索引';

-- 订单表索引优化
ALTER TABLE `orders` ADD INDEX idx_order_customer_id (customer_id) COMMENT '客户ID索引';
ALTER TABLE `orders` ADD INDEX idx_order_check_in_date (check_in_date) COMMENT '入住日期索引';
ALTER TABLE `orders` ADD INDEX idx_order_check_out_date (check_out_date) COMMENT '退房日期索引';
ALTER TABLE `orders` ADD INDEX idx_order_status (order_status) COMMENT '订单状态索引';
ALTER TABLE `orders` ADD INDEX idx_order_hotel_id (hotel_id) COMMENT '酒店ID索引';
ALTER TABLE `orders` ADD INDEX idx_order_created_at (created_at) COMMENT '创建时间索引';
ALTER TABLE `orders` ADD INDEX idx_order_composite (hotel_id, order_status, check_in_date) COMMENT '订单复合索引';

-- 客户表索引优化
ALTER TABLE customer ADD INDEX idx_customer_phone (phone) COMMENT '手机号索引';
ALTER TABLE customer ADD INDEX idx_customer_id_card (id_card) COMMENT '身份证索引';
ALTER TABLE customer ADD INDEX idx_customer_hotel_id (hotel_id) COMMENT '酒店ID索引';

-- 员工表索引优化
ALTER TABLE employee ADD INDEX idx_employee_username (username) COMMENT '用户名索引';
ALTER TABLE employee ADD INDEX idx_employee_phone (phone) COMMENT '手机号索引';
ALTER TABLE employee ADD INDEX idx_employee_status (status) COMMENT '状态索引';
ALTER TABLE employee ADD INDEX idx_employee_hotel_id (hotel_id) COMMENT '酒店ID索引';

-- 财务记录表索引优化
ALTER TABLE finance_record ADD INDEX idx_finance_type (record_type) COMMENT '记录类型索引';
ALTER TABLE finance_record ADD INDEX idx_finance_date (record_date) COMMENT '日期索引';
ALTER TABLE finance_record ADD INDEX idx_finance_hotel_id (hotel_id) COMMENT '酒店ID索引';

-- 房型表索引优化
ALTER TABLE room_type ADD INDEX idx_room_type_hotel_id (hotel_id) COMMENT '酒店ID索引';

-- 楼层表索引优化
ALTER TABLE floor ADD INDEX idx_floor_hotel_id (hotel_id) COMMENT '酒店ID索引';

-- ============================================
-- 查询性能分析说明
-- ============================================

/*
索引添加原则：
1. WHERE 子句中频繁使用的字段
2. ORDER BY 子句中使用的字段
3. JOIN 关联字段
4. 区分度高的字段（如 status 可能不适合单独索引）

注意事项：
1. 索引会增加写操作的开销（INSERT/UPDATE/DELETE）
2. 索引需要占用额外的存储空间
3. 不要为所有字段都添加索引
4. 定期使用 ANALYZE TABLE 更新统计信息

验证索引效果：
EXPLAIN SELECT * FROM room WHERE status = 'VACANT' AND hotel_id = 1;
*/
