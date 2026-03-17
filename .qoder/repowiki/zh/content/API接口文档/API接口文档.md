# API接口文档

<cite>
**本文引用的文件**
- [AuthController.java](file://sentinel-backend/src/main/java/com/sentinel/controller/AuthController.java)
- [StrategyController.java](file://sentinel-backend/src/main/java/com/sentinel/controller/StrategyController.java)
- [TraderController.java](file://sentinel-backend/src/main/java/com/sentinel/controller/TraderController.java)
- [DashboardController.java](file://sentinel-backend/src/main/java/com/sentinel/controller/DashboardController.java)
- [MarketController.java](file://sentinel-backend/src/main/java/com/sentinel/controller/MarketController.java)
- [NewsController.java](file://sentinel-backend/src/main/java/com/sentinel/controller/NewsController.java)
- [BacktestController.java](file://sentinel-backend/src/main/java/com/sentinel/controller/BacktestController.java)
- [ApiResponse.java](file://sentinel-backend/src/main/java/com/sentinel/dto/ApiResponse.java)
- [LoginRequest.java](file://sentinel-backend/src/main/java/com/sentinel/dto/LoginRequest.java)
- [RegisterRequest.java](file://sentinel-backend/src/main/java/com/sentinel/dto/RegisterRequest.java)
- [UserDTO.java](file://sentinel-backend/src/main/java/com/sentinel/dto/UserDTO.java)
- [DashboardOverviewDTO.java](file://sentinel-backend/src/main/java/com/sentinel/dto/DashboardOverviewDTO.java)
- [Strategy.java](file://sentinel-backend/src/main/java/com/sentinel/entity/Strategy.java)
- [AiTrader.java](file://sentinel-backend/src/main/java/com/sentinel/entity/AiTrader.java)
- [BacktestTask.java](file://sentinel-backend/src/main/java/com/sentinel/entity/BacktestTask.java)
- [NewsFeed.java](file://sentinel-backend/src/main/java/com/sentinel/entity/NewsFeed.java)
- [application.yml](file://sentinel-backend/src/main/resources/application.yml)
</cite>

## 目录
1. [简介](#简介)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构总览](#架构总览)
5. [详细组件分析](#详细组件分析)
6. [依赖分析](#依赖分析)
7. [性能考虑](#性能考虑)
8. [故障排查指南](#故障排查指南)
9. [结论](#结论)
10. [附录](#附录)

## 简介
本文件为 Sentinel AI 系统的完整 API 接口文档，覆盖认证与用户管理、策略管理、AI 交易员与模型管理、仪表盘数据、策略市场与订阅、回测服务以及新闻资讯等模块。文档提供每个端点的 HTTP 方法、URL 模式、请求参数、响应格式、鉴权方式、错误响应与状态码规范，并给出调用示例与 OpenAPI/Swagger 资源位置。

## 项目结构
后端采用 Spring Boot + MyBatis-Plus 架构，API 基于 RESTful 设计，统一通过 /api 前缀暴露（由配置决定）。各模块控制器按领域划分，DTO 统一返回包装结构，实体类映射数据库表。

```mermaid
graph TB
subgraph "后端服务"
AC["AuthController<br/>认证接口"]
SC["StrategyController<br/>策略管理"]
TC["TraderController<br/>交易员/模型/交易所"]
DC["DashboardController<br/>仪表盘"]
MC["MarketController<br/>策略市场"]
NC["NewsController<br/>新闻资讯"]
BC["BacktestController<br/>回测"]
DTO["DTO<br/>ApiResponse, LoginRequest, RegisterRequest, UserDTO, DashboardOverviewDTO"]
ENT["实体类<br/>Strategy, AiTrader, BacktestTask, NewsFeed"]
CFG["配置<br/>application.yml"]
end
AC --> DTO
SC --> DTO
TC --> DTO
DC --> DTO
MC --> DTO
NC --> DTO
BC --> DTO
AC --> ENT
SC --> ENT
TC --> ENT
DC --> ENT
MC --> ENT
NC --> ENT
BC --> ENT
CFG --> AC
CFG --> SC
CFG --> TC
CFG --> DC
CFG --> MC
CFG --> NC
CFG --> BC
```

图表来源
- [AuthController.java:12-64](file://sentinel-backend/src/main/java/com/sentinel/controller/AuthController.java#L12-L64)
- [StrategyController.java:16-69](file://sentinel-backend/src/main/java/com/sentinel/controller/StrategyController.java#L16-L69)
- [TraderController.java:18-126](file://sentinel-backend/src/main/java/com/sentinel/controller/TraderController.java#L18-L126)
- [DashboardController.java:19-64](file://sentinel-backend/src/main/java/com/sentinel/controller/DashboardController.java#L19-L64)
- [MarketController.java:16-39](file://sentinel-backend/src/main/java/com/sentinel/controller/MarketController.java#L16-L39)
- [NewsController.java:13-27](file://sentinel-backend/src/main/java/com/sentinel/controller/NewsController.java#L13-L27)
- [BacktestController.java:16-46](file://sentinel-backend/src/main/java/com/sentinel/controller/BacktestController.java#L16-L46)
- [ApiResponse.java:8-48](file://sentinel-backend/src/main/java/com/sentinel/dto/ApiResponse.java#L8-L48)
- [application.yml:1-45](file://sentinel-backend/src/main/resources/application.yml#L1-L45)

章节来源
- [application.yml:1-45](file://sentinel-backend/src/main/resources/application.yml#L1-L45)

## 核心组件
- 统一响应体：所有接口返回统一的 ApiResponse 包装结构，包含 code、message、data、timestamp 字段；成功时 code 为 200，失败时使用错误码。
- 鉴权：基于 Spring Security + JWT，除注册/登录/公开市场外，其余接口均需携带 Authorization: Bearer <token>。
- 分页与限制：部分接口支持 limit 参数或默认值，避免一次性返回过多数据。
- Swagger/OpenAPI：可通过 /swagger-ui.html 与 /api/v3/api-docs 访问在线文档与 JSON 规范。

章节来源
- [ApiResponse.java:8-48](file://sentinel-backend/src/main/java/com/sentinel/dto/ApiResponse.java#L8-L48)
- [application.yml:35-39](file://sentinel-backend/src/main/resources/application.yml#L35-L39)

## 架构总览
下图展示客户端到后端各控制器的交互路径与鉴权要求：

```mermaid
sequenceDiagram
participant C as "客户端"
participant S as "Spring MVC"
participant CTRL as "具体控制器"
participant SVC as "业务服务层"
participant DB as "数据库"
C->>S : "HTTP 请求"
S->>CTRL : "路由到控制器方法"
CTRL->>SVC : "调用业务逻辑"
SVC->>DB : "持久化/查询"
DB-->>SVC : "返回数据"
SVC-->>CTRL : "业务结果"
CTRL-->>C : "ApiResponse 包装响应"
```

图表来源
- [AuthController.java:12-64](file://sentinel-backend/src/main/java/com/sentinel/controller/AuthController.java#L12-L64)
- [StrategyController.java:16-69](file://sentinel-backend/src/main/java/com/sentinel/controller/StrategyController.java#L16-L69)
- [TraderController.java:18-126](file://sentinel-backend/src/main/java/com/sentinel/controller/TraderController.java#L18-L126)
- [DashboardController.java:19-64](file://sentinel-backend/src/main/java/com/sentinel/controller/DashboardController.java#L19-L64)
- [MarketController.java:16-39](file://sentinel-backend/src/main/java/com/sentinel/controller/MarketController.java#L16-L39)
- [NewsController.java:13-27](file://sentinel-backend/src/main/java/com/sentinel/controller/NewsController.java#L13-L27)
- [BacktestController.java:16-46](file://sentinel-backend/src/main/java/com/sentinel/controller/BacktestController.java#L16-L46)

## 详细组件分析

### 认证管理接口
- 基础路径：/api/auth
- 鉴权：除注册/登录/二次验证校验外，其他接口需 Authorization: Bearer <token>
- 统一响应：ApiResponse

1) 用户注册
- 方法与路径：POST /api/auth/register
- 请求体：RegisterRequest
  - email: 邮箱，必填，合法邮箱格式
  - password: 密码，必填，6-32 位
  - nickname: 昵称，必填，2-20 位
- 成功响应：ApiResponse<UserDTO>
- 失败响应：ApiResponse（错误码非 200）

2) 用户登录
- 方法与路径：POST /api/auth/login
- 请求体：LoginRequest
  - email: 邮箱，必填，合法邮箱格式
  - password: 密码，必填
- 成功响应：ApiResponse<LoginResponse>
- 失败响应：ApiResponse

3) 二次验证校验
- 方法与路径：POST /api/auth/verify-2fa
- 查询参数：
  - email: 邮箱
  - code: 验证码
- 成功响应：ApiResponse<LoginResponse>
- 失败响应：ApiResponse

4) 获取当前用户信息
- 方法与路径：GET /api/auth/me
- 鉴权：需要 Bearer Token
- 成功响应：ApiResponse<UserDTO>
- 失败响应：ApiResponse

5) 设置二次验证（生成密钥）
- 方法与路径：POST /api/auth/setup-2fa
- 鉴权：需要 Bearer Token
- 成功响应：ApiResponse<string>（返回用于配置TOTP应用的密钥提示）
- 失败响应：ApiResponse

6) 启用二次验证
- 方法与路径：POST /api/auth/enable-2fa
- 查询参数：code（验证码）
- 鉴权：需要 Bearer Token
- 成功响应：ApiResponse<void>
- 失败响应：ApiResponse

章节来源
- [AuthController.java:12-64](file://sentinel-backend/src/main/java/com/sentinel/controller/AuthController.java#L12-L64)
- [RegisterRequest.java:8-22](file://sentinel-backend/src/main/java/com/sentinel/dto/RegisterRequest.java#L8-L22)
- [LoginRequest.java:8-17](file://sentinel-backend/src/main/java/com/sentinel/dto/LoginRequest.java#L8-L17)
- [UserDTO.java:10-22](file://sentinel-backend/src/main/java/com/sentinel/dto/UserDTO.java#L10-L22)

### 仪表盘接口
- 基础路径：/api/dashboard
- 鉴权：需要 Bearer Token

1) 资产概览
- 方法与路径：GET /api/dashboard/overview
- 成功响应：ApiResponse<DashboardOverviewDTO>
- 失败响应：ApiResponse

2) 历史交易记录
- 方法与路径：GET /api/dashboard/trades
- 查询参数：limit，默认 50
- 成功响应：ApiResponse<List<Trade>>
- 失败响应：ApiResponse

3) 当前持仓
- 方法与路径：GET /api/dashboard/positions
- 成功响应：ApiResponse<List<Position>>
- 失败响应：ApiResponse

4) AI 决策流
- 方法与路径：GET /api/dashboard/ai-decisions
- 查询参数：limit，默认 20
- 成功响应：ApiResponse<List<AiDecision>>
- 失败响应：ApiResponse

章节来源
- [DashboardController.java:19-64](file://sentinel-backend/src/main/java/com/sentinel/controller/DashboardController.java#L19-L64)
- [DashboardOverviewDTO.java:10-28](file://sentinel-backend/src/main/java/com/sentinel/dto/DashboardOverviewDTO.java#L10-L28)

### 策略工作室接口
- 基础路径：/api/strategies
- 鉴权：需要 Bearer Token

1) 获取策略列表
- 方法与路径：GET /api/strategies
- 成功响应：ApiResponse<List<Strategy>>
- 失败响应：ApiResponse

2) 获取策略详情
- 方法与路径：GET /api/strategies/{id}
- 路径参数：id（Long）
- 成功响应：ApiResponse<Strategy>
- 失败响应：ApiResponse

3) 创建策略
- 方法与路径：POST /api/strategies
- 请求体：Strategy
- 成功响应：ApiResponse<Strategy>
- 失败响应：ApiResponse

4) 更新策略
- 方法与路径：PUT /api/strategies/{id}
- 路径参数：id（Long）
- 请求体：Strategy
- 成功响应：ApiResponse<Strategy>
- 失败响应：ApiResponse

5) 删除策略
- 方法与路径：DELETE /api/strategies/{id}
- 路径参数：id（Long）
- 成功响应：ApiResponse<void>
- 失败响应：ApiResponse

6) 发布策略
- 方法与路径：POST /api/strategies/{id}/publish
- 路径参数：id（Long）
- 成功响应：ApiResponse<void>
- 失败响应：ApiResponse

章节来源
- [StrategyController.java:16-69](file://sentinel-backend/src/main/java/com/sentinel/controller/StrategyController.java#L16-L69)
- [Strategy.java:12-77](file://sentinel-backend/src/main/java/com/sentinel/entity/Strategy.java#L12-L77)

### AI 交易员管理接口
- 基础路径：/api/traders
- 鉴权：需要 Bearer Token

1) AI 模型管理
- 获取模型列表：GET /api/traders/ai-models
- 创建模型：POST /api/traders/ai-models
- 删除模型：DELETE /api/traders/ai-models/{id}

2) 交易所账户管理
- 获取账户列表：GET /api/traders/exchanges
- 创建账户：POST /api/traders/exchanges
- 删除账户：DELETE /api/traders/exchanges/{id}

3) AI 交易员管理
- 获取交易员列表：GET /api/traders
- 获取交易员详情：GET /api/traders/{id}
- 创建交易员：POST /api/traders
- 更新交易员：PUT /api/traders/{id}
- 删除交易员：DELETE /api/traders/{id}
- 启动交易员：POST /api/traders/{id}/start
- 停止交易员：POST /api/traders/{id}/stop

章节来源
- [TraderController.java:18-126](file://sentinel-backend/src/main/java/com/sentinel/controller/TraderController.java#L18-L126)
- [AiTrader.java:12-56](file://sentinel-backend/src/main/java/com/sentinel/entity/AiTrader.java#L12-L56)

### 策略市场接口
- 基础路径：/api/market
- 鉴权：策略市场接口通常无需登录，但订阅需要登录态

1) 获取公开策略列表
- 方法与路径：GET /api/market/strategies
- 查询参数：keyword（可选）
- 成功响应：ApiResponse<List<Strategy>>
- 失败响应：ApiResponse

2) 订阅策略
- 方法与路径：POST /api/market/strategies/{id}/subscribe
- 路径参数：id（Long）
- 鉴权：需要 Bearer Token
- 成功响应：ApiResponse<void>
- 失败响应：ApiResponse

章节来源
- [MarketController.java:16-39](file://sentinel-backend/src/main/java/com/sentinel/controller/MarketController.java#L16-L39)
- [Strategy.java:12-77](file://sentinel-backend/src/main/java/com/sentinel/entity/Strategy.java#L12-L77)

### 回测接口
- 基础路径：/api/backtest
- 鉴权：需要 Bearer Token

1) 获取回测任务列表
- 方法与路径：GET /api/backtest
- 成功响应：ApiResponse<List<BacktestTask>>
- 失败响应：ApiResponse

2) 获取回测任务详情
- 方法与路径：GET /api/backtest/{id}
- 路径参数：id（Long）
- 成功响应：ApiResponse<BacktestTask>
- 失败响应：ApiResponse

3) 执行回测
- 方法与路径：POST /api/backtest/run
- 请求体：BacktestTask
- 成功响应：ApiResponse<BacktestTask>
- 失败响应：ApiResponse

章节来源
- [BacktestController.java:16-46](file://sentinel-backend/src/main/java/com/sentinel/controller/BacktestController.java#L16-L46)
- [BacktestTask.java:13-67](file://sentinel-backend/src/main/java/com/sentinel/entity/BacktestTask.java#L13-L67)

### 新闻资讯接口
- 基础路径：/api/news
- 鉴权：无需

1) 获取快讯列表
- 方法与路径：GET /api/news
- 查询参数：limit，默认 50
- 成功响应：ApiResponse<List<NewsFeed>>
- 失败响应：ApiResponse

章节来源
- [NewsController.java:13-27](file://sentinel-backend/src/main/java/com/sentinel/controller/NewsController.java#L13-L27)
- [NewsFeed.java:11-33](file://sentinel-backend/src/main/java/com/sentinel/entity/NewsFeed.java#L11-L33)

## 依赖分析
- 控制器依赖业务服务层进行数据处理与持久化调用。
- DTO 作为前后端契约，统一了响应结构与字段类型。
- 实体类映射数据库表，承载策略、交易员、回测任务、新闻等核心数据。
- 配置文件定义了上下文路径、数据库连接、JWT 密钥与过期时间、Swagger 文档路径。

```mermaid
classDiagram
class AuthController
class StrategyController
class TraderController
class DashboardController
class MarketController
class NewsController
class BacktestController
class AuthService
class StrategyService
class TraderService
class DashboardService
class StrategyService
class BacktestService
class NewsService
class ApiResponse
class UserDTO
class LoginRequest
class RegisterRequest
class DashboardOverviewDTO
class Strategy
class AiTrader
class BacktestTask
class NewsFeed
AuthController --> AuthService
StrategyController --> StrategyService
TraderController --> TraderService
DashboardController --> DashboardService
MarketController --> StrategyService
BacktestController --> BacktestService
NewsController --> NewsService
AuthController --> ApiResponse
StrategyController --> ApiResponse
TraderController --> ApiResponse
DashboardController --> ApiResponse
MarketController --> ApiResponse
BacktestController --> ApiResponse
NewsController --> ApiResponse
AuthController --> UserDTO
AuthController --> LoginRequest
AuthController --> RegisterRequest
DashboardController --> DashboardOverviewDTO
StrategyController --> Strategy
TraderController --> AiTrader
BacktestController --> BacktestTask
NewsController --> NewsFeed
```

图表来源
- [AuthController.java:12-64](file://sentinel-backend/src/main/java/com/sentinel/controller/AuthController.java#L12-L64)
- [StrategyController.java:16-69](file://sentinel-backend/src/main/java/com/sentinel/controller/StrategyController.java#L16-L69)
- [TraderController.java:18-126](file://sentinel-backend/src/main/java/com/sentinel/controller/TraderController.java#L18-L126)
- [DashboardController.java:19-64](file://sentinel-backend/src/main/java/com/sentinel/controller/DashboardController.java#L19-L64)
- [MarketController.java:16-39](file://sentinel-backend/src/main/java/com/sentinel/controller/MarketController.java#L16-L39)
- [NewsController.java:13-27](file://sentinel-backend/src/main/java/com/sentinel/controller/NewsController.java#L13-L27)
- [BacktestController.java:16-46](file://sentinel-backend/src/main/java/com/sentinel/controller/BacktestController.java#L16-L46)
- [ApiResponse.java:8-48](file://sentinel-backend/src/main/java/com/sentinel/dto/ApiResponse.java#L8-L48)
- [Strategy.java:12-77](file://sentinel-backend/src/main/java/com/sentinel/entity/Strategy.java#L12-L77)
- [AiTrader.java:12-56](file://sentinel-backend/src/main/java/com/sentinel/entity/AiTrader.java#L12-L56)
- [BacktestTask.java:13-67](file://sentinel-backend/src/main/java/com/sentinel/entity/BacktestTask.java#L13-L67)
- [NewsFeed.java:11-33](file://sentinel-backend/src/main/java/com/sentinel/entity/NewsFeed.java#L11-L33)

## 性能考虑
- 分页与限制：交易历史、AI 决策等接口提供 limit 参数，建议前端分页加载，避免单次返回大量数据。
- 缓存策略：对公开策略列表与新闻资讯可引入缓存以降低数据库压力（建议在服务层实现）。
- 并发控制：回测任务应异步执行并跟踪进度，避免阻塞请求线程。
- 连接池与超时：合理配置数据库连接池与查询超时，防止慢查询影响整体性能。

## 故障排查指南
- 统一错误响应：所有错误使用 ApiResponse，包含 code 与 message；常见错误码如 401（未授权）、403（权限不足）、404（资源不存在）、500（服务器内部错误）。
- 鉴权问题：确认 Authorization 头是否正确携带 Bearer Token，检查 token 是否过期。
- 参数校验：注册/登录请求体需满足 DTO 的校验规则，否则会返回错误响应。
- Swagger 文档：通过 /swagger-ui.html 或 /api/v3/api-docs 查看接口规范与示例。

章节来源
- [ApiResponse.java:8-48](file://sentinel-backend/src/main/java/com/sentinel/dto/ApiResponse.java#L8-L48)
- [application.yml:35-39](file://sentinel-backend/src/main/resources/application.yml#L35-L39)

## 结论
本接口文档覆盖了 Sentinel AI 系统的主要 RESTful API，明确了鉴权方式、请求参数、响应格式与错误处理规范。建议在生产环境中结合限流、WAF、CORS 等安全措施，并通过 Swagger/OpenAPI 进行持续维护与联调。

## 附录

### API 版本与上下文路径
- 上下文路径：/api（由配置决定）
- 版本策略：当前未显式声明 API 版本号，建议后续在路径中加入 /v1、/v2 等版本前缀以保证向后兼容。

章节来源
- [application.yml:1-5](file://sentinel-backend/src/main/resources/application.yml#L1-L5)

### 错误响应格式与状态码规范
- 成功：code=200，message="success"
- 失败：code=500，message=错误描述
- 其他业务错误：code=自定义业务错误码，message=错误描述
- 时间戳：所有响应包含 timestamp 字段

章节来源
- [ApiResponse.java:8-48](file://sentinel-backend/src/main/java/com/sentinel/dto/ApiResponse.java#L8-L48)

### API 调用示例（curl）
以下示例展示典型调用方式，请根据实际环境替换域名与 token。

- 注册
  - curl -X POST http://localhost:8080/api/auth/register -H "Content-Type: application/json" -d '{}'
- 登录
  - curl -X POST http://localhost:8080/api/auth/login -H "Content-Type: application/json" -d '{}'
- 获取当前用户
  - curl -H "Authorization: Bearer YOUR_JWT_TOKEN" http://localhost:8080/api/auth/me
- 获取策略列表
  - curl -H "Authorization: Bearer YOUR_JWT_TOKEN" http://localhost:8080/api/strategies
- 获取公开策略
  - curl 'http://localhost:8080/api/market/strategies?keyword=xxx'
- 订阅策略
  - curl -X POST -H "Authorization: Bearer YOUR_JWT_TOKEN" http://localhost:8080/api/market/strategies/1/subscribe
- 获取回测任务
  - curl -H "Authorization: Bearer YOUR_JWT_TOKEN" http://localhost:8080/api/backtest
- 获取新闻
  - curl 'http://localhost:8080/api/news?limit=50'

### SDK 使用建议
- 前端（浏览器/React/Vue）：使用 fetch 或 axios，统一拦截器处理 Authorization 头与错误响应。
- 后端（Java/Python/Go）：封装通用 HTTP 客户端，复用 ApiResponse 解析与错误处理逻辑。
- 通用建议：统一设置超时、重试、熔断与限流策略。

### OpenAPI 与 Postman
- OpenAPI 规范：访问 /api/v3/api-docs 获取 JSON 规范文件。
- Swagger UI：访问 /swagger-ui.html 在浏览器中查看与调试接口。
- Postman：可导入上述 OpenAPI 文件，自动创建集合与环境变量，便于团队协作与回归测试。

章节来源
- [application.yml:35-39](file://sentinel-backend/src/main/resources/application.yml#L35-L39)

### 限流与安全防护
- 限流：建议在网关或应用层实现基于 IP/用户维度的限流，防止恶意刷接口。
- CORS：配置允许的来源、方法与头，避免跨域风险。
- WAF：启用基础规则，过滤常见注入与异常请求。
- JWT：确保密钥安全存储与轮换，合理设置过期时间；开启 HTTPS 传输。