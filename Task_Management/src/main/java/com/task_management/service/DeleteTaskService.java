
package com.task_management.service;

import com.task_management.entity.Task;
import com.task_management.entity.User;
import com.task_management.enums.Role;
import com.task_management.enums.TaskStatus;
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

import java.util.Objects;

@Service
@RequiredArgsConstructor
public class DeleteTaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    @Transactional
    public void deleteTask(Long taskId) {

        User currentUser = getCurrentUser();

        Task task = taskRepository.findById(taskId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Task not found"));

        if (currentUser.getRole() == Role.ADMIN) {
            taskRepository.delete(task);
            return;
        }

        if (currentUser.getRole() != Role.MANAGER) {
            throw new UnauthorizedOperationException(
                    "You are not allowed to delete tasks");
        }

        boolean createdByManager =
                task.getCreatedBy() != null
                && task.getCreatedBy().getId().equals(currentUser.getId());

        boolean assignedToSameDepartment =
                currentUser.getDepartment() != null
                && task.getAssignedTo() != null
                && task.getAssignedTo().getDepartment() != null
                && Objects.equals(
                        currentUser.getDepartment().getId(),
                        task.getAssignedTo().getDepartment().getId());

        boolean belongsToManager =
                createdByManager || assignedToSameDepartment;

        if (!belongsToManager) {
            throw new UnauthorizedOperationException(
                    "You can delete only your department's tasks");
        }

        if (task.getStatus() != TaskStatus.TODO) {
            throw new UnauthorizedOperationException(
                    "You cannot delete a task after work has started");
        }

        taskRepository.delete(task);
    }

    private User getCurrentUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String email = Emails.normalize(authentication.getName());

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));
    }
}
