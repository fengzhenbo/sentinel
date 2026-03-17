package com.sentinel.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.sentinel.entity.AiModel;
import com.sentinel.entity.AiTrader;
import com.sentinel.entity.ExchangeAccount;
import com.sentinel.mapper.AiModelMapper;
import com.sentinel.mapper.AiTraderMapper;
import com.sentinel.mapper.ExchangeAccountMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TraderService {

    private final AiTraderMapper aiTraderMapper;
    private final AiModelMapper aiModelMapper;
    private final ExchangeAccountMapper exchangeAccountMapper;

    // AI模型相关
    public List<AiModel> getAiModels(Long userId) {
        return aiModelMapper.selectList(
                new LambdaQueryWrapper<AiModel>()
                        .eq(AiModel::getUserId, userId)
                        .eq(AiModel::getDeleted, 0)
        );
    }

    @Transactional
    public AiModel createAiModel(Long userId, AiModel model) {
        model.setUserId(userId);
        model.setStatus(1);
        model.setDeleted(0);
        aiModelMapper.insert(model);
        return model;
    }

    public void deleteAiModel(Long userId, Long modelId) {
        AiModel model = aiModelMapper.selectById(modelId);
        if (model != null && model.getUserId().equals(userId)) {
            model.setDeleted(1);
            aiModelMapper.updateById(model);
        }
    }

    @Transactional
    public AiModel updateAiModel(Long userId, Long modelId, AiModel model) {
        AiModel existing = aiModelMapper.selectById(modelId);
        if (existing != null && existing.getUserId().equals(userId)) {
            existing.setModelProvider(model.getModelProvider());
            existing.setModelName(model.getModelName());
            // 只有当 apiKey 不为空时才更新
            if (model.getApiKey() != null && !model.getApiKey().isEmpty()) {
                existing.setApiKey(model.getApiKey());
            }
            if (model.getBaseUrl() != null) {
                existing.setBaseUrl(model.getBaseUrl());
            }
            aiModelMapper.updateById(existing);
            return existing;
        }
        throw new RuntimeException("AI模型不存在");
    }

    // 交易所账户相关
    public List<ExchangeAccount> getExchangeAccounts(Long userId) {
        return exchangeAccountMapper.selectList(
                new LambdaQueryWrapper<ExchangeAccount>()
                        .eq(ExchangeAccount::getUserId, userId)
                        .eq(ExchangeAccount::getDeleted, 0)
        );
    }

    @Transactional
    public ExchangeAccount createExchangeAccount(Long userId, ExchangeAccount account) {
        account.setUserId(userId);
        account.setStatus(1);
        account.setDeleted(0);
        exchangeAccountMapper.insert(account);
        return account;
    }

    public void deleteExchangeAccount(Long userId, Long accountId) {
        ExchangeAccount account = exchangeAccountMapper.selectById(accountId);
        if (account != null && account.getUserId().equals(userId)) {
            account.setDeleted(1);
            exchangeAccountMapper.updateById(account);
        }
    }

    @Transactional
    public ExchangeAccount updateExchangeAccount(Long userId, Long accountId, ExchangeAccount account) {
        ExchangeAccount existing = exchangeAccountMapper.selectById(accountId);
        if (existing != null && existing.getUserId().equals(userId)) {
            existing.setExchangeName(account.getExchangeName());
            existing.setAccountName(account.getAccountName());
            // 只有当 apiKey 不为空时才更新
            if (account.getApiKey() != null && !account.getApiKey().isEmpty()) {
                existing.setApiKey(account.getApiKey());
            }
            if (account.getApiSecret() != null && !account.getApiSecret().isEmpty()) {
                existing.setApiSecret(account.getApiSecret());
            }
            if (account.getPassphrase() != null) {
                existing.setPassphrase(account.getPassphrase());
            }
            exchangeAccountMapper.updateById(existing);
            return existing;
        }
        throw new RuntimeException("交易所账户不存在");
    }

    // AI交易员相关
    public List<AiTrader> getTraders(Long userId) {
        return aiTraderMapper.selectList(
                new LambdaQueryWrapper<AiTrader>()
                        .eq(AiTrader::getUserId, userId)
                        .eq(AiTrader::getDeleted, 0)
        );
    }

    public AiTrader getTrader(Long userId, Long traderId) {
        AiTrader trader = aiTraderMapper.selectById(traderId);
        if (trader != null && trader.getUserId().equals(userId)) {
            return trader;
        }
        return null;
    }

    @Transactional
    public AiTrader createTrader(Long userId, AiTrader trader) {
        trader.setUserId(userId);
        trader.setRunningStatus(0);
        trader.setTotalPnl(BigDecimal.ZERO);
        trader.setTradeCount(0);
        trader.setDeleted(0);
        aiTraderMapper.insert(trader);
        return trader;
    }

    @Transactional
    public AiTrader updateTrader(Long userId, Long traderId, AiTrader trader) {
        AiTrader existing = aiTraderMapper.selectById(traderId);
        if (existing != null && existing.getUserId().equals(userId)) {
            trader.setId(traderId);
            trader.setUserId(userId);
            aiTraderMapper.updateById(trader);
            return aiTraderMapper.selectById(traderId);
        }
        throw new RuntimeException("交易员不存在");
    }

    public void deleteTrader(Long userId, Long traderId) {
        AiTrader trader = aiTraderMapper.selectById(traderId);
        if (trader != null && trader.getUserId().equals(userId)) {
            trader.setDeleted(1);
            aiTraderMapper.updateById(trader);
        }
    }

    @Transactional
    public void startTrader(Long userId, Long traderId) {
        AiTrader trader = aiTraderMapper.selectById(traderId);
        if (trader != null && trader.getUserId().equals(userId)) {
            trader.setRunningStatus(1);
            aiTraderMapper.updateById(trader);
        }
    }

    @Transactional
    public void stopTrader(Long userId, Long traderId) {
        AiTrader trader = aiTraderMapper.selectById(traderId);
        if (trader != null && trader.getUserId().equals(userId)) {
            trader.setRunningStatus(0);
            aiTraderMapper.updateById(trader);
        }
    }
}
