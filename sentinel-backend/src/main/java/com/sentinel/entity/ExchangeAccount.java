package com.sentinel.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("exchange_accounts")
public class ExchangeAccount {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private String exchangeName; // binance, okx, bybit, etc.

    private String accountName;

    private String apiKey;

    private String apiSecret;

    private String passphrase; // for OKX

    private Integer status; // 0-禁用 1-正常

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableLogic
    private Integer deleted;
}
