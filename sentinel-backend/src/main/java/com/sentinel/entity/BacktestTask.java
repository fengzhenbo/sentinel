package com.sentinel.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("backtest_tasks")
public class BacktestTask {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private Long strategyId;

    private Long aiModelId;

    private String symbol;

    private LocalDate startDate;

    private LocalDate endDate;

    private BigDecimal initialCapital;

    private BigDecimal feeRate;

    private BigDecimal slippage;

    private String status; // PENDING, RUNNING, COMPLETED, FAILED

    private Integer progress; // 0-100

    // 回测结果
    private BigDecimal finalEquity;

    private BigDecimal totalPnl;

    private BigDecimal totalPnlPercent;

    private BigDecimal maxDrawdown;

    private BigDecimal sharpeRatio;

    private BigDecimal winRate;

    private Integer totalTrades;

    private BigDecimal profitFactor;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
