package com.sentinel.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.sentinel.dto.DashboardOverviewDTO;
import com.sentinel.entity.*;
import com.sentinel.mapper.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final TradeMapper tradeMapper;
    private final PositionMapper positionMapper;
    private final AiDecisionMapper aiDecisionMapper;

    public DashboardOverviewDTO getOverview(Long userId) {
        // 获取用户所有交易
        List<Trade> trades = tradeMapper.selectList(
                new LambdaQueryWrapper<Trade>().eq(Trade::getUserId, userId)
        );

        // 获取活跃持仓
        List<Position> positions = positionMapper.selectList(
                new LambdaQueryWrapper<Position>()
                        .eq(Position::getUserId, userId)
                        .eq(Position::getStatus, "ACTIVE")
        );

        // 计算总盈亏
        BigDecimal totalPnl = trades.stream()
                .map(Trade::getPnl)
                .filter(pnl -> pnl != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // 计算今日盈亏
        LocalDateTime today = LocalDateTime.now().withHour(0).withMinute(0).withSecond(0);
        BigDecimal dailyPnl = trades.stream()
                .filter(t -> t.getCloseTime() != null && t.getCloseTime().isAfter(today))
                .map(Trade::getPnl)
                .filter(pnl -> pnl != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // 计算胜率
        long winTrades = trades.stream()
                .filter(t -> t.getPnl() != null && t.getPnl().compareTo(BigDecimal.ZERO) > 0)
                .count();
        BigDecimal winRate = trades.isEmpty() ? BigDecimal.ZERO :
                BigDecimal.valueOf(winTrades)
                        .divide(BigDecimal.valueOf(trades.size()), 4, RoundingMode.HALF_UP)
                        .multiply(BigDecimal.valueOf(100));

        // 计算保证金占用
        BigDecimal marginUsed = positions.stream()
                .map(Position::getMarginUsed)
                .filter(m -> m != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // 模拟数据用于演示
        BigDecimal startingCapital = new BigDecimal("10000");
        BigDecimal currentAssets = startingCapital.add(totalPnl);

        return DashboardOverviewDTO.builder()
                .totalAssets(currentAssets)
                .dailyPnl(dailyPnl)
                .dailyPnlPercent(startingCapital.compareTo(BigDecimal.ZERO) > 0 ?
                        dailyPnl.divide(startingCapital, 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100)) :
                        BigDecimal.ZERO)
                .availableBalance(currentAssets.subtract(marginUsed))
                .positionStatus(positions.isEmpty() ? "Inactive" : "Active")
                .marginUsageRate(currentAssets.compareTo(BigDecimal.ZERO) > 0 ?
                        marginUsed.divide(currentAssets, 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100)) :
                        BigDecimal.ZERO)
                .startingCapital(startingCapital)
                .currentAssets(currentAssets)
                .totalTrades(trades.size())
                .winRate(winRate)
                .profitFactor(calculateProfitFactor(trades))
                .totalPnl(totalPnl)
                .build();
    }

    private BigDecimal calculateProfitFactor(List<Trade> trades) {
        BigDecimal grossProfit = trades.stream()
                .map(Trade::getPnl)
                .filter(pnl -> pnl != null && pnl.compareTo(BigDecimal.ZERO) > 0)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal grossLoss = trades.stream()
                .map(Trade::getPnl)
                .filter(pnl -> pnl != null && pnl.compareTo(BigDecimal.ZERO) < 0)
                .map(BigDecimal::abs)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (grossLoss.compareTo(BigDecimal.ZERO) == 0) {
            return grossProfit.compareTo(BigDecimal.ZERO) > 0 ? new BigDecimal("999") : BigDecimal.ZERO;
        }

        return grossProfit.divide(grossLoss, 2, RoundingMode.HALF_UP);
    }

    public List<Trade> getRecentTrades(Long userId, int limit) {
        return tradeMapper.selectList(
                new LambdaQueryWrapper<Trade>()
                        .eq(Trade::getUserId, userId)
                        .orderByDesc(Trade::getCreatedAt)
                        .last("LIMIT " + limit)
        );
    }

    public List<Position> getActivePositions(Long userId) {
        return positionMapper.selectList(
                new LambdaQueryWrapper<Position>()
                        .eq(Position::getUserId, userId)
                        .eq(Position::getStatus, "ACTIVE")
        );
    }

    public List<AiDecision> getRecentDecisions(Long userId, int limit) {
        return aiDecisionMapper.selectList(
                new LambdaQueryWrapper<AiDecision>()
                        .eq(AiDecision::getUserId, userId)
                        .orderByDesc(AiDecision::getCreatedAt)
                        .last("LIMIT " + limit)
        );
    }
}
