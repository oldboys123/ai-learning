-- AI分析报告表
CREATE TABLE IF NOT EXISTS ai_reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '报告ID',
    hotel_id BIGINT NOT NULL COMMENT '酒店ID',
    report_type VARCHAR(50) NOT NULL COMMENT '报告类型: overview/finance/customer/room',
    start_date DATE NOT NULL COMMENT '分析开始日期',
    end_date DATE NOT NULL COMMENT '分析结束日期',
    title VARCHAR(255) NOT NULL COMMENT '报告标题',
    content TEXT NOT NULL COMMENT '报告内容(Markdown)',
    status ENUM('generating', 'completed', 'failed') DEFAULT 'generating' COMMENT '报告状态',
    tokens_used INT DEFAULT 0 COMMENT '消耗的token数',
    cost DECIMAL(10,4) DEFAULT 0 COMMENT 'API调用成本(美元)',
    error_message VARCHAR(500) DEFAULT NULL COMMENT '错误信息(失败时)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_hotel_id (hotel_id),
    INDEX idx_type_date (report_type, start_date, end_date),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='AI分析报告表';
