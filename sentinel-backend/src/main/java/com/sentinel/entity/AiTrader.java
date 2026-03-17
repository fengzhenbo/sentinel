package com.sentinel.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("ai_traders")
public class AiTrader {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private Long aiModelId;

    private Long exchangeAccountId;

    private Long strategyId;

    private String traderName;

    private String tradingPairs; // JSON array: ["BTCUSDT", "ETHUSDT"]

    private String tradingFrequency; // 1m, 5m, 15m, 1h, 4h, 1d

    private Integer maxRetries;

    private String marginMode; // cross, isolated

    private Integer leverage;

    private Integer scanInterval; // AI扫描间隔(分钟)

    private BigDecimal totalPnl;

    private Integer tradeCount;

    private Integer runningStatus; // 0-停止 1-运行中

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableLogic
    private Integer deleted;
}
