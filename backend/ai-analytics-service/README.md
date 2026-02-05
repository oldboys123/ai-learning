# AI智能数据分析服务

## 服务说明

AI Analytics Service（端口：8086）为酒店管理系统提供智能数据分析能力，通过集成NVIDIA NIM API，自动生成经营分析报告。

## 功能特性

- **4种分析类型**：经营概览、财务分析、客户分析、房型分析
- **流式生成**：实时展示AI生成进度
- **数据安全**：自动脱敏敏感信息（手机号、身份证号）
- **历史管理**：查看、删除历史报告
- **智能缓存**：相同查询缓存1小时

## 快速开始

### 1. 配置API密钥

在环境变量中设置NVIDIA API密钥：
```bash
export NVIDIA_API_KEY=your-nvidia-api-key
```

### 2. 启动服务

```bash
cd backend/ai-analytics-service
mvn spring-boot:run
```

### 3. 访问服务

- API端点：http://localhost:8080/api/ai-analytics
- 前端页面：http://localhost:5173/#/ai-analytics

## API接口

### 生成AI报告（流式）
```
POST /api/ai-analytics/generate
Content-Type: text/event-stream

Request:
{
    "reportType": "overview", // overview/finance/customer/room
    "startDate": "2026-01-01",
    "endDate": "2026-01-31"
}
```

### 获取报告列表
```
GET /api/ai-analytics/reports?page=1&size=10
```

### 获取报告详情
```
GET /api/ai-analytics/reports/{id}
```

### 删除报告
```
DELETE /api/ai-analytics/reports/{id}
```

## 配置项

```yaml
nvidia:
  api:
    key: ${NVIDIA_API_KEY}
    url: https://integrate.api.nvidia.com/v1/chat/completions
    model: meta/llama3-70b-instruct
    max-tokens: 2000
    temperature: 0.7

ai-analytics:
  cache:
    ttl: 3600  # 缓存1小时
  rate-limit:
    requests-per-minute: 10
```

## 项目结构

```
ai-analytics-service/
├── src/main/java/com/hotel/ai/
│   ├── AIAnalyticsApplication.java      # 启动类
│   ├── client/                          # Feign客户端
│   │   ├── RoomClient.java
│   │   ├── OrderClient.java
│   │   ├── CustomerClient.java
│   │   ├── FinanceClient.java
│   │   └── NvidiaNimClient.java
│   ├── controller/
│   │   └── AIAnalyticsController.java   # API控制器
│   ├── service/
│   │   ├── DataFetcher.java             # 数据聚合
│   │   └── AIReportService.java         # 报告服务
│   ├── util/
│   │   ├── DataMasker.java              # 数据脱敏
│   │   └── PromptManager.java           # 提示词管理
│   ├── entity/
│   │   └── AIReport.java                # 实体类
│   ├── mapper/
│   │   └── AIReportMapper.java          # Mapper接口
│   └── config/
│       ├── MyBatisPlusConfig.java
│       └── WebClientConfig.java
└── src/main/resources/
    ├── application.yml
    └── prompts/                         # 提示词模板
        ├── analytics_overview.txt
        ├── analytics_finance.txt
        ├── analytics_customer.txt
        └── analytics_room.txt
```

## 注意事项

1. 需要NVIDIA API密钥才能正常使用AI功能
2. 依赖其他微服务提供统计数据接口（/stats）
3. 确保Nacos服务注册中心正常运行
4. 生产环境请配置HTTPS和更严格的权限控制

## 故障排查

### 服务无法启动
- 检查端口8086是否被占用
- 检查Nacos是否正常运行
- 检查MySQL和Redis连接配置

### AI生成失败
- 检查NVIDIA_API_KEY是否正确配置
- 检查网络是否能访问NVIDIA API
- 查看日志中的错误信息

### 数据获取失败
- 检查各微服务是否已启动
- 检查Feign客户端配置
- 检查服务注册中心的服务列表
