package com.task_management.controller;

import com.task_management.dto.CreateEmployeeRequest;
import com.task_management.dto.CreateUserRequest;
import com.task_management.dto.UpdateUserRequest;
import com.task_management.dto.UserResponse;

import com.task_management.enums.Role;

import com.task_management.service.UserService;
import com.task_management.service.EmployeeService;
import com.task_management.service.UserManagementService;
import com.task_management.service.UserUpdateService;
import com.task_management.service.DeleteUserService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final EmployeeService employeeService;
    private final UserManagementService userManagementService;
    private final UserUpdateService userUpdateService;
    private final DeleteUserService deleteUserService;

    // CREATE MANAGER - ADMIN ONLY
    @PostMapping("/managers")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserResponse> createManager(
            @Valid @RequestBody CreateUserRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(userService.createManager(request));
    }

    // CREATE EMPLOYEE - ADMIN ONLY
    @PostMapping("/employees")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserResponse> createEmployee(
            @Valid @RequestBody CreateEmployeeRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(userService.createEmployee(request));
    }

    // GET ALL USERS - ADMIN ONLY
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UserResponse>> getAllUsers() {

        return ResponseEntity.ok(
                userManagementService.getAllUsers());
    }

    // GET USERS BY ROLE - ADMIN ONLY
    @GetMapping("/role/{role}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UserResponse>> getUsersByRole(
            @PathVariable Role role) {

        return ResponseEntity.ok(
                userManagementService.getUsersByRole(role));
    }

    // GET EMPLOYEES - ADMIN OR MANAGER
    @GetMapping("/employees")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<List<UserResponse>> getEmployees() {

        return ResponseEntity.ok(
                employeeService.getEmployees());
    }

    // UPDATE USER - ADMIN ONLY
    @PutMapping("/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserResponse> updateUser(
            @PathVariable Long userId,
            @Valid @RequestBody UpdateUserRequest request) {

        return ResponseEntity.ok(
                userUpdateService.updateUser(userId, request));
    }

    // DELETE USER - ADMIN ONLY
    @DeleteMapping("/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> deleteUser(
            @PathVariable Long userId) {

        deleteUserService.deleteUser(userId);

        return ResponseEntity.ok("User deleted successfully");
    }
}