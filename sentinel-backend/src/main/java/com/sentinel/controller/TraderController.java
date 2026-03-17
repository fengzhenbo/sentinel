package com.sentinel.controller;

import com.sentinel.dto.ApiResponse;
import com.sentinel.dto.UserDTO;
import com.sentinel.entity.AiModel;
import com.sentinel.entity.AiTrader;
import com.sentinel.entity.ExchangeAccount;
import com.sentinel.service.AuthService;
import com.sentinel.service.TraderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/traders")
@RequiredArgsConstructor
@Tag(name = "AI交易员管理", description = "AI交易员、模型、交易所管理接口")
public class TraderController {

    private final TraderService traderService;
    private final AuthService authService;

    // AI模型管理
    @GetMapping("/ai-models")
    @Operation(summary = "获取AI模型列表")
    public ApiResponse<List<AiModel>> getAiModels(Authentication authentication) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        return ApiResponse.success(traderService.getAiModels(user.getId()));
    }

    @PostMapping("/ai-models")
    @Operation(summary = "创建AI模型")
    public ApiResponse<AiModel> createAiModel(Authentication authentication, @RequestBody AiModel model) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        return ApiResponse.success(traderService.createAiModel(user.getId(), model));
    }

    @DeleteMapping("/ai-models/{id}")
    @Operation(summary = "删除AI模型")
    public ApiResponse<Void> deleteAiModel(Authentication authentication, @PathVariable Long id) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        traderService.deleteAiModel(user.getId(), id);
        return ApiResponse.success(null);
    }

    @PutMapping("/ai-models/{id}")
    @Operation(summary = "更新AI模型")
    public ApiResponse<AiModel> updateAiModel(Authentication authentication, @PathVariable Long id, @RequestBody AiModel model) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        return ApiResponse.success(traderService.updateAiModel(user.getId(), id, model));
    }

    // 交易所账户管理
    @GetMapping("/exchanges")
    @Operation(summary = "获取交易所账户列表")
    public ApiResponse<List<ExchangeAccount>> getExchangeAccounts(Authentication authentication) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        return ApiResponse.success(traderService.getExchangeAccounts(user.getId()));
    }

    @PostMapping("/exchanges")
    @Operation(summary = "创建交易所账户")
    public ApiResponse<ExchangeAccount> createExchangeAccount(Authentication authentication, @RequestBody ExchangeAccount account) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        return ApiResponse.success(traderService.createExchangeAccount(user.getId(), account));
    }

    @DeleteMapping("/exchanges/{id}")
    @Operation(summary = "删除交易所账户")
    public ApiResponse<Void> deleteExchangeAccount(Authentication authentication, @PathVariable Long id) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        traderService.deleteExchangeAccount(user.getId(), id);
        return ApiResponse.success(null);
    }

    @PutMapping("/exchanges/{id}")
    @Operation(summary = "更新交易所账户")
    public ApiResponse<ExchangeAccount> updateExchangeAccount(Authentication authentication, @PathVariable Long id, @RequestBody ExchangeAccount account) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        return ApiResponse.success(traderService.updateExchangeAccount(user.getId(), id, account));
    }

    // AI交易员管理
    @GetMapping
    @Operation(summary = "获取交易员列表")
    public ApiResponse<List<AiTrader>> getTraders(Authentication authentication) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        return ApiResponse.success(traderService.getTraders(user.getId()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "获取交易员详情")
    public ApiResponse<AiTrader> getTrader(Authentication authentication, @PathVariable Long id) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        return ApiResponse.success(traderService.getTrader(user.getId(), id));
    }

    @PostMapping
    @Operation(summary = "创建交易员")
    public ApiResponse<AiTrader> createTrader(Authentication authentication, @RequestBody AiTrader trader) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        return ApiResponse.success(traderService.createTrader(user.getId(), trader));
    }

    @PutMapping("/{id}")
    @Operation(summary = "更新交易员")
    public ApiResponse<AiTrader> updateTrader(Authentication authentication, @PathVariable Long id, @RequestBody AiTrader trader) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        return ApiResponse.success(traderService.updateTrader(user.getId(), id, trader));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "删除交易员")
    public ApiResponse<Void> deleteTrader(Authentication authentication, @PathVariable Long id) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        traderService.deleteTrader(user.getId(), id);
        return ApiResponse.success(null);
    }

    @PostMapping("/{id}/start")
    @Operation(summary = "启动交易员")
    public ApiResponse<Void> startTrader(Authentication authentication, @PathVariable Long id) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        traderService.startTrader(user.getId(), id);
        return ApiResponse.success("交易员已启动", null);
    }

    @PostMapping("/{id}/stop")
    @Operation(summary = "停止交易员")
    public ApiResponse<Void> stopTrader(Authentication authentication, @PathVariable Long id) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        traderService.stopTrader(user.getId(), id);
        return ApiResponse.success("交易员已停止", null);
    }
}
