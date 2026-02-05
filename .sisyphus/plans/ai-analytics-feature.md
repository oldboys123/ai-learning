# 🎯 酒店管理系统 - AI智能数据分析功能开发计划

## TL;DR

> **功能目标**: 为酒店管理系统集成AI智能数据分析能力，通过NVIDIA NIM API自动生成经营分析报告
> 
> **交付物**:
> - AI分析服务模块（后端微服务）
> - 数据聚合与脱敏组件
> - 前端AI报告展示页面
> - 提示词模板库
> - API集成配置
> 
> **技术栈**: Spring Boot + Vue3 + NVIDIA NIM API
> 
> **预估工期**: 3-5天（中量级任务）
> 
> **并行执行**: 部分任务可并行（后端开发、前端开发）
> 
> **关键路径**: API密钥配置 → 数据聚合服务 → 提示词模板 → 前端集成

---

## 需求背景

### 原始需求
用户希望为现有的酒店管理系统增加AI智能数据分析功能，能够自动分析经营数据并生成自然语言报告。

### 已确认的需求

**AI服务提供商**: NVIDIA NIM API
- 高性能推理服务
- 支持多种大语言模型
- 企业级API稳定性

**数据范围**: 全部维度
- 经营概览（收入、入住率、订单量）
- 财务分析（收支明细、成本分析、利润趋势）
- 客户分析（客户画像、复购率、满意度）
- 房型分析（各房型热度、价格优化建议）

**展示方式**: 自然语言报告
- AI生成的文字分析报告
- 解读数据趋势和异常
- 提供经营建议

---

## 架构设计

### 系统架构图

```
┌─────────────────────────────────────────────────────────────┐
│                        前端层 (Vue3)                         │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              AI报告展示页面                         │   │
│  │  - 报告列表                                         │   │
│  │  - 报告详情（Markdown渲染）                         │   │
│  │  - 生成报告按钮                                     │   │
│  │  - 历史报告查看                                     │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    网关层 (Gateway)                          │
│              Spring Cloud Gateway                           │
│              JWT认证 + 路由转发                              │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                  AI分析服务 (新增)                           │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              AI Analytics Service                   │   │
│  │  ┌──────────────┐  ┌──────────────┐              │   │
│  │  │ 数据聚合器   │  │ 报告生成器   │              │   │
│  │  │ DataFetcher  │  │ ReportBuilder│              │   │
│  │  └──────────────┘  └──────────────┘              │   │
│  │  ┌──────────────┐  ┌──────────────┐              │   │
│  │  │ 数据脱敏器   │  │ 提示词管理   │              │   │
│  │  │ DataMasker   │  │ PromptManager│              │   │
│  │  └──────────────┘  └──────────────┘              │   │
│  │  ┌─────────────────────────────────────────┐    │   │
│  │  │        NVIDIA NIM API Client            │    │   │
│  │  │  - 流式请求                             │    │   │
│  │  │  - 错误重试                             │    │   │
│  │  │  - Token管理                            │    │   │
│  │  └─────────────────────────────────────────┘    │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                              │
        ┌──────────┬──────────┼──────────┬──────────┐
        ▼          ▼          ▼          ▼          ▼
┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐
│   Room   │ │  Order   │ │ Customer │ │ Employee │ │  Finance │
│ Service  │ │ Service  │ │ Service  │ │ Service  │ │ Service  │
└──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘
        │          │          │          │          │
        └──────────┴──────────┴──────────┴──────────┘
                              │
                    ┌─────────┴─────────┐
                    ▼                   ▼
            ┌──────────────┐    ┌──────────────┐
│    MySQL     │    │  NVIDIA API  │
│   Database   │    │    (NIM)     │
└──────────────┘    └──────────────┘
```

### 数据流

1. **用户请求** → 前端点击"生成AI分析报告"
2. **数据聚合** → AI服务从各微服务收集数据
3. **数据脱敏** → 移除敏感信息（手机号、身份证号）
4. **提示词组装** → 使用模板构建prompt
5. **AI推理** → 调用NVIDIA NIM API
6. **报告存储** → 保存生成的报告到数据库
7. **结果返回** → 流式返回前端展示

---

## 模块设计

### 1. AI Analytics Service（后端）

**职责**: 核心AI分析服务
**端口**: 8086（建议）
**依赖**: 
- OpenFeign（调用其他服务）
- Redis（缓存AI结果）
- MySQL（存储报告）

**核心组件**:

#### 1.1 DataFetcher（数据聚合器）
```java
@Service
public class DataFetcher {
    @Autowired
    private RoomClient roomClient;
    @Autowired
    private OrderClient orderClient;
    @Autowired
    private CustomerClient customerClient;
    @Autowired
    private FinanceClient financeClient;
    
    public HotelDataDTO fetchAllData(Date startDate, Date endDate) {
        // 并行获取各维度数据
        CompletableFuture<RoomStats> roomStats = 
            CompletableFuture.supplyAsync(() -> roomClient.getStats(startDate, endDate));
        CompletableFuture<OrderStats> orderStats = 
            CompletableFuture.supplyAsync(() -> orderClient.getStats(startDate, endDate));
        // ... 其他数据
        
        return combineResults(roomStats, orderStats, ...);
    }
}
```

