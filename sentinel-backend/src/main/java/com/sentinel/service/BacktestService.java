package com.sentinel.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.sentinel.entity.BacktestTask;
import com.sentinel.mapper.BacktestTaskMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Random;

@Service
@RequiredArgsConstructor
public class BacktestService {

    private final BacktestTaskMapper backtestTaskMapper;

    public List<BacktestTask> getBacktestTasks(Long userId) {
        return backtestTaskMapper.selectList(
                new LambdaQueryWrapper<BacktestTask>()
                        .eq(BacktestTask::getUserId, userId)
                        .orderByDesc(BacktestTask::getCreatedAt)
        );
    }

    public BacktestTask getBacktestTask(Long userId, Long taskId) {
        BacktestTask task = backtestTaskMapper.selectById(taskId);
        if (task != null && task.getUserId().equals(userId)) {
            return task;
        }
        return null;
    }

    @Transactional
    public BacktestTask createBacktestTask(Long userId, BacktestTask task) {
        task.setUserId(userId);
        task.setStatus("PENDING");
        task.setProgress(0);
        backtestTaskMapper.insert(task);

        // 模拟异步执行回测（实际中应该用异步任务）
        simulateBacktest(task);

        return task;
    }

    // 模拟回测结果
    private void simulateBacktest(BacktestTask task) {
        Random random = new Random();
        
        task.setStatus("COMPLETED");
        task.setProgress(100);
        
        BigDecimal initialCapital = task.getInitialCapital();
        BigDecimal pnlPercent = BigDecimal.valueOf(-10 + random.nextDouble() * 40); // -10% to +30%
        BigDecimal totalPnl = initialCapital.multiply(pnlPercent).divide(BigDecimal.valueOf(100));
        
        task.setFinalEquity(initialCapital.add(totalPnl));
        task.setTotalPnl(totalPnl);
        task.setTotalPnlPercent(pnlPercent);
        task.setMaxDrawdown(BigDecimal.valueOf(5 + random.nextDouble() * 15));
        task.setSharpeRatio(BigDecimal.valueOf(-0.5 + random.nextDouble() * 3));
        task.setWinRate(BigDecimal.valueOf(40 + random.nextDouble() * 30));
        task.setTotalTrades(50 + random.nextInt(200));
        task.setProfitFactor(BigDecimal.valueOf(0.8 + random.nextDouble() * 1.5));
        
        backtestTaskMapper.updateById(task);
    }
}
