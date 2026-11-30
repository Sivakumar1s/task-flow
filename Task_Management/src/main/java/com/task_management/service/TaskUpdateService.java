
package com.task_management.service;

import com.task_management.dto.TaskResponse;
import com.task_management.dto.UpdateTaskRequest;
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

@Service
@RequiredArgsConstructor
public class TaskUpdateService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    @Transactional
    public TaskResponse updateTask(
            Long taskId,
            UpdateTaskRequest request) {

        User currentUser = getCurrentUser();

        Task task = taskRepository.findById(taskId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Task not found"));

        boolean isAdmin = currentUser.getRole() == Role.ADMIN;
        boolean isManager = currentUser.getRole() == Role.MANAGER;

        if (!isAdmin && !isManager) {
            throw new UnauthorizedOperationException(
                    "You are not allowed to update tasks");
        }

        if (isManager && !belongsToManager(task, currentUser)) {
            throw new UnauthorizedOperationException(
                    "You can update only your department's tasks");
        }

        // Manager cannot change assignment or deadline after work starts
        if (isManager && task.getStatus() != TaskStatus.TODO) {

            if (request.getDeadline() != null
                    && !request.getDeadline().equals(task.getDeadline())) {

                throw new UnauthorizedOperationException(
                        "You cannot change the deadline after work has started");
            }

            if (request.getAssignedToId() != null
                    && (task.getAssignedTo() == null
                    || !request.getAssignedToId().equals(
                            task.getAssignedTo().getId()))) {

                throw new UnauthorizedOperationException(
                        "You cannot change the assignment after work has started");
            }
        }

        task.setTitle(request.getTitle().trim());
        task.setDescription(request.getDescription());
        task.setPriority(request.getPriority());

        if (isAdmin || task.getStatus() == TaskStatus.TODO) {

            task.setDeadline(request.getDeadline());

            if (request.getAssignedToId() != null) {

                User employee = userRepository.findById(
                        request.getAssignedToId()
                ).orElseThrow(() ->
                        new ResourceNotFoundException("Employee not found"));

                if (employee.getRole() != Role.EMPLOYEE) {
                    throw new UnauthorizedOperationException(
                            "Selected user is not an Employee");
                }

                // Manager can assign only within their department
                if (isManager) {
                    validateSameDepartment(currentUser, employee);
                }

                task.setAssignedTo(employee);
            }
        }

        Task savedTask = taskRepository.save(task);

        return toResponse(savedTask);
    }

    // Check whether task belongs to this Manager's department
    private boolean belongsToManager(Task task, User manager) {

        boolean createdByManager =
                task.getCreatedBy().getId().equals(manager.getId());

        boolean assignedToDepartmentEmployee =
                task.getAssignedTo() != null
                && task.getAssignedTo().getDepartment() != null
                && manager.getDepartment() != null
                && manager.getDepartment().getId().equals(
                        task.getAssignedTo().getDepartment().getId());

        return createdByManager || assignedToDepartmentEmployee;
    }

    // Validate Manager and Employee department
    private void validateSameDepartment(
            User manager,
            User employee) {

        if (manager.getDepartment() == null
                || employee.getDepartment() == null
                || !manager.getDepartment().getId().equals(
                        employee.getDepartment().getId())) {

            throw new UnauthorizedOperationException(
                    "You can assign tasks only to employees in your department");
        }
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
