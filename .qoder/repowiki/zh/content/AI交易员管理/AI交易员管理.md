# AI交易员管理

<cite>
**本文引用的文件**
- [SentinelApplication.java](file://sentinel-backend/src/main/java/com/sentinel/SentinelApplication.java)
- [application.yml](file://sentinel-backend/src/main/resources/application.yml)
- [pom.xml](file://sentinel-backend/pom.xml)
- [AuthController.java](file://sentinel-backend/src/main/java/com/sentinel/controller/AuthController.java)
- [AuthService.java](file://sentinel-backend/src/main/java/com/sentinel/service/AuthService.java)
- [TraderController.java](file://sentinel-backend/src/main/java/com/sentinel/controller/TraderController.java)
- [TraderService.java](file://sentinel-backend/src/main/java/com/sentinel/service/TraderService.java)
- [StrategyController.java](file://sentinel-backend/src/main/java/com/sentinel/controller/StrategyController.java)
- [StrategyService.java](file://sentinel-backend/src/main/java/com/sentinel/service/StrategyService.java)
- [BacktestController.java](file://sentinel-backend/src/main/java/com/sentinel/controller/BacktestController.java)
- [BacktestService.java](file://sentinel-backend/src/main/java/com/sentinel/service/BacktestService.java)
- [AiTrader.java](file://sentinel-backend/src/main/java/com/sentinel/entity/AiTrader.java)
- [AiModel.java](file://sentinel-backend/src/main/java/com/sentinel/entity/AiModel.java)
- [ExchangeAccount.java](file://sentinel-backend/src/main/java/com/sentinel/entity/ExchangeAccount.java)
- [Strategy.java](file://sentinel-backend/src/main/java/com/sentinel/entity/Strategy.java)
- [init.sql](file://sql/init.sql)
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
本项目是一个基于Spring Boot的AI交易员管理系统，支持用户通过策略与AI模型驱动的交易员在多个交易所（如币安、OKX等）进行自动化交易。系统提供AI交易员的创建、启动/停止、生命周期管理；策略与模型的配置；多交易所账户绑定；回测任务执行；以及交易监控与风险管理能力（如止盈止损、仓位管理、实时监控）。后端采用MyBatis-Plus进行数据持久化，JWT进行安全认证，并通过Swagger提供API文档。

## 项目结构
后端采用标准的分层架构：入口类、配置、控制器（Controller）、服务（Service）、实体（Entity）、映射器（Mapper）、工具与安全模块。前端为Next.js应用，通过HTTP接口与后端交互。

```mermaid
graph TB
subgraph "后端"
A["入口类<br/>SentinelApplication"]
B["配置<br/>application.yml"]
C["控制器<br/>AuthController / TraderController / StrategyController / BacktestController"]
D["服务层<br/>AuthService / TraderService / StrategyService / BacktestService"]
E["实体与映射<br/>AiTrader / AiModel / ExchangeAccount / Strategy"]
F["依赖管理<br/>pom.xml"]
end
subgraph "前端"
G["Next.js 应用"]
end
G --> C
A --> C
B --> A
F --> A
C --> D
D --> E
```

图表来源
- [SentinelApplication.java:1-15](file://sentinel-backend/src/main/java/com/sentinel/SentinelApplication.java#L1-L15)
- [application.yml:1-45](file://sentinel-backend/src/main/resources/application.yml#L1-L45)
- [pom.xml:1-128](file://sentinel-backend/pom.xml#L1-L128)

章节来源
- [SentinelApplication.java:1-15](file://sentinel-backend/src/main/java/com/sentinel/SentinelApplication.java#L1-L15)
- [application.yml:1-45](file://sentinel-backend/src/main/resources/application.yml#L1-L45)
- [pom.xml:1-128](file://sentinel-backend/pom.xml#L1-L128)

## 核心组件
- 认证与授权：基于JWT的用户认证，支持二次验证（TOTP）。
- 交易员管理：AI交易员的创建、查询、更新、删除、启动/停止。
- 策略管理：策略的创建、发布、订阅与查询。
- 回测服务：回测任务的创建与模拟执行。
- 数据模型：用户、AI模型、交易所账户、策略、交易员、交易、持仓、AI决策、回测任务等。

章节来源
- [AuthController.java:1-64](file://sentinel-backend/src/main/java/com/sentinel/controller/AuthController.java#L1-L64)
- [AuthService.java:1-145](file://sentinel-backend/src/main/java/com/sentinel/service/AuthService.java#L1-L145)
- [TraderController.java:1-126](file://sentinel-backend/src/main/java/com/sentinel/controller/TraderController.java#L1-L126)
- [TraderService.java:1-143](file://sentinel-backend/src/main/java/com/sentinel/service/TraderService.java#L1-L143)
- [StrategyController.java:1-69](file://sentinel-backend/src/main/java/com/sentinel/controller/StrategyController.java#L1-L69)
- [StrategyService.java:1-101](file://sentinel-backend/src/main/java/com/sentinel/service/StrategyService.java#L1-L101)
- [BacktestController.java:1-46](file://sentinel-backend/src/main/java/com/sentinel/controller/BacktestController.java#L1-L46)
- [BacktestService.java:1-72](file://sentinel-backend/src/main/java/com/sentinel/service/BacktestService.java#L1-L72)

## 架构总览
系统采用前后端分离架构，后端提供REST API，前端通过HTTP调用完成业务操作。认证通过JWT令牌传递，服务层负责业务逻辑编排，数据访问层通过MyBatis-Plus与MySQL交互。

```mermaid
graph TB
FE["前端应用<br/>Next.js"]
AC["认证控制器<br/>AuthController"]
TC["交易员控制器<br/>TraderController"]
SC["策略控制器<br/>StrategyController"]
BC["回测控制器<br/>BacktestController"]
AS["认证服务<br/>AuthService"]
TS["交易员服务<br/>TraderService"]
SS["策略服务<br/>StrategyService"]
BTS["回测服务<br/>BacktestService"]
DB["数据库<br/>MySQL"]
FE --> AC
FE --> TC
FE --> SC
FE --> BC
AC --> AS
TC --> TS
SC --> SS
BC --> BTS
AS --> DB
TS --> DB
SS --> DB
BTS --> DB
```

图表来源
- [AuthController.java:1-64](file://sentinel-backend/src/main/java/com/sentinel/controller/AuthController.java#L1-L64)
- [TraderController.java:1-126](file://sentinel-backend/src/main/java/com/sentinel/controller/TraderController.java#L1-L126)
- [StrategyController.java:1-69](file://sentinel-backend/src/main/java/com/sentinel/controller/StrategyController.java#L1-L69)
- [BacktestController.java:1-46](file://sentinel-backend/src/main/java/com/sentinel/controller/BacktestController.java#L1-L46)
- [AuthService.java:1-145](file://sentinel-backend/src/main/java/com/sentinel/service/AuthService.java#L1-L145)
- [TraderService.java:1-143](file://sentinel-backend/src/main/java/com/sentinel/service/TraderService.java#L1-L143)
- [StrategyService.java:1-101](file://sentinel-backend/src/main/java/com/sentinel/service/StrategyService.java#L1-L101)
- [BacktestService.java:1-72](file://sentinel-backend/src/main/java/com/sentinel/service/BacktestService.java#L1-L72)

## 详细组件分析

### 认证与安全
- 支持注册、登录、二次验证（TOTP）设置与启用。
- 登录成功后返回JWT令牌，后续请求需携带令牌进行鉴权。
- 当用户启用二次验证时，登录流程会先返回“需要二次验证”的状态，随后通过验证码校验后发放令牌。

```mermaid
sequenceDiagram
participant FE as "前端"
participant AC as "AuthController"
participant AS as "AuthService"
participant DB as "数据库"
FE->>AC : POST /auth/login
AC->>AS : 执行用户名密码认证
AS->>DB : 查询用户信息
DB-->>AS : 返回用户
AS-->>AC : 返回是否需要二次验证
alt 启用二次验证
FE->>AC : POST /auth/verify-2FA
AC->>AS : 校验TOTP验证码
AS->>DB : 更新用户状态
DB-->>AS : 成功
AS-->>AC : 返回JWT令牌
else 无需二次验证
AS-->>AC : 直接返回JWT令牌
end
AC-->>FE : 返回登录响应
```

图表来源
- [AuthController.java:27-62](file://sentinel-backend/src/main/java/com/sentinel/controller/AuthController.java#L27-L62)
- [AuthService.java:47-89](file://sentinel-backend/src/main/java/com/sentinel/service/AuthService.java#L47-L89)
- [AuthService.java:91-119](file://sentinel-backend/src/main/java/com/sentinel/service/AuthService.java#L91-L119)

章节来源
- [AuthController.java:1-64](file://sentinel-backend/src/main/java/com/sentinel/controller/AuthController.java#L1-L64)
- [AuthService.java:1-145](file://sentinel-backend/src/main/java/com/sentinel/service/AuthService.java#L1-L145)

### AI交易员管理
- 提供AI模型与交易所账户的增删改查，以及交易员的全生命周期管理（查询、创建、更新、删除、启动、停止）。
- 交易员运行状态字段用于控制是否参与交易执行流程。
- 交易员与AI模型、交易所账户、策略之间建立外键关联，便于统一管理与查询。

```mermaid
classDiagram
class AiTrader {
+Long id
+Long userId
+Long aiModelId
+Long exchangeAccountId
+Long strategyId
+String traderName
+String tradingPairs
+String tradingFrequency
+Integer maxRetries
+String marginMode
+Integer leverage
+BigDecimal totalPnl
+Integer tradeCount
+Integer runningStatus
}
class AiModel {
+Long id
+Long userId
+String modelProvider
+String modelName
+String apiKey
+String baseUrl
+Integer status
}
class ExchangeAccount {
+Long id
+Long userId
+String exchangeName
+String accountName
+String apiKey
+String apiSecret
+String passphrase
+Integer status
}
class Strategy {
+Long id
+Long userId
+String strategyName
+String description
+String dataSources
+String indicators
+String riskParams
+String systemPrompt
+String roleDefinition
+String tradingPrinciples
+String entryConditions
+String decisionProcess
+BigDecimal takeProfitRatio
+BigDecimal stopLossRatio
+BigDecimal maxPositionValue
+Boolean isPublic
+Integer subscribeCount
+Integer status
}
AiTrader --> AiModel : "关联"
AiTrader --> ExchangeAccount : "关联"
AiTrader --> Strategy : "关联"
```

图表来源
- [AiTrader.java:1-56](file://sentinel-backend/src/main/java/com/sentinel/entity/AiTrader.java#L1-L56)
- [AiModel.java:1-41](file://sentinel-backend/src/main/java/com/sentinel/entity/AiModel.java#L1-L41)
- [ExchangeAccount.java:1-43](file://sentinel-backend/src/main/java/com/sentinel/entity/ExchangeAccount.java#L1-L43)
- [Strategy.java:1-77](file://sentinel-backend/src/main/java/com/sentinel/entity/Strategy.java#L1-L77)

章节来源
- [TraderController.java:1-126](file://sentinel-backend/src/main/java/com/sentinel/controller/TraderController.java#L1-L126)
- [TraderService.java:1-143](file://sentinel-backend/src/main/java/com/sentinel/service/TraderService.java#L1-L143)
- [AiTrader.java:1-56](file://sentinel-backend/src/main/java/com/sentinel/entity/AiTrader.java#L1-L56)
- [AiModel.java:1-41](file://sentinel-backend/src/main/java/com/sentinel/entity/AiModel.java#L1-L41)
- [ExchangeAccount.java:1-43](file://sentinel-backend/src/main/java/com/sentinel/entity/ExchangeAccount.java#L1-L43)
- [Strategy.java:1-77](file://sentinel-backend/src/main/java/com/sentinel/entity/Strategy.java#L1-L77)

### 策略管理
- 支持策略的创建、更新、删除、发布与订阅。
- 公开策略可被其他用户订阅，订阅数用于排序展示。
- 策略包含系统提示词、角色定义、交易纲领、开仓依据、决策流程及风险参数等JSON配置字段。

```mermaid
sequenceDiagram
participant FE as "前端"
participant SC as "StrategyController"
participant SS as "StrategyService"
participant DB as "数据库"
FE->>SC : GET /strategies
SC->>SS : 获取用户策略列表
SS->>DB : 查询策略
DB-->>SS : 返回策略列表
SS-->>SC : 返回策略列表
SC-->>FE : 响应
FE->>SC : POST /strategies
SC->>SS : 创建策略
SS->>DB : 插入策略
DB-->>SS : 成功
SS-->>SC : 返回新建策略
SC-->>FE : 响应
FE->>SC : POST /strategies/{id}/publish
SC->>SS : 发布策略
SS->>DB : 更新状态为已发布
DB-->>SS : 成功
SS-->>SC : 完成
SC-->>FE : 响应
```

图表来源
- [StrategyController.java:25-67](file://sentinel-backend/src/main/java/com/sentinel/controller/StrategyController.java#L25-L67)
- [StrategyService.java:18-74](file://sentinel-backend/src/main/java/com/sentinel/service/StrategyService.java#L18-L74)

章节来源
- [StrategyController.java:1-69](file://sentinel-backend/src/main/java/com/sentinel/controller/StrategyController.java#L1-L69)
- [StrategyService.java:1-101](file://sentinel-backend/src/main/java/com/sentinel/service/StrategyService.java#L1-L101)

### 回测服务
- 支持创建回测任务并模拟执行，生成回测统计指标（如最终权益、总盈亏、收益率、最大回撤、夏普比率、胜率、总交易次数、盈亏比等）。
- 实际生产中应替换为异步任务队列或调度器。

```mermaid
flowchart TD
Start(["创建回测任务"]) --> Insert["插入任务记录<br/>状态=PENDING"]
Insert --> Simulate["模拟回测执行"]
Simulate --> Calc["计算统计指标"]
Calc --> Update["更新任务状态为COMPLETED<br/>写入指标"]
Update --> End(["返回任务结果"])
```

图表来源
- [BacktestController.java:39-44](file://sentinel-backend/src/main/java/com/sentinel/controller/BacktestController.java#L39-L44)
- [BacktestService.java:36-70](file://sentinel-backend/src/main/java/com/sentinel/service/BacktestService.java#L36-L70)

章节来源
- [BacktestController.java:1-46](file://sentinel-backend/src/main/java/com/sentinel/controller/BacktestController.java#L1-L46)
- [BacktestService.java:1-72](file://sentinel-backend/src/main/java/com/sentinel/service/BacktestService.java#L1-L72)

### 交易执行流程（概念性）
以下序列图展示了从策略分析到订单提交的典型链路（概念性，非现有代码实现）：

```mermaid
sequenceDiagram
participant TS as "交易员服务"
participant STR as "策略服务"
participant EX as "交易所账户"
participant ORD as "订单系统"
participant DB as "数据库"
TS->>STR : 加载策略配置
STR-->>TS : 返回策略参数与风控
TS->>EX : 获取行情与账户信息
EX-->>TS : 返回市场数据与可用余额
TS->>TS : AI模型推理与决策
TS->>ORD : 提交订单限价/市价/止损止盈
ORD-->>TS : 订单回报
TS->>DB : 记录交易与持仓
DB-->>TS : 成功
TS-->>TS : 更新累计盈亏与交易次数
```

说明
- 该图为概念流程，用于指导系统扩展与实现，不对应现有具体代码文件。

## 依赖分析
- 核心框架：Spring Boot、Spring Security、MyBatis-Plus。
- 安全：JWT（jjwt），二次验证（TOTP）。
- 文档：OpenAPI/Swagger。
- 数据库：MySQL，MyBatis-Plus自动填充与逻辑删除。
- 工具：Lombok、Gson。

```mermaid
graph TB
POM["pom.xml 依赖声明"]
WEB["spring-boot-starter-web"]
SEC["spring-boot-starter-security"]
MP["mybatis-plus-spring-boot3-starter"]
MYSQL["mysql-connector-j"]
JWT["jjwt-api/jackson/impl"]
SWAGGER["springdoc-openapi-starter-webmvc-ui"]
LOMBOK["lombok"]
TOTP["totp"]
POM --> WEB
POM --> SEC
POM --> MP
POM --> MYSQL
POM --> JWT
POM --> SWAGGER
POM --> LOMBOK
POM --> TOTP
```

图表来源
- [pom.xml:27-96](file://sentinel-backend/pom.xml#L27-L96)

章节来源
- [pom.xml:1-128](file://sentinel-backend/pom.xml#L1-L128)

## 性能考虑
- 数据库连接池与慢查询：合理配置连接池大小与超时，开启慢查询日志定位瓶颈。
- 缓存策略：对热点策略与模型配置引入缓存，降低数据库压力。
- 异步处理：回测与高频数据拉取建议使用消息队列或异步任务，避免阻塞主线程。
- 分页与索引：对策略、交易、持仓等高频查询表添加合适索引，使用分页查询。
- 并发控制：在交易执行环节加入幂等与并发控制，防止重复下单。
- 日志与监控：结合APM工具对关键路径进行埋点与告警。

## 故障排查指南
- 认证失败
  - 检查JWT密钥与过期配置是否正确。
  - 若启用二次验证，确认验证码是否有效且时间同步。
- 权限不足
  - 确认请求头中携带正确的JWT令牌。
  - 检查用户与资源的归属关系（userId匹配）。
- 数据库异常
  - 检查数据库连接信息与驱动版本。
  - 关注逻辑删除字段与自动填充字段是否按约定设置。
- 回测未完成
  - 确认回测服务是否正确更新任务状态与指标。
  - 如为模拟实现，需替换为真实回测引擎。

章节来源
- [AuthService.java:47-89](file://sentinel-backend/src/main/java/com/sentinel/service/AuthService.java#L47-L89)
- [BacktestService.java:36-70](file://sentinel-backend/src/main/java/com/sentinel/service/BacktestService.java#L36-L70)
- [application.yml:9-13](file://sentinel-backend/src/main/resources/application.yml#L9-L13)

## 结论
本系统提供了AI交易员管理的基础能力，涵盖认证、策略、模型、交易所账户、交易员生命周期与回测。后续可在交易执行链路、多交易所对接、实时监控与风控等方面进一步完善，以满足生产级量化交易需求。

## 附录

### 数据模型与关系
```mermaid
erDiagram
USERS {
bigint id PK
varchar email
varchar password
varchar nickname
boolean two_factor_enabled
varchar two_factor_secret
int status
datetime created_at
datetime updated_at
int deleted
}
EXCHANGE_ACCOUNTS {
bigint id PK
bigint user_id FK
varchar exchange_name
varchar account_name
varchar api_key
varchar api_secret
varchar passphrase
int status
datetime created_at
datetime updated_at
int deleted
}
AI_MODELS {
bigint id PK
bigint user_id FK
varchar model_provider
varchar model_name
varchar api_key
varchar base_url
int status
datetime created_at
datetime updated_at
int deleted
}
AI_TRADERS {
bigint id PK
bigint user_id FK
bigint ai_model_id FK
bigint exchange_account_id FK
bigint strategy_id FK
varchar trader_name
text trading_pairs
varchar trading_frequency
int max_retries
varchar margin_mode
int leverage
decimal total_pnl
int trade_count
int running_status
datetime created_at
datetime updated_at
int deleted
}
STRATEGIES {
bigint id PK
bigint user_id FK
varchar strategy_name
text description
text data_sources
text indicators
text risk_params
text system_prompt
text role_definition
text trading_principles
text entry_conditions
text decision_process
decimal take_profit_ratio
decimal stop_loss_ratio
decimal max_position_value
boolean is_public
int subscribe_count
int status
datetime created_at
datetime updated_at
int deleted
}
TRADES {
bigint id PK
bigint user_id FK
bigint trader_id FK
varchar symbol
varchar side
decimal entry_price
decimal exit_price
decimal quantity
decimal pnl
decimal fee
varchar status
datetime open_time
datetime close_time
datetime created_at
datetime updated_at
}
POSITIONS {
bigint id PK
bigint user_id FK
bigint trader_id FK
varchar symbol
varchar side
decimal entry_price
decimal current_price
decimal quantity
decimal unrealized_pnl
decimal margin_used
int leverage
varchar status
datetime created_at
datetime updated_at
}
AI_DECISIONS {
bigint id PK
bigint user_id FK
bigint trader_id FK
varchar symbol
varchar action
text reasoning
varchar status
text error_message
datetime created_at
}
BACKTEST_TASKS {
bigint id PK
bigint user_id FK
bigint strategy_id FK
bigint ai_model_id FK
varchar symbol
date start_date
date end_date
decimal initial_capital
decimal fee_rate
decimal slippage
varchar status
int progress
decimal final_equity
decimal total_pnl
decimal total_pnl_percent
decimal max_drawdown
decimal sharpe_ratio
decimal win_rate
int total_trades
decimal profit_factor
datetime created_at
datetime updated_at
}
USERS ||--o{ EXCHANGE_ACCOUNTS : "拥有"
USERS ||--o{ AI_MODELS : "拥有"
USERS ||--o{ AI_TRADERS : "拥有"
USERS ||--o{ STRATEGIES : "拥有"
AI_TRADERS }o--|| AI_MODELS : "使用"
AI_TRADERS }o--|| EXCHANGE_ACCOUNTS : "使用"
AI_TRADERS }o--|| STRATEGIES : "应用"
AI_TRADERS ||--o{ TRADES : "产生"
AI_TRADERS ||--o{ POSITIONS : "持有"
AI_TRADERS ||--o{ AI_DECISIONS : "记录"
STRATEGIES ||--o{ BACKTEST_TASKS : "驱动"
```

图表来源
- [init.sql:7-210](file://sql/init.sql#L7-L210)

### API接口清单（后端）
- 认证管理
  - POST /auth/register：用户注册
  - POST /auth/login：用户登录
  - POST /auth/verify-2FA：二次验证
  - GET /auth/me：获取当前用户信息
  - POST /auth/setup-2fa：设置二次验证密钥
  - POST /auth/enable-2fa：启用二次验证
- AI交易员管理
  - GET /traders/ai-models：获取AI模型列表
  - POST /traders/ai-models：创建AI模型
  - DELETE /traders/ai-models/{id}：删除AI模型
  - GET /traders/exchanges：获取交易所账户列表
  - POST /traders/exchanges：创建交易所账户
  - DELETE /traders/exchanges/{id}：删除交易所账户
  - GET /traders：获取交易员列表
  - GET /traders/{id}：获取交易员详情
  - POST /traders：创建交易员
  - PUT /traders/{id}：更新交易员
  - DELETE /traders/{id}：删除交易员
  - POST /traders/{id}/start：启动交易员
  - POST /traders/{id}/stop：停止交易员
- 策略工作室
  - GET /strategies：获取策略列表
  - GET /strategies/{id}：获取策略详情
  - POST /strategies：创建策略
  - PUT /strategies/{id}：更新策略
  - DELETE /strategies/{id}：删除策略
  - POST /strategies/{id}/publish：发布策略
- 策略回测
  - GET /backtest：获取回测任务列表
  - GET /backtest/{id}：获取回测任务详情
  - POST /backtest/run：执行回测

章节来源
- [AuthController.java:20-62](file://sentinel-backend/src/main/java/com/sentinel/controller/AuthController.java#L20-L62)
- [TraderController.java:27-124](file://sentinel-backend/src/main/java/com/sentinel/controller/TraderController.java#L27-L124)
- [StrategyController.java:25-67](file://sentinel-backend/src/main/java/com/sentinel/controller/StrategyController.java#L25-L67)
- [BacktestController.java:25-44](file://sentinel-backend/src/main/java/com/sentinel/controller/BacktestController.java#L25-L44)

### 多交易所集成与数据同步（概念性）
- 接口设计：为每个交易所抽象统一的数据接口与订单接口，屏蔽底层差异。
- 账户绑定：通过ExchangeAccount表保存各交易所API凭据与参数。
- 数据同步：定时拉取K线、资金与持仓，合并到本地数据库，供策略与交易员使用。
- 风险控制：在下单前检查最大持仓价值、止损止盈比例等风控参数。

说明
- 该部分为系统扩展建议，非现有代码实现。

### 交易历史查询与性能分析（概念性）
- 交易历史：通过TRADES表记录每笔交易的开仓/平仓、盈亏与手续费。
- 性能分析：基于回测任务表中的指标（总盈亏、收益率、最大回撤、夏普比率、胜率、盈亏比等）进行评估与对比。

说明
- 该部分为系统扩展建议，非现有代码实现。

### 常见问题排查与性能优化建议
- 常见问题
  - 登录失败：检查用户名密码与二次验证状态。
  - 权限错误：确认用户与资源归属关系。
  - 数据库连接失败：核对连接字符串与驱动。
- 性能优化
  - 对高频查询表建立索引，使用分页。
  - 使用缓存减少重复查询。
  - 异步化回测与高频数据拉取。
  - 在交易执行环节增加幂等与并发控制。

章节来源
- [AuthService.java:47-89](file://sentinel-backend/src/main/java/com/sentinel/service/AuthService.java#L47-L89)
- [BacktestService.java:36-70](file://sentinel-backend/src/main/java/com/sentinel/service/BacktestService.java#L36-L70)
- [application.yml:9-13](file://sentinel-backend/src/main/resources/application.yml#L9-L13)