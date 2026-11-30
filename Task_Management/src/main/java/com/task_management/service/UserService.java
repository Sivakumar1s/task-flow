
package com.task_management.service;

import com.task_management.dto.CreateEmployeeRequest;
import com.task_management.dto.CreateUserRequest;
import com.task_management.dto.UserResponse;
import com.task_management.entity.Department;
import com.task_management.entity.User;
import com.task_management.enums.Role;
import com.task_management.exception.ResourceNotFoundException;
import com.task_management.exception.UnauthorizedOperationException;
import com.task_management.repository.DepartmentRepository;
import com.task_management.repository.UserRepository;
import com.task_management.security.Emails;

import lombok.RequiredArgsConstructor;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final PasswordEncoder passwordEncoder;

    // Admin creates Manager
    @Transactional
    public UserResponse createManager(CreateUserRequest request) {

        Department department = departmentRepository
                .findById(request.getDepartmentId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Department not found"));

        // Check whether this department already has a Manager
        if (userRepository.existsByDepartment_IdAndRole(
                department.getId(), Role.MANAGER)) {

            throw new UnauthorizedOperationException(
                    "This department already has a Manager");
        }

        return createUser(request, Role.MANAGER, department);
    }

    // Admin creates Employee
    @Transactional
    public UserResponse createEmployee(CreateEmployeeRequest request) {

        Department department = departmentRepository
                .findById(request.getDepartmentId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Department not found"));

        // Employee can be added only if the department has a Manager
        if (!userRepository.existsByDepartment_IdAndRole(
                department.getId(), Role.MANAGER)) {

            throw new UnauthorizedOperationException(
                    "This department does not have a Manager");
        }

        return createUser(request, Role.EMPLOYEE, department);
    }

    // Common user creation logic
    private UserResponse createUser(
            CreateUserRequest request,
            Role role,
            Department department) {

        String email = Emails.normalize(request.getEmail());

        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException(
                    "Email already registered");
        }

        User user = new User();

        user.setUsername(request.getUsername().trim());
        user.setEmail(email);
        user.setPassword(
                passwordEncoder.encode(request.getPassword()));
        user.setRole(role);
        user.setDepartment(department);

        User savedUser = userRepository.save(user);

        return toResponse(savedUser);
    }

    // Convert Entity to DTO
    public UserResponse toResponse(User user) {

        Department department = user.getDepartment();

        Long departmentId = department != null
                ? department.getId()
                : null;

        String departmentName = department != null
                ? department.getDepartmentName()
                : null;

        return new UserResponse(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getRole(),
                departmentId,
                departmentName
        );
    }
}
