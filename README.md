# 🏨 酒店管理系统 (Hotel Management System)

一个基于微服务架构的现代化酒店管理系统，采用 Vue3 + Spring Boot 技术栈开发。

## 📋 项目概述

### 技术架构

```
┌─────────────────────────────────────────────────────────────┐
│                        前端层 (Frontend)                      │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │   Vue 3     │  │  Element Plus│  │      Pinia         │  │
│  │  TypeScript │  │    SCSS     │  │   Vue Router       │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      网关层 (Gateway)                         │
│              Spring Cloud Gateway (Port: 8080)               │
└─────────────────────────────────────────────────────────────┘
                              │
        ┌──────────┬──────────┼──────────┬──────────┐
        ▼          ▼          ▼          ▼          ▼
┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐
│  Auth    │ │  Room    │ │  Order   │ │ Customer │ │ Employee │
│ Service  │ │ Service  │ │ Service  │ │ Service  │ │ Service  │
│  :8081   │ │  :8082   │ │  :8083   │ │  :8084   │ │  :8085   │
└──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘
        │          │          │          │          │
        └──────────┴──────────┴──────────┴──────────┘
                              │
                    ┌─────────┴─────────┐
                    ▼                   ▼
            ┌──────────────┐    ┌──────────────┐
            │    MySQL     │    │    Nacos     │
            │   Database   │    │   Registry   │
            └──────────────┘    └──────────────┘
```

## 🚀 快速开始

### 环境要求

- **JDK**: 17+
- **Node.js**: 18+
- **MySQL**: 8.0+
- **Maven**: 3.8+
- **Nacos**: 2.2+

### 1. 启动基础设施

```bash
# 启动 Nacos
docker run -d -p 8848:8848 -e MODE=standalone nacos/nacos-server:v2.2.0

# 创建数据库
mysql -u root -p < database/init.sql
```

### 2. 启动后端服务

```bash
cd backend

# 编译项目
mvn clean install

# 启动服务（每个服务在单独的终端）
mvn -pl gateway-service spring-boot:run      # 端口 8080
mvn -pl auth-service spring-boot:run         # 端口 8081
mvn -pl room-service spring-boot:run         # 端口 8082
mvn -pl order-service spring-boot:run        # 端口 8083
mvn -pl customer-service spring-boot:run     # 端口 8084
mvn -pl employee-service spring-boot:run     # 端口 8085
```

### 3. 启动前端

```bash
cd frontend
npm install
npm run dev
```

访问: http://localhost:5173

## 📦 服务列表

| 服务 | 端口 | 描述 | 状态 |
|------|------|------|------|
| Gateway | 8080 | API网关 | ✅ |
| Auth | 8081 | 认证授权 | ✅ |
| Room | 8082 | 房间管理 | ✅ |
| Order | 8083 | 订单管理 | ✅ |
| Customer | 8084 | 客户管理 | ✅ |
| Employee | 8085 | 员工管理 | ✅ |

## 🔑 默认账号

| 账号 | 密码 | 角色 | 权限 |
|------|------|------|------|
| admin | 123456 | 超级管理员 | 所有权限 |
| hotel_admin | 123456 | 酒店管理员 | 除系统管理外所有权限 |
| front_desk | 123456 | 前台人员 | 仪表盘、房态、订单、客户 |

## 📚 API 文档

### 认证服务 (Auth Service)

```
POST   /api/auth/login          # 用户登录
POST   /api/auth/refresh        # 刷新令牌
GET    /api/auth/me             # 获取当前用户
POST   /api/auth/logout         # 用户登出
```

### 房间服务 (Room Service)

```
GET    /api/rooms               # 获取房间列表
GET    /api/rooms/{id}          # 获取房间详情
POST   /api/rooms               # 创建房间
PUT    /api/rooms/{id}          # 更新房间
DELETE /api/rooms/{id}          # 删除房间
PATCH  /api/rooms/{id}/status   # 更新房间状态
GET    /api/rooms/status/overview # 房态概览
```

### 订单服务 (Order Service)

```
GET    /api/orders              # 获取订单列表
GET    /api/orders/{id}         # 获取订单详情
POST   /api/orders              # 创建订单
PUT    /api/orders/{id}         # 更新订单
DELETE /api/orders/{id}         # 删除订单
POST   /api/orders/{id}/cancel  # 取消订单
POST   /api/orders/{id}/check-in   # 办理入住
POST   /api/orders/{id}/check-out  # 办理退房
GET    /api/orders/statistics   # 订单统计
```

### 客户服务 (Customer Service)

```
GET    /api/customers           # 获取客户列表
GET    /api/customers/{id}      # 获取客户详情
POST   /api/customers           # 创建客户
PUT    /api/customers/{id}      # 更新客户
DELETE /api/customers/{id}      # 删除客户
GET    /api/customers/statistics # 客户统计
GET    /api/customers/by-phone  # 根据手机号查询
```

## 🏗️ 项目结构

```
酒店项目/
├── frontend/                    # Vue3 前端项目
│   ├── src/
│   │   ├── api/                # API 接口
│   │   ├── components/         # 公共组件
│   │   ├── stores/             # Pinia 状态管理
│   │   ├── views/              # 页面视图
│   │   └── utils/              # 工具函数
│   ├── package.json
│   └── vite.config.ts
│
├── backend/                     # Spring Boot 后端
│   ├── gateway-service/        # API 网关
│   ├── auth-service/           # 认证服务
│   ├── room-service/           # 房间服务
│   ├── order-service/          # 订单服务
│   ├── customer-service/       # 客户服务
│   ├── employee-service/       # 员工服务
│   └── pom.xml                 # 父项目配置
│
├── database/
│   └── init.sql                # 数据库初始化脚本
│
├── docker/
│   └── docker-compose.yml      # Docker 部署配置
│
└── README.md                   # 项目说明
```

## ✨ 核心功能

### 1. 房态管理
- 实时房态展示（房态图、列表视图）
- 房间状态管理（空闲、入住、脏房、维修）
- 房型管理、楼层管理

### 2. 订单管理
- 订单创建、修改、取消
- 入住/退房办理
- 订单状态流转追踪
- 订单统计报表

### 3. 客户管理
- 客户信息维护
- 会员等级管理
- 客户消费历史
- 客户画像分析

### 4. 员工管理
- 员工信息管理
- 排班管理
- 权限分配

### 5. 财务管理
- 收入/支出记录
- 财务报表生成
- 财务统计分析

### 6. 系统管理
- 用户管理
- 角色权限管理
- 系统配置

## 🔧 开发规范

### 前端规范
- 使用 TypeScript 进行类型检查
- 组件使用 Composition API
- 使用 Pinia 进行状态管理
- API 请求统一封装

### 后端规范
- RESTful API 设计
- 统一响应格式
- 参数校验
- 异常处理

## 📝 更新日志

### v1.0.0 (2025-01-30)
- ✅ 完成基础微服务架构搭建
- ✅ 实现认证授权服务（JWT）
- ✅ 实现房间管理服务
- ✅ 实现订单管理服务
- ✅ 实现客户管理服务
- ✅ 实现员工管理服务
- ✅ 完成前端界面开发
- ✅ 数据库设计与初始化

## 🤝 贡献指南

1. Fork 项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 📄 许可证

[MIT](LICENSE)

## 📞 联系方式

- 项目地址: https://github.com/yourusername/hotel-management-system
- 问题反馈: https://github.com/yourusername/hotel-management-system/issues

---

⭐ 如果这个项目对您有帮助，请给它一个 Star！
