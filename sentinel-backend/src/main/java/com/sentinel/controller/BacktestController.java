package com.sentinel.controller;

import com.sentinel.dto.ApiResponse;
import com.sentinel.dto.UserDTO;
import com.sentinel.entity.BacktestTask;
import com.sentinel.service.AuthService;
import com.sentinel.service.BacktestService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/backtest")
@RequiredArgsConstructor
@Tag(name = "策略回测", description = "策略回测管理接口")
public class BacktestController {

    private final BacktestService backtestService;
    private final AuthService authService;

    @GetMapping
    @Operation(summary = "获取回测任务列表")
    public ApiResponse<List<BacktestTask>> getBacktestTasks(Authentication authentication) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        return ApiResponse.success(backtestService.getBacktestTasks(user.getId()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "获取回测任务详情")
    public ApiResponse<BacktestTask> getBacktestTask(Authentication authentication, @PathVariable Long id) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        return ApiResponse.success(backtestService.getBacktestTask(user.getId(), id));
    }

    @PostMapping("/run")
    @Operation(summary = "执行回测")
    public ApiResponse<BacktestTask> runBacktest(Authentication authentication, @RequestBody BacktestTask task) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        return ApiResponse.success(backtestService.createBacktestTask(user.getId(), task));
    }
}
