package com.sentinel.controller;

import com.sentinel.dto.*;
import com.sentinel.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@Tag(name = "认证管理", description = "用户认证相关接口")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    @Operation(summary = "用户注册")
    public ApiResponse<UserDTO> register(@Valid @RequestBody RegisterRequest request) {
        UserDTO user = authService.register(request);
        return ApiResponse.success("注册成功", user);
    }

    @PostMapping("/login")
    @Operation(summary = "用户登录")
    public ApiResponse<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        LoginResponse response = authService.login(request);
        return ApiResponse.success("登录成功", response);
    }

    @PostMapping("/verify-2fa")
    @Operation(summary = "二次验证")
    public ApiResponse<LoginResponse> verify2FA(@RequestParam String email, @RequestParam String code) {
        LoginResponse response = authService.verify2FA(email, code);
        return ApiResponse.success("验证成功", response);
    }

    @GetMapping("/me")
    @Operation(summary = "获取当前用户信息")
    public ApiResponse<UserDTO> getCurrentUser(Authentication authentication) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        return ApiResponse.success(user);
    }

    @PostMapping("/setup-2fa")
    @Operation(summary = "设置二次验证")
    public ApiResponse<String> setup2FA(Authentication authentication) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        String secret = authService.setup2FA(user.getId());
        return ApiResponse.success("请使用此密钥配置您的身份验证器应用", secret);
    }

    @PostMapping("/enable-2fa")
    @Operation(summary = "启用二次验证")
    public ApiResponse<Void> enable2FA(Authentication authentication, @RequestParam String code) {
        UserDTO user = authService.getCurrentUser(authentication.getName());
        authService.enable2FA(user.getId(), code);
        return ApiResponse.success("二次验证已启用", null);
    }
}
