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
@TableName("ai_decisions")
public class AiDecision {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private Long traderId;

    private String symbol;

    private String action; // BUY, SELL, HOLD

    private String reasoning; // AI思考过程

    private String status; // SUCCESS, FAILED, PENDING

    private String errorMessage;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
