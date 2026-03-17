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
@TableName("positions")
public class Position {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private Long traderId;

    private String symbol;

    private String side; // LONG, SHORT

    private BigDecimal entryPrice;

    private BigDecimal currentPrice;

    private BigDecimal quantity;

    private BigDecimal unrealizedPnl;

    private BigDecimal marginUsed;

    private Integer leverage;

    private String status; // ACTIVE, CLOSED

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
