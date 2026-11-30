package com.task_management.service;

import com.task_management.dto.TaskResponse;
import com.task_management.entity.Task;
import com.task_management.entity.User;
import com.task_management.enums.Role;
import com.task_management.exception.ResourceNotFoundException;
import com.task_management.repository.TaskRepository;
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
public class TaskDetailsService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<TaskResponse> getTasksForCurrentUser() {

        User currentUser = getCurrentUser();

        // Admin can view every task
        if (currentUser.getRole() == Role.ADMIN) {

            return taskRepository.findAll()
                    .stream()
                    .map(this::toResponse)
                    .toList();
        }

     // Manager can view tasks assigned to employees in their department
        if (currentUser.getRole() == Role.MANAGER) {

            if (currentUser.getDepartment() == null) {
                return List.of();
            }

            return taskRepository.findTasksByDepartmentId(
                            currentUser.getDepartment().getId())
                    .stream()
                    .map(this::toResponse)
                    .toList();
        }
        
        // Employee can view only their assigned tasks
        if (currentUser.getRole() == Role.EMPLOYEE) {

            return taskRepository.findByAssignedTo_Id(
                            currentUser.getId())
                    .stream()
                    .map(this::toResponse)
                    .toList();
        }

        return List.of();
    }

    private User getCurrentUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String email = Emails.normalize(authentication.getName());

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));
    }

    private TaskResponse toResponse(Task task) {

        return new TaskResponse(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.getStatus(),
                task.getPriority(),
                task.getDeadline(),
                task.getProject().getId(),
                task.getProject().getProjectName(),
                task.getAssignedTo() != null
                        ? task.getAssignedTo().getId() : null,
                task.getAssignedTo() != null
                        ? task.getAssignedTo().getUsername() : null,
                task.getCreatedBy().getId(),
                task.getCreatedBy().getUsername(),
                task.getCreatedAt(),
                task.getUpdatedAt()
        );
    }
}