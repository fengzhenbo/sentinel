package com.sentinel.service;

import com.sentinel.dto.*;
import com.sentinel.entity.User;
import com.sentinel.mapper.UserMapper;
import com.sentinel.security.JwtTokenProvider;
import dev.samstevens.totp.code.*;
import dev.samstevens.totp.secret.DefaultSecretGenerator;
import dev.samstevens.totp.secret.SecretGenerator;
import dev.samstevens.totp.time.SystemTimeProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final AuthenticationManager authenticationManager;

    @Transactional
    public UserDTO register(RegisterRequest request) {
        // 检查邮箱是否已存在
        if (userMapper.findByEmail(request.getEmail()) != null) {
            throw new RuntimeException("该邮箱已被注册");
        }

        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .nickname(request.getNickname())
                .twoFactorEnabled(false)
                .status(1)
                .deleted(0)
                .build();

        userMapper.insert(user);

        return toUserDTO(user);
    }

    public LoginResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = userMapper.findByEmail(request.getEmail());
        if (user == null) {
            throw new RuntimeException("用户不存在");
        }

        // 如果启用了2FA，返回需要验证的标志
        if (Boolean.TRUE.equals(user.getTwoFactorEnabled())) {
            return LoginResponse.builder()
                    .require2FA(true)
                    .user(toUserDTO(user))
                    .build();
        }

        String token = jwtTokenProvider.generateToken(user.getEmail(), user.getId());
        return LoginResponse.builder()
                .token(token)
                .require2FA(false)
                .user(toUserDTO(user))
                .build();
    }

    public LoginResponse verify2FA(String email, String code) {
        User user = userMapper.findByEmail(email);
        if (user == null) {
            throw new RuntimeException("用户不存在");
        }

        if (!verifyTOTPCode(user.getTwoFactorSecret(), code)) {
            throw new RuntimeException("验证码错误");
        }

        String token = jwtTokenProvider.generateToken(user.getEmail(), user.getId());
        return LoginResponse.builder()
                .token(token)
                .require2FA(false)
                .user(toUserDTO(user))
                .build();
    }

    public String setup2FA(Long userId) {
        User user = userMapper.selectById(userId);
        if (user == null) {
            throw new RuntimeException("用户不存在");
        }

        SecretGenerator secretGenerator = new DefaultSecretGenerator();
        String secret = secretGenerator.generate();

        user.setTwoFactorSecret(secret);
        userMapper.updateById(user);

        return secret;
    }

    @Transactional
    public void enable2FA(Long userId, String code) {
        User user = userMapper.selectById(userId);
        if (user == null) {
            throw new RuntimeException("用户不存在");
        }

        if (!verifyTOTPCode(user.getTwoFactorSecret(), code)) {
            throw new RuntimeException("验证码错误");
        }

        user.setTwoFactorEnabled(true);
        userMapper.updateById(user);
    }

    public UserDTO getCurrentUser(String email) {
        User user = userMapper.findByEmail(email);
        return toUserDTO(user);
    }

    private boolean verifyTOTPCode(String secret, String code) {
        CodeVerifier verifier = new DefaultCodeVerifier(
                new DefaultCodeGenerator(), 
                new SystemTimeProvider()
        );
        return verifier.isValidCode(secret, code);
    }

    private UserDTO toUserDTO(User user) {
        return UserDTO.builder()
                .id(user.getId())
                .email(user.getEmail())
                .nickname(user.getNickname())
                .avatar(user.getAvatar())
                .twoFactorEnabled(user.getTwoFactorEnabled())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
