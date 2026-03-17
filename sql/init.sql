-- Sentinel AI 量化交易系统数据库初始化脚本
-- 创建数据库
CREATE DATABASE IF NOT EXISTS sentinel_ai DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE sentinel_ai;

-- 用户表
CREATE TABLE IF NOT EXISTS users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '用户ID',
    email VARCHAR(100) NOT NULL UNIQUE COMMENT '邮箱地址',
    password VARCHAR(255) NOT NULL COMMENT '密码(加密存储)',
    nickname VARCHAR(50) COMMENT '用户昵称',
    avatar VARCHAR(500) COMMENT '头像URL',
    two_factor_enabled BOOLEAN DEFAULT FALSE COMMENT '是否启用二次验证',
    two_factor_secret VARCHAR(100) COMMENT '二次验证密钥',
    status INT DEFAULT 1 COMMENT '账户状态: 0-禁用 1-正常',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    deleted INT DEFAULT 0 COMMENT '软删除标记: 0-未删除 1-已删除',
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 交易所账户表
CREATE TABLE IF NOT EXISTS exchange_accounts (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '账户ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    exchange_name VARCHAR(50) NOT NULL COMMENT '交易所名称: binance/okx/bybit等',
    account_name VARCHAR(100) COMMENT '账户别名',
    api_key VARCHAR(255) COMMENT 'API密钥',
    api_secret VARCHAR(500) COMMENT 'API密钥Secret',
    passphrase VARCHAR(255) COMMENT 'API密码短语(OKX需要)',
    status INT DEFAULT 1 COMMENT '状态: 0-禁用 1-正常',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    deleted INT DEFAULT 0 COMMENT '软删除标记: 0-未删除 1-已删除',
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='交易所账户表';

-- AI模型表
CREATE TABLE IF NOT EXISTS ai_models (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '模型ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    model_provider VARCHAR(50) NOT NULL COMMENT '模型提供商: deepseek/openai/claude/qwen等',
    model_name VARCHAR(100) COMMENT '模型名称: gpt-4/deepseek-chat等',
    api_key VARCHAR(500) COMMENT 'API密钥',
    base_url VARCHAR(255) COMMENT 'API基础URL(自定义端点)',
    status INT DEFAULT 1 COMMENT '状态: 0-禁用 1-正常',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    deleted INT DEFAULT 0 COMMENT '软删除标记: 0-未删除 1-已删除',
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI模型配置表';

-- AI交易员表
CREATE TABLE IF NOT EXISTS ai_traders (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '交易员ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    ai_model_id BIGINT COMMENT '关联的AI模型ID',
    exchange_account_id BIGINT COMMENT '关联的交易所账户ID',
    strategy_id BIGINT COMMENT '关联的策略ID',
    trader_name VARCHAR(100) NOT NULL COMMENT '交易员名称',
    trading_pairs TEXT COMMENT '交易对列表(JSON数组)',
    trading_frequency VARCHAR(20) COMMENT '交易频率: 1m/5m/15m/1h/4h/1d',
    max_retries INT DEFAULT 3 COMMENT '最大重试次数',
    margin_mode VARCHAR(20) DEFAULT 'cross' COMMENT '保证金模式: cross-全仓 isolated-逐仓',
    leverage INT DEFAULT 1 COMMENT '杠杆倍数',
    scan_interval INT DEFAULT 3 COMMENT 'AI扫描间隔(分钟)',
    total_pnl DECIMAL(20,8) DEFAULT 0 COMMENT '累计盈亏(USDT)',
    trade_count INT DEFAULT 0 COMMENT '总交易次数',
    running_status INT DEFAULT 0 COMMENT '运行状态: 0-停止 1-运行中',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    deleted INT DEFAULT 0 COMMENT '软删除标记: 0-未删除 1-已删除',
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI交易员表';

-- 策略表
CREATE TABLE IF NOT EXISTS strategies (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '策略ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    strategy_name VARCHAR(100) NOT NULL COMMENT '策略名称',
    description TEXT COMMENT '策略描述',
    data_sources TEXT COMMENT '数据源配置(JSON)',
    indicators TEXT COMMENT '技术指标配置(JSON)',
    risk_params TEXT COMMENT '风险参数配置(JSON)',
    system_prompt TEXT COMMENT 'AI系统提示词',
    role_definition TEXT COMMENT 'AI角色定义',
    trading_principles TEXT COMMENT '交易纲领',
    entry_conditions TEXT COMMENT '开仓依据',
    decision_process TEXT COMMENT '决策流程',
    take_profit_ratio DECIMAL(10,4) COMMENT '止盈比例(%)',
    stop_loss_ratio DECIMAL(10,4) COMMENT '止损比例(%)',
    max_position_value DECIMAL(20,8) COMMENT '最大持仓价值(USDT)',
    is_public BOOLEAN DEFAULT FALSE COMMENT '是否公开: 0-私有 1-公开',
    subscribe_count INT DEFAULT 0 COMMENT '订阅数量',
    status INT DEFAULT 0 COMMENT '状态: 0-草稿 1-已发布',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    deleted INT DEFAULT 0 COMMENT '软删除标记: 0-未删除 1-已删除',
    INDEX idx_user_id (user_id),
    INDEX idx_is_public (is_public)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='交易策略表';

-- 交易记录表
CREATE TABLE IF NOT EXISTS trades (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '交易ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    trader_id BIGINT COMMENT '交易员ID',
    symbol VARCHAR(20) NOT NULL COMMENT '交易对: BTCUSDT/ETHUSDT等',
    side VARCHAR(10) NOT NULL COMMENT '交易方向: LONG-做多 SHORT-做空',
    entry_price DECIMAL(20,8) COMMENT '开仓价格',
    exit_price DECIMAL(20,8) COMMENT '平仓价格',
    quantity DECIMAL(20,8) COMMENT '交易数量',
    pnl DECIMAL(20,8) COMMENT '盈亏金额(USDT)',
    fee DECIMAL(20,8) COMMENT '手续费(USDT)',
    status VARCHAR(20) DEFAULT 'OPEN' COMMENT '交易状态: OPEN-持仓中 CLOSED-已平仓',
    open_time DATETIME COMMENT '开仓时间',
    close_time DATETIME COMMENT '平仓时间',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_user_id (user_id),
    INDEX idx_trader_id (trader_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='交易记录表';

-- 持仓表
CREATE TABLE IF NOT EXISTS positions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '持仓ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    trader_id BIGINT COMMENT '交易员ID',
    symbol VARCHAR(20) NOT NULL COMMENT '交易对',
    side VARCHAR(10) NOT NULL COMMENT '持仓方向: LONG-多头 SHORT-空头',
    entry_price DECIMAL(20,8) COMMENT '开仓均价',
    current_price DECIMAL(20,8) COMMENT '当前价格',
    quantity DECIMAL(20,8) COMMENT '持仓数量',
    unrealized_pnl DECIMAL(20,8) COMMENT '未实现盈亏(USDT)',
    margin_used DECIMAL(20,8) COMMENT '占用保证金(USDT)',
    leverage INT DEFAULT 1 COMMENT '杠杆倍数',
    status VARCHAR(20) DEFAULT 'ACTIVE' COMMENT '持仓状态: ACTIVE-活跃 CLOSED-已关闭',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_user_id (user_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='持仓表';

-- AI决策记录表
CREATE TABLE IF NOT EXISTS ai_decisions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '决策ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    trader_id BIGINT COMMENT '交易员ID',
    symbol VARCHAR(20) COMMENT '交易对',
    action VARCHAR(20) COMMENT '决策动作: BUY/SELL/HOLD',
    reasoning TEXT COMMENT 'AI决策推理过程',
    status VARCHAR(20) COMMENT '执行状态: PENDING/EXECUTED/FAILED',
    error_message TEXT COMMENT '错误信息(执行失败时)',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_user_id (user_id),
    INDEX idx_trader_id (trader_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI决策记录表';

-- 回测任务表
CREATE TABLE IF NOT EXISTS backtest_tasks (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '回测任务ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    strategy_id BIGINT COMMENT '策略ID',
    ai_model_id BIGINT COMMENT 'AI模型ID',
    symbol VARCHAR(20) COMMENT '回测交易对',
    start_date DATE COMMENT '回测开始日期',
    end_date DATE COMMENT '回测结束日期',
    initial_capital DECIMAL(20,8) COMMENT '初始资金(USDT)',
    fee_rate DECIMAL(10,6) COMMENT '手续费率(%)',
    slippage DECIMAL(10,6) COMMENT '滑点(%)',
    status VARCHAR(20) DEFAULT 'PENDING' COMMENT '任务状态: PENDING/RUNNING/COMPLETED/FAILED',
    progress INT DEFAULT 0 COMMENT '进度(0-100)',
    final_equity DECIMAL(20,8) COMMENT '最终权益(USDT)',
    total_pnl DECIMAL(20,8) COMMENT '总盈亏(USDT)',
    total_pnl_percent DECIMAL(10,4) COMMENT '总收益率(%)',
    max_drawdown DECIMAL(10,4) COMMENT '最大回撤(%)',
    sharpe_ratio DECIMAL(10,4) COMMENT '夏普比率',
    win_rate DECIMAL(10,4) COMMENT '胜率(%)',
    total_trades INT COMMENT '总交易次数',
    profit_factor DECIMAL(10,4) COMMENT '盈亏比',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='回测任务表';

-- 快讯表
CREATE TABLE IF NOT EXISTS news_feed (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '快讯ID',
    title VARCHAR(500) NOT NULL COMMENT '快讯标题',
    content TEXT COMMENT '快讯内容',
    source VARCHAR(100) COMMENT '来源: CoinDesk/Bloomberg等',
    url VARCHAR(500) COMMENT '原文链接',
    publish_time DATETIME COMMENT '发布时间',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_publish_time (publish_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='快讯资讯表';

-- 插入测试数据
-- 测试用户 (密码: 123456)
INSERT INTO users (email, password, nickname, status) VALUES 
('admin@sentinel.ai', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5pC', 'Admin', 1);

-- 测试快讯数据
INSERT INTO news_feed (title, source, publish_time) VALUES 
('比特币突破65000美元，创近期新高', 'CoinDesk', NOW()),
('以太坊ETF获批准，市场反应积极', 'Bloomberg', DATE_SUB(NOW(), INTERVAL 1 HOUR)),
('Solana生态持续发展，TVL突破50亿美元', 'DeFiLlama', DATE_SUB(NOW(), INTERVAL 2 HOUR)),
('加密货币总市值突破2.5万亿美元', 'CoinMarketCap', DATE_SUB(NOW(), INTERVAL 3 HOUR)),
('美联储暗示可能降息，风险资产普涨', 'Reuters', DATE_SUB(NOW(), INTERVAL 4 HOUR));
