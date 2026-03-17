package com.sentinel.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.sentinel.entity.Strategy;
import com.sentinel.mapper.StrategyMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class StrategyService {

    private final StrategyMapper strategyMapper;

    public List<Strategy> getStrategies(Long userId) {
        return strategyMapper.selectList(
                new LambdaQueryWrapper<Strategy>()
                        .eq(Strategy::getUserId, userId)
                        .eq(Strategy::getDeleted, 0)
                        .orderByDesc(Strategy::getUpdatedAt)
        );
    }

    public Strategy getStrategy(Long userId, Long strategyId) {
        Strategy strategy = strategyMapper.selectById(strategyId);
        if (strategy != null && strategy.getUserId().equals(userId)) {
            return strategy;
        }
        return null;
    }

    @Transactional
    public Strategy createStrategy(Long userId, Strategy strategy) {
        strategy.setUserId(userId);
        strategy.setStatus(0);
        strategy.setIsPublic(false);
        strategy.setSubscribeCount(0);
        strategy.setDeleted(0);
        strategyMapper.insert(strategy);
        return strategy;
    }

    @Transactional
    public Strategy updateStrategy(Long userId, Long strategyId, Strategy strategy) {
        Strategy existing = strategyMapper.selectById(strategyId);
        if (existing != null && existing.getUserId().equals(userId)) {
            strategy.setId(strategyId);
            strategy.setUserId(userId);
            strategyMapper.updateById(strategy);
            return strategyMapper.selectById(strategyId);
        }
        throw new RuntimeException("策略不存在");
    }

    public void deleteStrategy(Long userId, Long strategyId) {
        Strategy strategy = strategyMapper.selectById(strategyId);
        if (strategy != null && strategy.getUserId().equals(userId)) {
            strategy.setDeleted(1);
            strategyMapper.updateById(strategy);
        }
    }

    @Transactional
    public void publishStrategy(Long userId, Long strategyId) {
        Strategy strategy = strategyMapper.selectById(strategyId);
        if (strategy != null && strategy.getUserId().equals(userId)) {
            strategy.setStatus(1);
            strategy.setIsPublic(true);
            strategyMapper.updateById(strategy);
        }
    }

    // 策略市场
    public List<Strategy> getPublicStrategies(String keyword, String sortBy) {
        LambdaQueryWrapper<Strategy> wrapper = new LambdaQueryWrapper<Strategy>()
                .eq(Strategy::getIsPublic, true)
                .eq(Strategy::getStatus, 1)
                .eq(Strategy::getDeleted, 0);

        if (keyword != null && !keyword.isEmpty()) {
            wrapper.and(w -> w.like(Strategy::getStrategyName, keyword)
                    .or()
                    .like(Strategy::getDescription, keyword));
        }

        // 排序方式：hot=热门(按订阅数), new=最新(按创建时间), 默认按订阅数
        if ("new".equals(sortBy)) {
            wrapper.orderByDesc(Strategy::getCreatedAt);
        } else {
            wrapper.orderByDesc(Strategy::getSubscribeCount);
        }

        return strategyMapper.selectList(wrapper);
    }

    @Transactional
    public void subscribeStrategy(Long userId, Long strategyId) {
        Strategy strategy = strategyMapper.selectById(strategyId);
        if (strategy != null && strategy.getIsPublic()) {
            strategy.setSubscribeCount(strategy.getSubscribeCount() + 1);
            strategyMapper.updateById(strategy);
        }
    }
}
