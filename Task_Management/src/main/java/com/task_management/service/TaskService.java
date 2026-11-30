
package com.task_management.service;

import com.task_management.dto.AssignTaskRequest;
import com.task_management.dto.CreateTaskRequest;
import com.task_management.dto.TaskResponse;

import com.task_management.entity.Project;
import com.task_management.entity.Task;
import com.task_management.entity.User;

import com.task_management.enums.Role;
import com.task_management.enums.TaskStatus;

import com.task_management.exception.ResourceNotFoundException;
import com.task_management.exception.UnauthorizedOperationException;

import com.task_management.repository.ProjectRepository;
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
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;

    // Admin and Manager can create tasks
    @Transactional
    public TaskResponse createTask(CreateTaskRequest request) {

        User currentUser = getCurrentUser();

        if (currentUser.getRole() != Role.ADMIN
                && currentUser.getRole() != Role.MANAGER) {

            throw new UnauthorizedOperationException(
                    "You are not allowed to create tasks");
        }

        if (currentUser.getRole() == Role.MANAGER
                && currentUser.getDepartment() == null) {

            throw new UnauthorizedOperationException(
                    "You are not assigned to any department");
        }

        Project project = projectRepository.findById(
                request.getProjectId()
        ).orElseThrow(() ->
                new ResourceNotFoundException("Project not found"));

        Task task = new Task();

        task.setTitle(request.getTitle().trim());
        task.setDescription(request.getDescription());
        task.setPriority(request.getPriority());
        task.setDeadline(request.getDeadline());
        task.setProject(project);
        task.setCreatedBy(currentUser);

        // Optional initial assignment
        if (request.getAssignedToId() != null) {

            User employee = findEmployee(request.getAssignedToId());

            // Manager can assign only to employees in their department
            if (currentUser.getRole() == Role.MANAGER) {
                validateSameDepartment(currentUser, employee);
            }

            task.setAssignedTo(employee);
        }

        Task savedTask = taskRepository.save(task);

        return toResponse(savedTask);
    }

    // Admin or Manager assigns an existing task
    @Transactional
    public TaskResponse assignTask(
            Long taskId,
            AssignTaskRequest request) {

        User currentUser = getCurrentUser();

        Task task = taskRepository.findById(taskId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Task not found"));

        User employee = findEmployee(request.getEmployeeId());

        if (currentUser.getRole() == Role.MANAGER) {

            // Manager can assign only to employees in their department
            validateSameDepartment(currentUser, employee);

            // Manager can modify assignment only before work starts
            if (task.getStatus() != TaskStatus.TODO) {

                throw new UnauthorizedOperationException(
                        "Manager cannot change assignment after work has started");
            }

            // Manager can assign only tasks created by them
            if (!task.getCreatedBy().getId()
                    .equals(currentUser.getId())) {

                throw new UnauthorizedOperationException(
                        "You can assign only tasks created by you");
            }

        } else if (currentUser.getRole() != Role.ADMIN) {

            throw new UnauthorizedOperationException(
                    "You are not allowed to assign tasks");
        }

        task.setAssignedTo(employee);

        Task savedTask = taskRepository.save(task);

        return toResponse(savedTask);
    }

    // Validate Manager and Employee department
    private void validateSameDepartment(
            User manager,
            User employee) {

        if (manager.getDepartment() == null) {
            throw new UnauthorizedOperationException(
                    "You are not assigned to any department");
        }

        if (employee.getDepartment() == null
                || !Objects.equals(
                        manager.getDepartment().getId(),
                        employee.getDepartment().getId())) {

            throw new UnauthorizedOperationException(
                    "You can assign tasks only to employees in your department");
        }
    }

    // Find Employee by database ID
    private User findEmployee(Long employeeId) {

        User employee = userRepository.findById(employeeId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Employee not found"));

        if (employee.getRole() != Role.EMPLOYEE) {
            throw new UnauthorizedOperationException(
                    "Selected user is not an Employee");
        }

        return employee;
    }

    // Get logged-in user
    private User getCurrentUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String email = Emails.normalize(authentication.getName());

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));
    }

    // Convert Entity to DTO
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
