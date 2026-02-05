# 酒店管理系统

## 项目简介

酒店管理系统是一个基于微服务架构的企业级酒店管理平台，采用前后端分离的开发模式，提供完整的酒店业务管理功能。

## 技术栈

### 后端技术栈
- **框架**: Spring Cloud 微服务架构
- **数据库**: MySQL 8.0
- **缓存**: Redis 7.0
- **服务注册**: Nacos
- **消息队列**: RabbitMQ
- **网关**: Spring Cloud Gateway

### 前端技术栈
- **框架**: Vue 3 + TypeScript 5.x
- **构建工具**: Vite 5.x
- **UI组件库**: Element Plus
- **状态管理**: Pinia
- **路由**: Vue Router 4.x
- **HTTP客户端**: Axios
- **图表**: ECharts

## 功能模块

### 1. 房态管理
- 房间列表管理
- 房态图可视化展示
- 房型管理
- 楼层管理
- 房间状态实时更新

### 2. 订单管理
- 订单列表管理
- 创建订单
- 入住办理
- 退房办理
- 订单状态流转

### 3. 客户管理
- 客户列表管理
- 客户详情查看
- 客户订单历史
- 客户统计信息

### 4. 员工管理
- 员工列表管理
- 员工排班管理
- 部门职位管理

### 5. 财务管理
- 收入记录管理
- 支出记录管理
- 财务报表生成
- 收支统计分析

### 6. 系统管理
- 用户管理
- 角色权限管理
- 系统设置

## 快速开始

### 环境要求
- Node.js 18+
- Java 17+
- MySQL 8.0+
- Redis 7.0+
- Docker & Docker Compose

### 安装步骤

#### 1. 克隆项目
```bash
git clone <repository-url>
cd hotel-management-system
```

#### 2. 启动基础设施（Docker）
```bash
cd docker
docker-compose up -d mysql redis nacos rabbitmq
```

#### 3. 初始化数据库
```bash
# 数据库初始化脚本会自动执行
# 位于 database/init.sql
```

#### 4. 启动前端
```bash
cd frontend
npm install
npm run dev
```

#### 5. 启动后端
```bash
# 分别启动各个微服务
cd backend/gateway
mvn spring-boot:run

# 其他服务类似...
```

### 默认账号
- **超级管理员**: admin / 123456
- **酒店管理员**: hotel_admin / 123456
- **前台人员**: front_desk / 123456

## 项目结构

```
hotel-management-system/
├── backend/                    # 后端微服务
│   ├── gateway/               # API网关
│   ├── room-service/          # 房态服务
│   ├── order-service/         # 订单服务
│   ├── customer-service/      # 客户服务
│   ├── employee-service/      # 员工服务
│   ├── finance-service/       # 财务服务
│   └── system-service/        # 系统服务
├── frontend/                   # 前端应用
│   ├── src/
│   │   ├── api/              # API接口
│   │   ├── components/       # 组件
│   │   ├── views/            # 页面
│   │   ├── stores/           # 状态管理
│   │   ├── router/           # 路由
│   │   └── utils/            # 工具函数
│   └── package.json
├── database/                   # 数据库脚本
│   └── init.sql
├── docker/                     # Docker配置
│   ├── docker-compose.yml
│   └── nginx.conf
└── docs/                       # 文档
    └── README.md
```

## 开发规范

### 代码规范
- 遵循 ESLint 和 Prettier 规范
- 后端遵循阿里巴巴 Java 开发规范
- 统一的命名规范和注释规范

### Git 提交规范
- feat: 新功能
- fix: 修复
- docs: 文档
- style: 格式
- refactor: 重构
- test: 测试
- chore: 构建/工具

## 部署说明

### Docker 部署
```bash
cd docker
docker-compose up -d
```

### 手动部署
1. 构建前端项目: `cd frontend && npm run build`
2. 构建后端项目: `cd backend && mvn clean package`
3. 部署到服务器
4. 配置 Nginx 反向代理

## 许可证

MIT License