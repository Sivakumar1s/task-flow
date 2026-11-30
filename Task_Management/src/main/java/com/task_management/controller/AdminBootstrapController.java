package com.task_management.controller;

import com.task_management.dto.BootstrapAdminRequest;
import com.task_management.dto.UserResponse;
import com.task_management.service.AdminBootstrapService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AdminBootstrapController {

    private final AdminBootstrapService adminBootstrapService;

    @PostMapping("/bootstrap-admin")
    public ResponseEntity<UserResponse> createInitialAdmin(@Valid @RequestBody BootstrapAdminRequest request) {
        UserResponse response =adminBootstrapService.createInitialAdmin(request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }
}