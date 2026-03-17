package com.sentinel.controller;

import com.sentinel.dto.ApiResponse;
import com.sentinel.dto.DashboardOverviewDTO;
import com.sentinel.dto.UserDTO;
import com.sentinel.entity.AiDecision;
import com.sentinel.entity.Position;
import com.sentinel.entity.Trade;
import com.sentinel.service.AuthService;
import com.sentinel.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/dashboard")
@RequiredArgsConstructor
@Tag(name = "仪表盘", description = "仪表盘数据接口")
public class DashboardController {

    private final DashboardService dashboardService;
    private final AuthService authService;

    @GetMapping("/overview")
    @Operation(summary = "获取资产概览")
    public ApiResponse<DashboardOverviewDTO> getOverview(Authentication authentication) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        DashboardOverviewDTO overview = dashboardService.getOverview(user.getId());
        return ApiResponse.success(overview);
    }

    @GetMapping("/trades")
    @Operation(summary = "获取历史交易记录")
    public ApiResponse<List<Trade>> getTrades(
            Authentication authentication,
            @RequestParam(defaultValue = "50") int limit) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        List<Trade> trades = dashboardService.getRecentTrades(user.getId(), limit);
        return ApiResponse.success(trades);
    }

    @GetMapping("/positions")
    @Operation(summary = "获取当前持仓")
    public ApiResponse<List<Position>> getPositions(Authentication authentication) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        List<Position> positions = dashboardService.getActivePositions(user.getId());
        return ApiResponse.success(positions);
    }

    @GetMapping("/ai-decisions")
    @Operation(summary = "获取AI决策流")
    public ApiResponse<List<AiDecision>> getAiDecisions(
            Authentication authentication,
            @RequestParam(defaultValue = "20") int limit) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        List<AiDecision> decisions = dashboardService.getRecentDecisions(user.getId(), limit);
        return ApiResponse.success(decisions);
    }
}
