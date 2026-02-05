-- ============================================
-- 酒店管理系统数据库索引优化脚本
-- 执行此脚本优化查询性能
-- ============================================

USE hotel_management;

-- ============================================
-- 1. 订单表索引优化
-- ============================================

-- 订单状态 + 创建时间复合索引（用于订单列表查询）
CREATE INDEX IF NOT EXISTS idx_orders_status_created ON orders(order_status, created_at);

-- 客户ID索引（用于查询客户订单）
CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id);

-- 订单号唯一索引（用于订单查询）
CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_number ON orders(order_number);

-- 入住日期索引（用于查询今日入住）
CREATE INDEX IF NOT EXISTS idx_orders_checkin ON orders(check_in_date);

-- 退房日期索引（用于查询今日退房）
CREATE INDEX IF NOT EXISTS idx_orders_checkout ON orders(check_out_date);

-- 酒店ID + 删除标记复合索引（用于数据隔离）
CREATE INDEX IF NOT EXISTS idx_orders_hotel_deleted ON orders(hotel_id, deleted);

-- ============================================
-- 2. 客户表索引优化
-- ============================================

-- 手机号索引（用于客户查询）
CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);

-- 身份证号索引（用于客户识别）
CREATE INDEX IF NOT EXISTS idx_customers_idcard ON customers(id_card);

-- 客户类型 + 会员等级复合索引（用于客户筛选）
CREATE INDEX IF NOT EXISTS idx_customers_type_level ON customers(customer_type, member_level);

-- 酒店ID + 删除标记复合索引
CREATE INDEX IF NOT EXISTS idx_customers_hotel_deleted ON customers(hotel_id, deleted);

-- ============================================
-- 3. 房间表索引优化
-- ============================================

-- 房间状态索引（用于房态查询）
CREATE INDEX IF NOT EXISTS idx_room_status ON room(status);

-- 房型ID索引（用于房型筛选）
CREATE INDEX IF NOT EXISTS idx_room_type ON room(room_type_id);

-- 楼层ID索引（用于楼层筛选）
CREATE INDEX IF NOT EXISTS idx_room_floor ON room(floor_id);

-- 酒店ID + 房间号复合索引（用于房间查询）
CREATE INDEX IF NOT EXISTS idx_room_hotel_number ON room(hotel_id, room_number);

-- ============================================
-- 4. 订单房间关联表索引优化
-- ============================================

-- 订单ID索引（用于查询订单房间）
CREATE INDEX IF NOT EXISTS idx_order_room_order ON order_room(order_id);

-- 房间ID索引（用于查询房间订单）
CREATE INDEX IF NOT EXISTS idx_order_room_room ON order_room(room_id);

-- ============================================
-- 5. 员工表索引优化
-- ============================================

-- 部门索引（用于部门筛选）
CREATE INDEX IF NOT EXISTS idx_employees_dept ON employees(department);

-- 工作状态索引（用于在职员工查询）
CREATE INDEX IF NOT EXISTS idx_employees_status ON employees(work_status);

-- 酒店ID + 删除标记复合索引
CREATE INDEX IF NOT EXISTS idx_employees_hotel_deleted ON employees(hotel_id, deleted);

-- ============================================
-- 6. 财务记录表索引优化
-- ============================================

-- 记录类型 + 交易日期复合索引（用于财务报表）
CREATE INDEX IF NOT EXISTS idx_finance_type_date ON finance_records(record_type, transaction_date);

-- 订单ID索引（用于关联查询）
CREATE INDEX IF NOT EXISTS idx_finance_order ON finance_records(order_id);

-- 酒店ID + 删除标记复合索引
CREATE INDEX IF NOT EXISTS idx_finance_hotel_deleted ON finance_records(hotel_id, deleted);

-- ============================================
-- 7. 查看索引创建结果
-- ============================================

SELECT 
    TABLE_NAME,
    INDEX_NAME,
    COLUMN_NAME,
    CARDINALITY
FROM 
    information_schema.STATISTICS
WHERE 
    TABLE_SCHEMA = 'hotel_management'
ORDER BY 
    TABLE_NAME, INDEX_NAME;
