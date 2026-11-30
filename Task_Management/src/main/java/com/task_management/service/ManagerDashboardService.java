package com.task_management.service;

import com.task_management.dto.ManagerDashboardResponse;
import com.task_management.entity.User;
import com.task_management.enums.ProjectStatus;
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

@Service
@RequiredArgsConstructor
public class ManagerDashboardService {

    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;

    @Transactional(readOnly = true)
    public ManagerDashboardResponse getDashboardSummary() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String email = Emails.normalize(authentication.getName());

        User manager = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        if (manager.getRole() != Role.MANAGER) {
            throw new UnauthorizedOperationException(
                    "Only managers can access this dashboard");
        }

        if (manager.getDepartment() == null) {
            throw new UnauthorizedOperationException(
                    "You are not assigned to any department");
        }

        Long departmentId = manager.getDepartment().getId();

        long totalEmployees =
                userRepository.countByDepartment_IdAndRole(
                        departmentId, Role.EMPLOYEE);

        long activeProjects =
                projectRepository.countByStatus(
                        ProjectStatus.IN_PROGRESS);

        long totalTasks =
                taskRepository.countByAssignedTo_Department_Id(
                        departmentId);

        long completedTasks =
                taskRepository.countByAssignedTo_Department_IdAndStatus(
                        departmentId, TaskStatus.COMPLETED);

        return new ManagerDashboardResponse(
                totalEmployees,
                activeProjects,
                totalTasks,
                completedTasks
        );
    }
}