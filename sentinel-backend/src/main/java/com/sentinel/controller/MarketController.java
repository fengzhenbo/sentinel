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
@RequestMapping("/market")
@RequiredArgsConstructor
@Tag(name = "策略市场", description = "策略市场接口")
public class MarketController {

    private final StrategyService strategyService;
    private final AuthService authService;

    @GetMapping("/strategies")
    @Operation(summary = "获取公开策略列表")
    public ApiResponse<List<Strategy>> getPublicStrategies(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String sortBy) {
        return ApiResponse.success(strategyService.getPublicStrategies(keyword, sortBy));
    }

    @PostMapping("/strategies/{id}/subscribe")
    @Operation(summary = "订阅策略")
    public ApiResponse<Void> subscribeStrategy(Authentication authentication, @PathVariable Long id) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        strategyService.subscribeStrategy(user.getId(), id);
        return ApiResponse.success("订阅成功", null);
    }
}
