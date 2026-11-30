
package com.task_management.controller;

import com.task_management.dto.LoginRequest;
import com.task_management.dto.LoginResponse;
import com.task_management.dto.ForgotPasswordRequest;
import com.task_management.dto.ResetPasswordRequest;

import com.task_management.service.AuthService;
import com.task_management.service.ForgotPasswordService;
import com.task_management.service.ResetPasswordService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final ForgotPasswordService forgotPasswordService;
    private final ResetPasswordService resetPasswordService;

    // Login API
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @Valid @RequestBody LoginRequest request) {

        LoginResponse response = authService.login(request);

        return ResponseEntity.ok(response);
    }

    // Forgot Password API
    @PostMapping("/forgot-password")
    public ResponseEntity<String> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {

        String response = forgotPasswordService.forgotPassword(
                request.getEmail()
        );

        return ResponseEntity.ok(response);
    }

    // Reset Password API
    @PostMapping("/reset-password")
    public ResponseEntity<String> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request) {

        String response = resetPasswordService.resetPassword(request);

        return ResponseEntity.ok(response);
    }
}
