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
@TableName("strategies")
public class Strategy {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private String strategyName;

    private String description;

    // 数据源配置 JSON
    private String dataSources;

    // 技术指标配置 JSON
    private String indicators;

    // 风险参数配置 JSON
    private String riskParams;

    // System Prompt
    private String systemPrompt;

    // 角色定义
    private String roleDefinition;

    // 交易纲领
    private String tradingPrinciples;

    // 开仓依据
    private String entryConditions;

    // 决策流程
    private String decisionProcess;

    // 止盈比例
    private BigDecimal takeProfitRatio;

    // 止损比例
    private BigDecimal stopLossRatio;

    // 最大持仓价值
    private BigDecimal maxPositionValue;

    // 是否公开
    private Boolean isPublic;

    // 订阅数
    private Integer subscribeCount;

    private Integer status; // 0-草稿 1-已发布

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableLogic
    private Integer deleted;
}
