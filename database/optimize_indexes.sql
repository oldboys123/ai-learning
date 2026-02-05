-- ============================================
-- 酒店管理系统 - 数据库优化脚本
-- 执行日期: 2026-01-31
-- ============================================

-- 打印开始信息
SELECT '开始执行数据库优化...' AS message;

-- ============================================
-- 房间表索引优化
-- ============================================
SELECT '正在优化 room 表索引...' AS message;

-- 检查并添加索引
ALTER TABLE room ADD INDEX IF NOT EXISTS idx_room_status (status) COMMENT '房间状态索引';
ALTER TABLE room ADD INDEX IF NOT EXISTS idx_room_hotel_id (hotel_id) COMMENT '酒店ID索引';
ALTER TABLE room ADD INDEX IF NOT EXISTS idx_room_type_id (room_type_id) COMMENT '房型ID索引';
ALTER TABLE room ADD INDEX IF NOT EXISTS idx_room_floor_id (floor_id) COMMENT '楼层ID索引';

-- 复合索引：最常用查询组合
ALTER TABLE room ADD INDEX IF NOT EXISTS idx_room_composite (hotel_id, status, room_type_id) COMMENT '复合查询索引';

-- 创建时间索引（用于排序）
ALTER TABLE room ADD INDEX IF NOT EXISTS idx_room_created_at (created_at) COMMENT '创建时间索引';

-- ============================================
-- 订单表索引优化
-- ============================================
SELECT '正在优化 orders 表索引...' AS message;

ALTER TABLE `orders` ADD INDEX IF NOT EXISTS idx_order_customer_id (customer_id) COMMENT '客户ID索引';
ALTER TABLE `orders` ADD INDEX IF NOT EXISTS idx_order_check_in_date (check_in_date) COMMENT '入住日期索引';
ALTER TABLE `orders` ADD INDEX IF NOT EXISTS idx_order_check_out_date (check_out_date) COMMENT '退房日期索引';
ALTER TABLE `orders` ADD INDEX IF NOT EXISTS idx_order_status (order_status) COMMENT '订单状态索引';
ALTER TABLE `orders` ADD INDEX IF NOT EXISTS idx_order_hotel_id (hotel_id) COMMENT '酒店ID索引';
ALTER TABLE `orders` ADD INDEX IF NOT EXISTS idx_order_created_at (created_at) COMMENT '创建时间索引';
ALTER TABLE `orders` ADD INDEX IF NOT EXISTS idx_order_order_number (order_number) COMMENT '订单号索引';

-- 复合索引：订单查询优化
ALTER TABLE `orders` ADD INDEX IF NOT EXISTS idx_order_composite (hotel_id, order_status, check_in_date) COMMENT '订单复合索引';

-- ============================================
-- 客户表索引优化
-- ============================================
SELECT '正在优化 customer 表索引...' AS message;

ALTER TABLE customer ADD INDEX IF NOT EXISTS idx_customer_phone (phone) COMMENT '手机号索引';
ALTER TABLE customer ADD INDEX IF NOT EXISTS idx_customer_id_card (id_card) COMMENT '身份证索引';
ALTER TABLE customer ADD INDEX IF NOT EXISTS idx_customer_hotel_id (hotel_id) COMMENT '酒店ID索引';
ALTER TABLE customer ADD INDEX IF NOT EXISTS idx_customer_created_at (created_at) COMMENT '创建时间索引';

-- ============================================
-- 员工表索引优化
-- ============================================
SELECT '正在优化 employee 表索引...' AS message;

ALTER TABLE employee ADD INDEX IF NOT EXISTS idx_employee_username (username) COMMENT '用户名索引';
ALTER TABLE employee ADD INDEX IF NOT EXISTS idx_employee_phone (phone) COMMENT '手机号索引';
ALTER TABLE employee ADD INDEX IF NOT EXISTS idx_employee_status (status) COMMENT '状态索引';
ALTER TABLE employee ADD INDEX IF NOT EXISTS idx_employee_hotel_id (hotel_id) COMMENT '酒店ID索引';
ALTER TABLE employee ADD INDEX IF NOT EXISTS idx_employee_department_id (department_id) COMMENT '部门ID索引';

-- ============================================
-- 财务记录表索引优化
-- ============================================
SELECT '正在优化 finance_record 表索引...' AS message;

ALTER TABLE finance_record ADD INDEX IF NOT EXISTS idx_finance_type (record_type) COMMENT '记录类型索引';
ALTER TABLE finance_record ADD INDEX IF NOT EXISTS idx_finance_date (record_date) COMMENT '日期索引';
ALTER TABLE finance_record ADD INDEX IF NOT EXISTS idx_finance_hotel_id (hotel_id) COMMENT '酒店ID索引';
ALTER TABLE finance_record ADD INDEX IF NOT EXISTS idx_finance_created_at (created_at) COMMENT '创建时间索引';

-- ============================================
-- 房型表索引优化
-- ============================================
SELECT '正在优化 room_type 表索引...' AS message;

ALTER TABLE room_type ADD INDEX IF NOT EXISTS idx_room_type_hotel_id (hotel_id) COMMENT '酒店ID索引';

-- ============================================
-- 楼层表索引优化
-- ============================================
SELECT '正在优化 floor 表索引...' AS message;

ALTER TABLE floor ADD INDEX IF NOT EXISTS idx_floor_hotel_id (hotel_id) COMMENT '酒店ID索引';
ALTER TABLE floor ADD INDEX IF NOT EXISTS idx_floor_floor_number (floor_number) COMMENT '楼层号索引';

-- ============================================
-- 订单房间关联表索引优化
-- ============================================
SELECT '正在优化 order_room 表索引...' AS message;

ALTER TABLE order_room ADD INDEX IF NOT EXISTS idx_order_room_order_id (order_id) COMMENT '订单ID索引';
ALTER TABLE order_room ADD INDEX IF NOT EXISTS idx_order_room_room_id (room_id) COMMENT '房间ID索引';

-- ============================================
-- 用户表索引优化（如果存在）
-- ============================================
-- ALTER TABLE user ADD INDEX IF NOT EXISTS idx_user_username (username) COMMENT '用户名索引';
-- ALTER TABLE user ADD INDEX IF NOT EXISTS idx_user_email (email) COMMENT '邮箱索引';

-- ============================================
-- 查看索引创建结果
-- ============================================
SELECT '索引优化完成！查看各表索引情况：' AS message;

-- 查看 room 表索引
SELECT 
    TABLE_NAME, 
    INDEX_NAME, 
    COLUMN_NAME, 
    INDEX_TYPE
FROM information_schema.STATISTICS 
WHERE TABLE_SCHEMA = DATABASE() 
AND TABLE_NAME = 'room';

-- 查看 orders 表索引
SELECT 
    TABLE_NAME, 
    INDEX_NAME, 
    COLUMN_NAME, 
    INDEX_TYPE
FROM information_schema.STATISTICS 
WHERE TABLE_SCHEMA = DATABASE() 
AND TABLE_NAME = 'orders';

-- ============================================
-- 优化完成
-- ============================================
SELECT '数据库索引优化完成！' AS message;
SELECT '建议定期使用 ANALYZE TABLE 更新统计信息' AS tips;
