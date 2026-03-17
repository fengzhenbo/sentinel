package com.sentinel.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardOverviewDTO {
    private BigDecimal totalAssets;
    private BigDecimal dailyPnl;
    private BigDecimal dailyPnlPercent;
    private BigDecimal availableBalance;
    private String positionStatus;
    private BigDecimal marginUsageRate;
    private BigDecimal startingCapital;
    private BigDecimal currentAssets;
    private Integer totalTrades;
    private BigDecimal winRate;
    private BigDecimal profitFactor;
    private BigDecimal totalPnl;
}
