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
@TableName("trades")
public class Trade {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private Long traderId;

    private String symbol;

    private String side; // LONG, SHORT

    private BigDecimal entryPrice;

    private BigDecimal exitPrice;

    private BigDecimal quantity;

    private BigDecimal pnl;

    private BigDecimal fee;

    private String status; // OPEN, CLOSED

    private LocalDateTime openTime;

    private LocalDateTime closeTime;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