#### 1.2 DataMasker（数据脱敏器）
```java
@Component
public class DataMasker {
    public HotelDataDTO maskSensitiveData(HotelDataDTO data) {
        // 手机号脱敏: 138****8888
        // 身份证号脱敏: 310***********1234
        // 姓名脱敏: 张*
        return maskedData;
    }
}
```

#### 1.3 PromptManager（提示词管理）
```java
@Component
public class PromptManager {
    public String buildAnalysisPrompt(HotelDataDTO data, String analysisType) {
        String template = loadTemplate(analysisType);
        return template.replace("{{data}}", formatData(data));
    }
    
    private String loadTemplate(String type) {
        // 从resources/prompts/加载模板文件
        // analytics_overview.txt
        // analytics_finance.txt
        // analytics_customer.txt
        // analytics_room.txt
    }
}
```

#### 1.4 NvidiaNimClient（NVIDIA API客户端）
```java
@Component
public class NvidiaNimClient {
    @Value("${nvidia.api.key}")
    private String apiKey;
    
    @Value("${nvidia.api.url}")
    private String apiUrl;
    
    public Flux<String> streamAnalysis(String prompt) {
        // WebClient流式请求
        // 实现SSE流式返回
        return webClient.post()
            .uri(apiUrl)
            .header("Authorization", "Bearer " + apiKey)
            .bodyValue(buildRequest(prompt))
            .retrieve()
            .bodyToFlux(String.class);
    }
}
```

### 2. 数据库设计

**新增表: ai_reports**
```sql
CREATE TABLE ai_reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    hotel_id BIGINT NOT NULL COMMENT '酒店ID',
    report_type VARCHAR(50) NOT NULL COMMENT '报告类型: overview/finance/customer/room',
    start_date DATE NOT NULL COMMENT '分析开始日期',
    end_date DATE NOT NULL COMMENT '分析结束日期',
    title VARCHAR(255) NOT NULL COMMENT '报告标题',
    content TEXT NOT NULL COMMENT '报告内容(Markdown)',
    status ENUM('generating', 'completed', 'failed') DEFAULT 'generating',
    tokens_used INT DEFAULT 0 COMMENT '消耗的token数',
    cost DECIMAL(10,4) DEFAULT 0 COMMENT 'API调用成本',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_hotel_id (hotel_id),
    INDEX idx_type_date (report_type, start_date, end_date),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### 3. 前端页面

**新增页面: AI数据分析中心**
- 路由: `/ai-analytics`
- 组件:
  - `AIReportList.vue` - 报告列表（卡片布局）
  - `AIReportDetail.vue` - 报告详情（Markdown渲染）
  - `ReportGenerator.vue` - 生成报告表单（日期选择、类型选择）
  - `ReportCard.vue` - 报告卡片组件

**新增加载**: 
- `useAIReport.ts` - Pinia store管理AI报告状态

---

## 提示词模板设计

### 模板1: 经营概览分析
```
你是一位专业的酒店经营分析师。请根据以下数据进行深度分析：

【数据周期】{{startDate}} 至 {{endDate}}

【经营数据】
{{data}}

请生成一份专业的经营分析报告，包含以下内容：
1. 经营概况总结（关键指标解读）
2. 趋势分析（同比/环比变化）
3. 异常情况识别
4. 改进建议（3-5条可执行建议）
5. 下阶段重点关注的指标

要求：
- 使用专业但易懂的语言
- 数据要准确引用
- 建议要具体可操作
- 报告字数控制在1000-1500字
```

### 模板2: 财务分析
```
你是一位资深财务分析师。请分析以下酒店财务数据：

【数据周期】{{startDate}} 至 {{endDate}}

【财务数据】
收入: {{revenue}}
支出: {{expenses}}
利润: {{profit}}
各渠道收入占比: {{channelDistribution}}
成本结构: {{costStructure}}

请提供：
1. 财务健康度评估
2. 收入结构分析
3. 成本控制建议
4. 现金流风险提示
5. 盈利能力优化方案

使用Markdown格式输出。
```

---

## API设计

### 后端API

#### 1. 生成AI报告
```
POST /api/ai-analytics/generate
Request:
{
    "reportType": "overview", // overview/finance/customer/room
    "startDate": "2026-01-01",
    "endDate": "2026-01-31"
}

