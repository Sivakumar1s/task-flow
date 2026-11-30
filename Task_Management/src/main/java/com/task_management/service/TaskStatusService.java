package com.task_management.service;

import com.task_management.dto.UpdateTaskStatusRequest;
import com.task_management.dto.TaskResponse;
import com.task_management.entity.Task;
import com.task_management.entity.User;
import com.task_management.enums.Role;
import com.task_management.exception.ResourceNotFoundException;
import com.task_management.exception.UnauthorizedOperationException;
import com.task_management.repository.TaskRepository;
import com.task_management.repository.UserRepository;
import com.task_management.security.Emails;

import lombok.RequiredArgsConstructor;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class TaskStatusService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    // Employee updates the status of their assigned task
    @Transactional
    public TaskResponse updateTaskStatus(
            Long taskId,
            UpdateTaskStatusRequest request) {

        User employee = getCurrentUser();

        if (employee.getRole() != Role.EMPLOYEE) {
            throw new UnauthorizedOperationException(
                    "Only Employees can update task status");
        }

        Task task = taskRepository.findById(taskId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Task not found"));

        if (task.getAssignedTo() == null
                || !task.getAssignedTo().getId()
                        .equals(employee.getId())) {

            throw new UnauthorizedOperationException(
                    "You can update only your assigned tasks");
        }

        task.setStatus(request.getStatus());

        Task savedTask = taskRepository.save(task);

        return toResponse(savedTask);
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