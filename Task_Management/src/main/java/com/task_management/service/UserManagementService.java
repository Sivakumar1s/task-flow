
package com.task_management.service;

import com.task_management.dto.UserResponse;
import com.task_management.entity.Department;
import com.task_management.entity.User;
import com.task_management.enums.Role;
import com.task_management.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserManagementService {

    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<UserResponse> getAllUsers() {

        return userRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<UserResponse> getUsersByRole(Role role) {

        return userRepository.findByRole(role)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private UserResponse toResponse(User user) {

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
