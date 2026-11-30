
package com.task_management.service;

import com.task_management.dto.UpdateUserRequest;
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

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserUpdateService {

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;

    @Transactional
    public UserResponse updateUser(
            Long userId,
            UpdateUserRequest request) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        if (user.getRole() == Role.ADMIN) {
            throw new UnauthorizedOperationException(
                    "Admin account cannot be updated through this API");
        }

        String email = Emails.normalize(request.getEmail());

        userRepository.findByEmail(email).ifPresent(existingUser -> {
            if (!existingUser.getId().equals(userId)) {
                throw new IllegalArgumentException(
                        "Email already registered");
            }
        });

        Department department = departmentRepository
                .findById(request.getDepartmentId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Department not found"));

        // Manager department validation
        if (user.getRole() == Role.MANAGER) {

            boolean anotherManagerExists =
                    userRepository.existsByDepartment_IdAndRole(
                            department.getId(), Role.MANAGER);

            if (anotherManagerExists
                    && !department.getId().equals(
                            user.getDepartment() != null
                                    ? user.getDepartment().getId()
                                    : null)) {

                throw new UnauthorizedOperationException(
                        "This department already has a Manager");
            }

            // Do not leave employees without their department Manager
            if (user.getDepartment() != null
                    && !user.getDepartment().getId().equals(
                            department.getId())
                    && !userRepository.findByDepartment_IdAndRole(
                            user.getDepartment().getId(),
                            Role.EMPLOYEE).isEmpty()) {

                throw new UnauthorizedOperationException(
                        "Transfer employees before moving this Manager");
            }
        }

        // Employee department validation
        if (user.getRole() == Role.EMPLOYEE) {

            boolean managerExists =
                    userRepository.existsByDepartment_IdAndRole(
                            department.getId(), Role.MANAGER);

            if (!managerExists) {
                throw new UnauthorizedOperationException(
                        "Selected department does not have a Manager");
            }
        }

        user.setUsername(request.getUsername().trim());
        user.setEmail(email);
        user.setDepartment(department);

        User updatedUser = userRepository.save(user);

        Long departmentId = department.getId();
        String departmentName = department.getDepartmentName();

        return new UserResponse(
                updatedUser.getId(),
                updatedUser.getUsername(),
                updatedUser.getEmail(),
                updatedUser.getRole(),
                departmentId,
                departmentName
        );
    }
}
