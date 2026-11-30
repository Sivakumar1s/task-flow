
package com.task_management.service;

import com.task_management.dto.UserResponse;
import com.task_management.entity.Department;
import com.task_management.entity.User;
import com.task_management.enums.Role;
import com.task_management.exception.ResourceNotFoundException;
import com.task_management.exception.UnauthorizedOperationException;
import com.task_management.repository.UserRepository;
import com.task_management.security.Emails;

import lombok.RequiredArgsConstructor;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class EmployeeService {

    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<UserResponse> getEmployees() {

        User currentUser = getCurrentUser();

        List<User> employees;

        if (currentUser.getRole() == Role.ADMIN) {

            // Admin can view all employees
            employees = userRepository.findByRole(Role.EMPLOYEE);

        } else if (currentUser.getRole() == Role.MANAGER) {

            // Manager can view employees in their department
            Long departmentId = currentUser.getDepartment() != null
                    ? currentUser.getDepartment().getId()
                    : null;

            if (departmentId == null) {
                throw new UnauthorizedOperationException(
                        "You are not assigned to any department");
            }

            employees = userRepository.findByDepartment_IdAndRole(
                    departmentId, Role.EMPLOYEE);

        } else {

            throw new UnauthorizedOperationException(
                    "You are not allowed to view employee details");
        }

        return employees.stream()
                .map(this::toResponse)
                .toList();
    }

    private User getCurrentUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String email = Emails.normalize(authentication.getName());

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));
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