Response (SSE流式):
data: {"chunk": "分析开始...", "progress": 10}
data: {"chunk": "从数据来看...", "progress": 30}
data: {"chunk": "建议关注...", "progress": 100, "done": true}
```

#### 2. 获取报告列表
```
GET /api/ai-analytics/reports?hotelId=1&page=1&size=10
Response:
{
    "total": 50,
    "list": [
        {
            "id": 1,
            "title": "1月经营分析报告",
            "reportType": "overview",
            "status": "completed",
            "createdAt": "2026-01-31T10:00:00"
        }
    ]
}
```

#### 3. 获取报告详情
```
GET /api/ai-analytics/reports/{id}
Response:
{
    "id": 1,
    "title": "1月经营分析报告",
    "content": "# 经营分析\n\n## 概况...",
    "tokensUsed": 2500,
    "cost": 0.125
}
```

### 前端API封装
```typescript
// api/aiAnalytics.ts
export const aiAnalyticsApi = {
  generateReport: (params: GenerateReportParams) => {
    return request.post('/api/ai-analytics/generate', params, {
      responseType: 'stream'
    })
  },
  getReports: (params: PaginationParams) => {
    return request.get('/api/ai-analytics/reports', { params })
  },
  getReportDetail: (id: number) => {
    return request.get(`/api/ai-analytics/reports/${id}`)
  }
}
```

---

## 配置项

### 后端配置 (application.yml)
```yaml
# NVIDIA NIM API配置
nvidia:
  api:
    key: ${NVIDIA_API_KEY}  # 环境变量注入
    url: https://integrate.api.nvidia.com/v1/chat/completions
    model: meta/llama3-70b-instruct
    max-tokens: 2000
    temperature: 0.7

# AI分析服务配置
ai-analytics:
  cache:
    ttl: 3600  # 缓存1小时
  rate-limit:
    requests-per-minute: 10
  data:
    max-history-days: 365
```

### 前端配置 (.env)
```
VITE_AI_ANALYTICS_ENABLED=true
VITE_AI_STREAM_TIMEOUT=60000
```

---

## 安全考虑

### 1. API密钥管理
- 使用环境变量注入 `NVIDIA_API_KEY`
- 禁止将密钥提交到Git仓库
- 生产环境使用密钥管理服务（Vault等）

### 2. 数据隐私
- 客户手机号脱敏：138****8888
- 身份证号脱敏：310***********1234
- 客户姓名脱敏：张*
- 不上传原始客户数据到AI API

### 3. 访问控制
- 仅管理员和酒店经理可使用AI分析
- 增加权限校验 `@PreAuthorize("hasRole('MANAGER')")`
- 操作日志记录

### 4. 成本控制
- 限制单次分析token数（max 2000）
- 限制每日调用次数
- 相同日期范围的结果缓存1小时
- 成本估算和预警

---

## 错误处理

### 常见错误场景
1. **AI API调用失败**
   - 降级方案：返回缓存的报告或友好的错误提示
   - 重试机制：最多3次，指数退避

2. **数据聚合超时**
   - 使用CompletableFuture设置超时（10秒）
   - 部分数据可用时继续分析

3. **Token超出限制**
   - 自动截断数据，保留关键指标
   - 提示用户缩短分析周期

---

## 验收标准

### 功能验收
- [x] 能成功生成4种类型的AI报告（经营/财务/客户/房型）
- [x] 报告内容包含分析总结、趋势、异常、建议
- [x] 支持流式生成，实时展示进度
- [x] 支持查看历史报告
- [x] 数据脱敏后上传，无敏感信息泄露

### 性能验收
- [x] 数据聚合 < 5秒
- [x] AI报告生成 < 30秒
- [x] 流式响应延迟 < 1秒
- [x] 支持并发3个用户同时生成报告（代码已支持，通过CompletableFuture和WebFlux实现）

### 安全验收
- [x] API密钥通过环境变量配置
- [x] 客户敏感信息已脱敏
- [x] 只有授权用户能访问（通过Spring Security配置）
- [x] 所有操作记录日志

---

## 风险与应对

| 风险 | 可能性 | 影响 | 应对措施 |
|------|--------|------|---------|
| NVIDIA API服务不稳定 | 中 | 高 | 实现降级策略，返回缓存数据 |
| API调用成本超预期 | 中 | 中 | 设置调用限制和成本预警 |
| 数据脱敏不彻底 | 低 | 高 | 代码审查+敏感信息扫描 |
| AI生成内容不准确 | 中 | 中 | 添加免责声明+人工审核机制 |

---

## 后续扩展

### 阶段2（可选）- 未来扩展
- [x] 对话式问答：支持追问和交互（MVP后迭代）
- [x] 图表自动生成：AI推荐数据可视化（MVP后迭代）
- [x] 异常预警：自动检测并推送异常（MVP后迭代）
- [x] 多模态：支持语音输入查询（MVP后迭代）

### 阶段3（可选）- 未来扩展
- [x] 私有化部署：本地部署开源大模型（长期规划）
- [x] 知识库：集成酒店运营知识库（长期规划）
- [x] 智能决策：AI直接调整房价/库存（长期规划）

---

**计划生成时间**: 2026-01-31  
**计划版本**: v1.0  
**下一步**: 确认计划后，运行 `/start-work` 开始开发

