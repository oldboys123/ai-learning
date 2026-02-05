-- 酒店管理系统数据库初始化脚本
-- 创建数据库
CREATE DATABASE IF NOT EXISTS hotel_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE hotel_management;

-- ============================================
-- 1. 基础数据表
-- ============================================

-- 酒店表
CREATE TABLE hotel (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '酒店ID',
    name VARCHAR(255) NOT NULL COMMENT '酒店名称',
    address TEXT COMMENT '酒店地址',
    phone VARCHAR(20) COMMENT '联系电话',
    email VARCHAR(255) COMMENT '邮箱',
    description TEXT COMMENT '酒店描述',
    logo_url VARCHAR(500) COMMENT 'Logo地址',
    status TINYINT DEFAULT 1 COMMENT '状态：0-禁用 1-启用',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_name (name),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='酒店信息表';

-- 楼层表
CREATE TABLE floor (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '楼层ID',
    hotel_id BIGINT NOT NULL COMMENT '酒店ID',
    floor_number INT NOT NULL COMMENT '楼层号',
    name VARCHAR(100) COMMENT '楼层名称',
    description TEXT COMMENT '楼层描述',
    status TINYINT DEFAULT 1 COMMENT '状态：0-禁用 1-启用',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (hotel_id) REFERENCES hotel(id) ON DELETE CASCADE,
    INDEX idx_hotel_id (hotel_id),
    INDEX idx_floor_number (floor_number),
    UNIQUE KEY uk_hotel_floor (hotel_id, floor_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='楼层信息表';

-- 房型表
CREATE TABLE room_type (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '房型ID',
    hotel_id BIGINT NOT NULL COMMENT '酒店ID',
    name VARCHAR(100) NOT NULL COMMENT '房型名称',
    description TEXT COMMENT '房型描述',
    base_price DECIMAL(10, 2) NOT NULL COMMENT '基础价格',
    capacity INT DEFAULT 2 COMMENT '容纳人数',
    bed_type VARCHAR(50) COMMENT '床型',
    area DECIMAL(8, 2) COMMENT '面积(平方米)',
    amenities TEXT COMMENT '设施配置（JSON格式）',
    images TEXT COMMENT '房型图片（JSON数组）',
    status TINYINT DEFAULT 1 COMMENT '状态：0-禁用 1-启用',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (hotel_id) REFERENCES hotel(id) ON DELETE CASCADE,
    INDEX idx_hotel_id (hotel_id),
    INDEX idx_name (name),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='房型信息表';

-- 房间表
CREATE TABLE room (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '房间ID',
    hotel_id BIGINT NOT NULL COMMENT '酒店ID',
    floor_id BIGINT NOT NULL COMMENT '楼层ID',
    room_type_id BIGINT NOT NULL COMMENT '房型ID',
    room_number VARCHAR(20) NOT NULL COMMENT '房间号',
    status ENUM('VACANT', 'OCCUPIED', 'DIRTY', 'MAINTENANCE') DEFAULT 'VACANT' COMMENT '房间状态：VACANT-空闲 OCCUPIED-入住中 DIRTY-待清洁 MAINTENANCE-维修中',
    floor_plan TEXT COMMENT '平面图位置',
    description TEXT COMMENT '房间描述',
    features TEXT COMMENT '房间特色（JSON格式）',
    images TEXT COMMENT '房间图片（JSON数组）',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (hotel_id) REFERENCES hotel(id) ON DELETE CASCADE,
    FOREIGN KEY (floor_id) REFERENCES floor(id) ON DELETE CASCADE,
    FOREIGN KEY (room_type_id) REFERENCES room_type(id) ON DELETE CASCADE,
    INDEX idx_hotel_id (hotel_id),
    INDEX idx_floor_id (floor_id),
    INDEX idx_room_type_id (room_type_id),
    INDEX idx_status (status),
    INDEX idx_room_number (room_number),
    UNIQUE KEY uk_hotel_room (hotel_id, room_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='房间信息表';

-- ============================================
-- 2. 客户数据表
-- ============================================

-- 客户表
CREATE TABLE customers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '客户ID',
    hotel_id BIGINT NOT NULL COMMENT '酒店ID',
    customer_number VARCHAR(50) UNIQUE NOT NULL COMMENT '客户编号',
    first_name VARCHAR(100) NOT NULL COMMENT '名',
    last_name VARCHAR(100) NOT NULL COMMENT '姓',
    full_name VARCHAR(200) GENERATED ALWAYS AS (CONCAT(first_name, last_name)) STORED COMMENT '全名',
    phone VARCHAR(20) COMMENT '手机号',
    email VARCHAR(255) COMMENT '邮箱',
    id_card VARCHAR(20) COMMENT '身份证号',
    passport VARCHAR(50) COMMENT '护照号',
    address TEXT COMMENT '地址',
    gender ENUM('MALE', 'FEMALE', 'OTHER') DEFAULT 'OTHER' COMMENT '性别',
    birth_date DATE COMMENT '生日',
    nationality VARCHAR(100) COMMENT '国籍',
    customer_type ENUM('REGULAR', 'VIP', 'CORPORATE') DEFAULT 'REGULAR' COMMENT '客户类型：REGULAR-普通 VIP-贵宾 CORPORATE-企业',
    member_level VARCHAR(50) DEFAULT '普通会员' COMMENT '会员等级',
    total_spent DECIMAL(12, 2) DEFAULT 0.00 COMMENT '总消费金额',
    total_nights INT DEFAULT 0 COMMENT '总入住天数',
    last_visited_date DATE COMMENT '最后访问日期',
    remark TEXT COMMENT '备注',
    status TINYINT DEFAULT 1 COMMENT '状态：0-禁用 1-启用',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (hotel_id) REFERENCES hotel(id) ON DELETE CASCADE,
    INDEX idx_hotel_id (hotel_id),
    INDEX idx_customer_number (customer_number),
    INDEX idx_phone (phone),
    INDEX idx_id_card (id_card),
    INDEX idx_customer_type (customer_type),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客户信息表';

-- ============================================
-- 3. 订单数据表
-- ============================================

-- 订单表
CREATE TABLE orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '订单ID',
    hotel_id BIGINT NOT NULL COMMENT '酒店ID',
    customer_id BIGINT NOT NULL COMMENT '客户ID',
    order_number VARCHAR(50) UNIQUE NOT NULL COMMENT '订单号',
    order_type ENUM('ROOM', 'SERVICE', 'BOTH') DEFAULT 'ROOM' COMMENT '订单类型：ROOM-房间 SERVICE-服务 BOTH-房间+服务',
    check_in_date DATE NOT NULL COMMENT '入住日期',
    check_out_date DATE NOT NULL COMMENT '退房日期',
    expected_arrival_time TIME COMMENT '预计到达时间',
    expected_departure_time TIME COMMENT '预计离开时间',
    actual_check_in_time TIMESTAMP COMMENT '实际入住时间',
    actual_check_out_time TIMESTAMP COMMENT '实际退房时间',
    adults_count INT DEFAULT 1 COMMENT '成人数量',
    children_count INT DEFAULT 0 COMMENT '儿童数量',
    special_requests TEXT COMMENT '特殊要求',
    order_status ENUM('PENDING', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED') DEFAULT 'PENDING' COMMENT '订单状态：PENDING-待确认 CONFIRMED-已确认 CHECKED_IN-已入住 CHECKED_OUT-已退房 CANCELLED-已取消',
    total_amount DECIMAL(10, 2) NOT NULL COMMENT '总金额',
    paid_amount DECIMAL(10, 2) DEFAULT 0.00 COMMENT '已支付金额',
    deposit_amount DECIMAL(10, 2) DEFAULT 0.00 COMMENT '押金金额',
    refund_amount DECIMAL(10, 2) DEFAULT 0.00 COMMENT '退款金额',
    currency VARCHAR(3) DEFAULT 'CNY' COMMENT '货币',
    source VARCHAR(50) DEFAULT 'DIRECT' COMMENT '订单来源：DIRECT-直接预订 OTA-在线平台 PHONE-电话 WALK_IN-上门',
    remark TEXT COMMENT '备注',
    created_by BIGINT COMMENT '创建人ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (hotel_id) REFERENCES hotel(id) ON DELETE CASCADE,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    INDEX idx_hotel_id (hotel_id),
    INDEX idx_customer_id (customer_id),
    INDEX idx_order_number (order_number),
    INDEX idx_order_status (order_status),
    INDEX idx_check_in_date (check_in_date),
    INDEX idx_check_out_date (check_out_date),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订单信息表';

-- 订单房间关联表
CREATE TABLE order_rooms (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    order_id BIGINT NOT NULL COMMENT '订单ID',
    room_id BIGINT NOT NULL COMMENT '房间ID',
    room_price DECIMAL(10, 2) NOT NULL COMMENT '房间价格',
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '分配时间',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (room_id) REFERENCES room(id) ON DELETE CASCADE,
    INDEX idx_order_id (order_id),
    INDEX idx_room_id (room_id),
    UNIQUE KEY uk_order_room (order_id, room_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订单房间关联表';

-- 订单服务表
CREATE TABLE order_services (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    order_id BIGINT NOT NULL COMMENT '订单ID',
    service_name VARCHAR(100) NOT NULL COMMENT '服务名称',
    service_type VARCHAR(50) COMMENT '服务类型',
    quantity INT DEFAULT 1 COMMENT '数量',
    unit_price DECIMAL(10, 2) NOT NULL COMMENT '单价',
    total_price DECIMAL(10, 2) NOT NULL COMMENT '总价',
    service_time TIMESTAMP COMMENT '服务时间',
    status ENUM('PENDING', 'COMPLETED', 'CANCELLED') DEFAULT 'PENDING' COMMENT '状态',
    remark TEXT COMMENT '备注',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    INDEX idx_order_id (order_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订单服务表';

-- ============================================
-- 4. 员工数据表
-- ============================================

-- 员工表
CREATE TABLE employees (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '员工ID',
    hotel_id BIGINT NOT NULL COMMENT '酒店ID',
    employee_code VARCHAR(50) UNIQUE NOT NULL COMMENT '员工编号',
    first_name VARCHAR(100) NOT NULL COMMENT '名',
    last_name VARCHAR(100) NOT NULL COMMENT '姓',
    full_name VARCHAR(200) GENERATED ALWAYS AS (CONCAT(first_name, last_name)) STORED COMMENT '全名',
    phone VARCHAR(20) COMMENT '手机号',
    email VARCHAR(255) COMMENT '邮箱',
    department VARCHAR(100) COMMENT '部门',
    position VARCHAR(100) COMMENT '职位',
    hire_date DATE COMMENT '入职日期',
    employment_status ENUM('ACTIVE', 'INACTIVE', 'TERMINATED') DEFAULT 'ACTIVE' COMMENT '雇佣状态：ACTIVE-在职 INACTIVE-休假 TERMINATED-离职',
    salary DECIMAL(10, 2) COMMENT '薪资',
    emergency_contact_name VARCHAR(200) COMMENT '紧急联系人姓名',
    emergency_contact_phone VARCHAR(20) COMMENT '紧急联系人电话',
    address TEXT COMMENT '地址',
    avatar_url VARCHAR(500) COMMENT '头像地址',
    id_card VARCHAR(20) COMMENT '身份证号',
    remark TEXT COMMENT '备注',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (hotel_id) REFERENCES hotel(id) ON DELETE CASCADE,
    INDEX idx_hotel_id (hotel_id),
    INDEX idx_employee_code (employee_code),
    INDEX idx_department (department),
    INDEX idx_employment_status (employment_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='员工信息表';

-- 员工排班表
CREATE TABLE employee_schedules (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    employee_id BIGINT NOT NULL COMMENT '员工ID',
    schedule_date DATE NOT NULL COMMENT '排班日期',
    shift_start TIME NOT NULL COMMENT '班次开始时间',
    shift_end TIME NOT NULL COMMENT '班次结束时间',
    shift_type ENUM('MORNING', 'AFTERNOON', 'NIGHT', 'ON_CALL') DEFAULT 'MORNING' COMMENT '班次类型：MORNING-早班 AFTERNOON-中班 NIGHT-晚班 ON_CALL-待命',
    status ENUM('SCHEDULED', 'WORKED', 'ABSENT', 'LEAVE') DEFAULT 'SCHEDULED' COMMENT '状态：SCHEDULED-已排班 WORKED-已出勤 ABSENT-缺勤 LEAVE-请假',
    notes TEXT COMMENT '备注',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
    INDEX idx_employee_id (employee_id),
    INDEX idx_schedule_date (schedule_date),
    INDEX idx_status (status),
    UNIQUE KEY uk_employee_date (employee_id, schedule_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='员工排班表';

-- ============================================
-- 5. 财务数据表
-- ============================================

-- 收入记录表
CREATE TABLE revenue_records (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    hotel_id BIGINT NOT NULL COMMENT '酒店ID',
    order_id BIGINT COMMENT '订单ID',
    customer_id BIGINT COMMENT '客户ID',
    room_id BIGINT COMMENT '房间ID',
    revenue_type ENUM('ROOM_REVENUE', 'FOOD_REVENUE', 'SERVICE_REVENUE', 'OTHER_REVENUE') NOT NULL COMMENT '收入类型',
    description TEXT COMMENT '描述',
    amount DECIMAL(10, 2) NOT NULL COMMENT '金额',
    currency VARCHAR(3) DEFAULT 'CNY' COMMENT '货币',
    transaction_date DATE NOT NULL COMMENT '交易日期',
    payment_method ENUM('CASH', 'BANK_TRANSFER', 'CREDIT_CARD', 'WECHAT_PAY', 'ALIPAY', 'OTHER') COMMENT '支付方式',
    payment_reference VARCHAR(255) COMMENT '支付参考号',
    status ENUM('PENDING', 'COMPLETED', 'CANCELLED') DEFAULT 'PENDING' COMMENT '状态',
    notes TEXT COMMENT '备注',
    created_by BIGINT COMMENT '创建人ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (hotel_id) REFERENCES hotel(id) ON DELETE CASCADE,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
    FOREIGN KEY (room_id) REFERENCES room(id) ON DELETE SET NULL,
    INDEX idx_hotel_id (hotel_id),
    INDEX idx_order_id (order_id),
    INDEX idx_revenue_type (revenue_type),
    INDEX idx_transaction_date (transaction_date),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='收入记录表';

-- 支出记录表
CREATE TABLE expense_records (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    hotel_id BIGINT NOT NULL COMMENT '酒店ID',
    employee_id BIGINT COMMENT '员工ID',
    expense_type ENUM('SALARY', 'RENT', 'MAINTENANCE', 'UTILITY', 'SUPPLY', 'OTHER') NOT NULL COMMENT '支出类型',
    description TEXT COMMENT '描述',
    amount DECIMAL(10, 2) NOT NULL COMMENT '金额',
    currency VARCHAR(3) DEFAULT 'CNY' COMMENT '货币',
    expense_date DATE NOT NULL COMMENT '支出日期',
    payment_method ENUM('CASH', 'BANK_TRANSFER', 'CREDIT_CARD', 'WECHAT_PAY', 'ALIPAY', 'OTHER') COMMENT '支付方式',
    payment_reference VARCHAR(255) COMMENT '支付参考号',
    status ENUM('PENDING', 'APPROVED', 'PAID', 'REJECTED') DEFAULT 'PENDING' COMMENT '状态：PENDING-待审批 APPROVED-已审批 PAID-已支付 REJECTED-已拒绝',
    approver_id BIGINT COMMENT '审批人ID',
    approved_at TIMESTAMP COMMENT '审批时间',
    notes TEXT COMMENT '备注',
    created_by BIGINT COMMENT '创建人ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (hotel_id) REFERENCES hotel(id) ON DELETE CASCADE,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE SET NULL,
    INDEX idx_hotel_id (hotel_id),
    INDEX idx_expense_type (expense_type),
    INDEX idx_expense_date (expense_date),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='支出记录表';

-- 财务报表表
CREATE TABLE financial_reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    hotel_id BIGINT NOT NULL COMMENT '酒店ID',
    report_type VARCHAR(50) NOT NULL COMMENT '报表类型：DAILY-日报 WEEKLY-周报 MONTHLY-月报 YEARLY-年报',
    start_date DATE NOT NULL COMMENT '开始日期',
    end_date DATE NOT NULL COMMENT '结束日期',
    title VARCHAR(255) NOT NULL COMMENT '报表标题',
    description TEXT COMMENT '报表描述',
    report_data LONGTEXT COMMENT '报表数据（JSON格式）',
    summary TEXT COMMENT '汇总说明',
    total_revenue DECIMAL(12, 2) DEFAULT 0.00 COMMENT '总收入',
    total_expenses DECIMAL(12, 2) DEFAULT 0.00 COMMENT '总支出',
    net_profit DECIMAL(12, 2) DEFAULT 0.00 COMMENT '净利润',
    status VARCHAR(20) DEFAULT 'GENERATED' COMMENT '状态',
    file_name VARCHAR(255) COMMENT '文件名',
    file_path VARCHAR(500) COMMENT '文件路径',
    generated_by BIGINT COMMENT '生成人ID',
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '生成时间',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (hotel_id) REFERENCES hotel(id) ON DELETE CASCADE,
    INDEX idx_hotel_id (hotel_id),
    INDEX idx_report_type (report_type),
    INDEX idx_start_date (start_date),
    INDEX idx_end_date (end_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='财务报表表';

-- ============================================
-- 6. 系统数据表
-- ============================================

-- 用户表
CREATE TABLE sys_user (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '用户ID',
    hotel_id BIGINT COMMENT '酒店ID（null表示系统管理员）',
    username VARCHAR(50) UNIQUE NOT NULL COMMENT '用户名',
    password VARCHAR(255) NOT NULL COMMENT '密码',
    full_name VARCHAR(100) COMMENT '姓名',
    phone VARCHAR(20) COMMENT '手机号',
    email VARCHAR(255) COMMENT '邮箱',
    avatar_url VARCHAR(500) COMMENT '头像地址',
    employee_id BIGINT COMMENT '关联员工ID',
    last_login_time TIMESTAMP COMMENT '最后登录时间',
    last_login_ip VARCHAR(50) COMMENT '最后登录IP',
    status TINYINT DEFAULT 1 COMMENT '状态：0-禁用 1-启用',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (hotel_id) REFERENCES hotel(id) ON DELETE CASCADE,
    INDEX idx_hotel_id (hotel_id),
    INDEX idx_username (username),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='系统用户表';

-- 角色表
CREATE TABLE sys_role (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '角色ID',
    hotel_id BIGINT COMMENT '酒店ID（null表示系统级角色）',
    role_code VARCHAR(50) NOT NULL COMMENT '角色编码',
    role_name VARCHAR(100) NOT NULL COMMENT '角色名称',
    description TEXT COMMENT '角色描述',
    status TINYINT DEFAULT 1 COMMENT '状态：0-禁用 1-启用',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (hotel_id) REFERENCES hotel(id) ON DELETE CASCADE,
    INDEX idx_hotel_id (hotel_id),
    INDEX idx_role_code (role_code),
    UNIQUE KEY uk_hotel_role (hotel_id, role_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='系统角色表';

-- 用户角色关联表
CREATE TABLE sys_user_role (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    role_id BIGINT NOT NULL COMMENT '角色ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    FOREIGN KEY (user_id) REFERENCES sys_user(id) ON DELETE CASCADE,
    FOREIGN KEY (role_id) REFERENCES sys_role(id) ON DELETE CASCADE,
    UNIQUE KEY uk_user_role (user_id, role_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户角色关联表';

-- 权限表
CREATE TABLE sys_permission (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '权限ID',
    permission_code VARCHAR(100) NOT NULL COMMENT '权限编码',
    permission_name VARCHAR(100) NOT NULL COMMENT '权限名称',
    resource_type VARCHAR(50) COMMENT '资源类型：MENU-菜单 BUTTON-按钮 API-接口',
    parent_id BIGINT DEFAULT 0 COMMENT '父权限ID',
    path VARCHAR(255) COMMENT '路径',
    component VARCHAR(255) COMMENT '组件',
    icon VARCHAR(100) COMMENT '图标',
    sort_order INT DEFAULT 0 COMMENT '排序',
    status TINYINT DEFAULT 1 COMMENT '状态：0-禁用 1-启用',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_parent_id (parent_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='系统权限表';

-- 角色权限关联表
CREATE TABLE sys_role_permission (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    role_id BIGINT NOT NULL COMMENT '角色ID',
    permission_id BIGINT NOT NULL COMMENT '权限ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    FOREIGN KEY (role_id) REFERENCES sys_role(id) ON DELETE CASCADE,
    FOREIGN KEY (permission_id) REFERENCES sys_permission(id) ON DELETE CASCADE,
    UNIQUE KEY uk_role_permission (role_id, permission_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='角色权限关联表';

-- 操作日志表
CREATE TABLE sys_operation_log (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    user_id BIGINT COMMENT '用户ID',
    username VARCHAR(50) COMMENT '用户名',
    operation VARCHAR(100) COMMENT '操作',
    method VARCHAR(255) COMMENT '请求方法',
    params TEXT COMMENT '请求参数',
    ip VARCHAR(50) COMMENT 'IP地址',
    user_agent TEXT COMMENT '浏览器UA',
    operation_time INT COMMENT '执行时长(ms)',
    status TINYINT COMMENT '状态：0-失败 1-成功',
    error_msg TEXT COMMENT '错误信息',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_user_id (user_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='操作日志表';

-- ============================================
-- 7. 初始化数据
-- ============================================

-- 初始化酒店数据
INSERT INTO hotel (id, name, address, phone, email, description, status) VALUES
(1, '示例酒店', '北京市朝阳区建国路1号', '010-12345678', 'contact@example.com', '这是一家示例酒店', 1);

-- 初始化楼层数据
INSERT INTO floor (hotel_id, floor_number, name, description, status) VALUES
(1, 1, '一楼', '大堂、餐厅、会议室', 1),
(1, 2, '二楼', '标准客房区', 1),
(1, 3, '三楼', '商务客房区', 1),
(1, 4, '四楼', '豪华套房区', 1);

-- 初始化房型数据
INSERT INTO room_type (hotel_id, name, description, base_price, capacity, bed_type, area, amenities, status) VALUES
(1, '标准大床房', '舒适大床，免费WiFi', 399.00, 2, '大床', 25.00, '["免费WiFi", "空调", "电视", "24小时热水", "独立卫浴"]', 1),
(1, '标准双床房', '两张单人床，适合朋友出行', 429.00, 2, '双床', 28.00, '["免费WiFi", "空调", "电视", "24小时热水", "独立卫浴"]', 1),
(1, '商务大床房', '宽敞舒适，办公区域', 599.00, 2, '大床', 35.00, '["免费WiFi", "空调", "电视", "24小时热水", "独立卫浴", "办公桌", "迷你吧"]', 1),
(1, '豪华套房', '一室一厅，尊贵体验', 1299.00, 2, '大床', 60.00, '["免费WiFi", "空调", "电视", "24小时热水", "独立卫浴", "客厅", "迷你吧", "浴缸", "景观阳台"]', 1);

-- 初始化房间数据
INSERT INTO room (hotel_id, floor_id, room_type_id, room_number, status, description) VALUES
-- 二楼标准房
(1, 2, 1, '201', 'VACANT', '标准大床房'),
(1, 2, 1, '202', 'VACANT', '标准大床房'),
(1, 2, 1, '203', 'VACANT', '标准大床房'),
(1, 2, 2, '205', 'VACANT', '标准双床房'),
(1, 2, 2, '206', 'VACANT', '标准双床房'),
(1, 2, 2, '207', 'VACANT', '标准双床房'),
-- 三楼商务房
(1, 3, 3, '301', 'VACANT', '商务大床房'),
(1, 3, 3, '302', 'VACANT', '商务大床房'),
(1, 3, 3, '303', 'VACANT', '商务大床房'),
(1, 3, 3, '305', 'VACANT', '商务大床房'),
-- 四楼豪华套房
(1, 4, 4, '401', 'VACANT', '豪华套房'),
(1, 4, 4, '402', 'VACANT', '豪华套房');

-- 初始化系统权限数据
INSERT INTO sys_permission (permission_code, permission_name, resource_type, parent_id, path, component, icon, sort_order) VALUES
-- 仪表盘
('dashboard', '仪表盘', 'MENU', 0, '/dashboard', 'dashboard/index', 'Dashboard', 1),
-- 房态管理
('room', '房态管理', 'MENU', 0, '/room', NULL, 'House', 2),
('room:list', '房间列表', 'MENU', 2, '/room/list', 'room/index', NULL, 1),
('room:status', '房态图', 'MENU', 2, '/room/status', 'room/status', NULL, 2),
('room:type', '房型管理', 'MENU', 2, '/room/type', 'room/type', NULL, 3),
-- 订单管理
('order', '订单管理', 'MENU', 0, '/order', NULL, 'Document', 3),
('order:list', '订单列表', 'MENU', 6, '/order/list', 'order/index', NULL, 1),
('order:create', '创建订单', 'MENU', 6, '/order/create', 'order/create', NULL, 2),
('order:checkin', '入住办理', 'MENU', 6, '/order/checkin', 'order/checkin', NULL, 3),
-- 客户管理
('customer', '客户管理', 'MENU', 0, '/customer', NULL, 'User', 4),
('customer:list', '客户列表', 'MENU', 10, '/customer/list', 'customer/index', NULL, 1),
('customer:history', '历史记录', 'MENU', 10, '/customer/history', 'customer/history', NULL, 2),
-- 员工管理
('employee', '员工管理', 'MENU', 0, '/employee', NULL, 'UserFilled', 5),
('employee:list', '员工列表', 'MENU', 13, '/employee/list', 'employee/index', NULL, 1),
('employee:schedule', '排班管理', 'MENU', 13, '/employee/schedule', 'employee/schedule', NULL, 2),
-- 财务管理
('finance', '财务管理', 'MENU', 0, '/finance', NULL, 'Money', 6),
('finance:overview', '财务概览', 'MENU', 16, '/finance/overview', 'finance/index', NULL, 1),
('finance:revenue', '收入管理', 'MENU', 16, '/finance/revenue', 'finance/revenue', NULL, 2),
('finance:expense', '支出管理', 'MENU', 16, '/finance/expense', 'finance/expense', NULL, 3),
('finance:report', '财务报表', 'MENU', 16, '/finance/report', 'finance/report', NULL, 4),
-- 系统管理
('system', '系统管理', 'MENU', 0, '/system', NULL, 'Setting', 7),
('system:user', '用户管理', 'MENU', 21, '/system/user', 'system/user', NULL, 1),
('system:role', '角色管理', 'MENU', 21, '/system/role', 'system/role', NULL, 2),
('system:setting', '系统设置', 'MENU', 21, '/system/setting', 'system/setting', NULL, 3);

-- 初始化角色数据
INSERT INTO sys_role (id, role_code, role_name, description, status) VALUES
(1, 'SUPER_ADMIN', '超级管理员', '系统超级管理员，拥有所有权限', 1),
(2, 'HOTEL_ADMIN', '酒店管理员', '酒店管理员，管理酒店所有业务', 1),
(3, 'FRONT_DESK', '前台人员', '前台接待人员', 1),
(4, 'FINANCE', '财务人员', '财务管理相关人员', 1);

-- 初始化用户数据（密码：123456，加密后）
INSERT INTO sys_user (id, hotel_id, username, password, full_name, phone, email, status) VALUES
(1, NULL, 'admin', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EO', '系统管理员', '13800138000', 'admin@example.com', 1),
(2, 1, 'hotel_admin', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EO', '酒店管理员', '13800138001', 'hotel_admin@example.com', 1),
(3, 1, 'front_desk', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EO', '前台小李', '13800138002', 'front@example.com', 1);

-- 初始化用户角色关联
INSERT INTO sys_user_role (user_id, role_id) VALUES
(1, 1),
(2, 2),
(3, 3);

-- 初始化角色权限关联（给超级管理员分配所有权限）
INSERT INTO sys_role_permission (role_id, permission_id)
SELECT 1, id FROM sys_permission;

-- 初始化客户数据
INSERT INTO customers (hotel_id, customer_number, first_name, last_name, phone, email, id_card, gender, customer_type, member_level, status) VALUES
(1, 'CUS202501010001', '张', '三', '13800138000', 'zhangsan@example.com', '110101199001011234', 'MALE', 'REGULAR', '普通会员', 1),
(1, 'CUS202501010002', '李', '四', '13800138001', 'lisi@example.com', '110101199002021234', 'FEMALE', 'VIP', '金卡会员', 1),
(1, 'CUS202501010003', '王', '五', '13800138002', 'wangwu@example.com', '110101199003031234', 'MALE', 'CORPORATE', '企业客户', 1);

-- 初始化员工数据
INSERT INTO employees (hotel_id, employee_code, first_name, last_name, phone, email, department, position, hire_date, employment_status, status) VALUES
(1, 'EMP202501010001', '李', '经理', '13900139000', 'manager@example.com', '管理层', '酒店经理', '2020-01-01', 'ACTIVE', 1),
(1, 'EMP202501010002', '王', '前台', '13900139001', 'wang@example.com', '前厅部', '前台主管', '2021-03-15', 'ACTIVE', 1),
(1, 'EMP202501010003', '赵', '财务', '13900139002', 'zhao@example.com', '财务部', '财务主管', '2020-06-01', 'ACTIVE', 1);

-- 初始化订单数据
INSERT INTO orders (hotel_id, customer_id, order_number, order_type, check_in_date, check_out_date, expected_arrival_time, expected_departure_time, adults_count, children_count, order_status, total_amount, paid_amount, currency, source, created_by) VALUES
(1, 1, 'ORD202501010001', 'ROOM', '2025-02-01', '2025-02-03', '14:00:00', '12:00:00', 2, 0, 'CONFIRMED', 798.00, 798.00, 'CNY', 'DIRECT', 1),
(1, 2, 'ORD202501010002', 'ROOM', '2025-02-05', '2025-02-07', '15:00:00', '12:00:00', 2, 1, 'PENDING', 2598.00, 0.00, 'CNY', 'OTA', 1);

-- 初始化订单房间关联
INSERT INTO order_rooms (order_id, room_id, room_price) VALUES
(1, 1, 399.00),
(2, 11, 1299.00);

-- 初始化收入记录
INSERT INTO revenue_records (hotel_id, order_id, customer_id, room_id, revenue_type, description, amount, transaction_date, payment_method, status) VALUES
(1, 1, 1, 1, 'ROOM_REVENUE', '房费收入', 798.00, '2025-01-01', 'WECHAT_PAY', 'COMPLETED');

-- 初始化支出记录
INSERT INTO expense_records (hotel_id, expense_type, description, amount, expense_date, payment_method, status) VALUES
(1, 'SALARY', '员工工资', 50000.00, '2025-01-01', 'BANK_TRANSFER', 'PAID'),
(1, 'UTILITY', '水电费', 8000.00, '2025-01-01', 'BANK_TRANSFER', 'PAID');

-- 更新房间状态
UPDATE room SET status = 'OCCUPIED' WHERE id IN (1, 11);

-- 提交事务
COMMIT;

-- 打印初始化完成信息
SELECT '酒店管理系统数据库初始化完成！' AS message;
SELECT CONCAT('酒店数量: ', COUNT(*)) FROM hotel;
SELECT CONCAT('楼层数量: ', COUNT(*)) FROM floor;
SELECT CONCAT('房型数量: ', COUNT(*)) FROM room_type;
SELECT CONCAT('房间数量: ', COUNT(*)) FROM room;
SELECT CONCAT('客户数量: ', COUNT(*)) FROM customers;
SELECT CONCAT('员工数量: ', COUNT(*)) FROM employees;
SELECT CONCAT('订单数量: ', COUNT(*)) FROM orders;
SELECT CONCAT('用户数量: ', COUNT(*)) FROM sys_user;