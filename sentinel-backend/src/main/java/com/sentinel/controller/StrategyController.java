package com.sentinel.controller;

import com.sentinel.dto.ApiResponse;
import com.sentinel.dto.UserDTO;
import com.sentinel.entity.Strategy;
import com.sentinel.service.AuthService;
import com.sentinel.service.StrategyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/strategies")
@RequiredArgsConstructor
@Tag(name = "策略工作室", description = "策略管理接口")
public class StrategyController {

    private final StrategyService strategyService;
    private final AuthService authService;

    @GetMapping
    @Operation(summary = "获取策略列表")
    public ApiResponse<List<Strategy>> getStrategies(Authentication authentication) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        return ApiResponse.success(strategyService.getStrategies(user.getId()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "获取策略详情")
    public ApiResponse<Strategy> getStrategy(Authentication authentication, @PathVariable Long id) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        return ApiResponse.success(strategyService.getStrategy(user.getId(), id));
    }

    @PostMapping
    @Operation(summary = "创建策略")
    public ApiResponse<Strategy> createStrategy(Authentication authentication, @RequestBody Strategy strategy) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        return ApiResponse.success(strategyService.createStrategy(user.getId(), strategy));
    }

    @PutMapping("/{id}")
    @Operation(summary = "更新策略")
    public ApiResponse<Strategy> updateStrategy(Authentication authentication, @PathVariable Long id, @RequestBody Strategy strategy) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        return ApiResponse.success(strategyService.updateStrategy(user.getId(), id, strategy));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "删除策略")
    public ApiResponse<Void> deleteStrategy(Authentication authentication, @PathVariable Long id) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        strategyService.deleteStrategy(user.getId(), id);
        return ApiResponse.success(null);
    }

    @PostMapping("/{id}/publish")
    @Operation(summary = "发布策略")
    public ApiResponse<Void> publishStrategy(Authentication authentication, @PathVariable Long id) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        strategyService.publishStrategy(user.getId(), id);
        return ApiResponse.success("策略已发布", null);
    }
}
