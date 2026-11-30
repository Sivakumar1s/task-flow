
package com.task_management.service;

import com.task_management.dto.ProgressReportRequest;
import com.task_management.dto.ProgressReportResponse;
import com.task_management.entity.ProgressReport;
import com.task_management.entity.Task;
import com.task_management.entity.User;
import com.task_management.enums.Role;
import com.task_management.exception.ResourceNotFoundException;
import com.task_management.exception.UnauthorizedOperationException;
import com.task_management.repository.ProgressReportRepository;
import com.task_management.repository.TaskRepository;
import com.task_management.repository.UserRepository;
import com.task_management.security.Emails;

import lombok.RequiredArgsConstructor;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class ProgressReportService {

    private final ProgressReportRepository reportRepository;
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    // Employee submits a progress report
    @Transactional
    public ProgressReportResponse submitReport(
            Long taskId,
            ProgressReportRequest request) {

        User employee = getCurrentUser();

        if (employee.getRole() != Role.EMPLOYEE) {
            throw new UnauthorizedOperationException(
                    "Only Employees can submit progress reports");
        }

        Task task = taskRepository.findById(taskId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Task not found"));

        if (task.getAssignedTo() == null
                || !task.getAssignedTo().getId().equals(employee.getId())) {

            throw new UnauthorizedOperationException(
                    "You can submit reports only for your assigned tasks");
        }

        ProgressReport report = new ProgressReport();

        report.setDescription(request.getDescription().trim());
        report.setProgressPercentage(request.getProgressPercentage());
        report.setTask(task);
        report.setEmployee(employee);

        ProgressReport savedReport = reportRepository.save(report);

        return toResponse(savedReport);
    }

    // Admin can view all reports
    @Transactional(readOnly = true)
    public List<ProgressReportResponse> getAllReports() {

        User currentUser = getCurrentUser();

        if (currentUser.getRole() != Role.ADMIN) {
            throw new UnauthorizedOperationException(
                    "Only Admin can view all progress reports");
        }

        return reportRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Admin or Manager views reports for a task
    @Transactional(readOnly = true)
    public List<ProgressReportResponse> getReportsByTask(Long taskId) {

        User currentUser = getCurrentUser();

        Task task = taskRepository.findById(taskId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Task not found"));

        if (currentUser.getRole() == Role.ADMIN) {
            return reportRepository
                    .findByTask_IdOrderBySubmittedAtDesc(taskId)
                    .stream()
                    .map(this::toResponse)
                    .toList();
        }

        if (currentUser.getRole() == Role.MANAGER) {

            if (currentUser.getDepartment() == null
                    || task.getAssignedTo() == null
                    || task.getAssignedTo().getDepartment() == null
                    || !Objects.equals(
                            currentUser.getDepartment().getId(),
                            task.getAssignedTo().getDepartment().getId())) {

                throw new UnauthorizedOperationException(
                        "You can view reports only for your own department's tasks");
            }

            return reportRepository
                    .findByTask_IdOrderBySubmittedAtDesc(taskId)
                    .stream()
                    .map(this::toResponse)
                    .toList();
        }

        throw new UnauthorizedOperationException(
                "You are not allowed to view these reports");
    }

    // Convert report Entity to Response DTO
    private ProgressReportResponse toResponse(ProgressReport report) {

        return new ProgressReportResponse(
                report.getId(),
                report.getDescription(),
                report.getProgressPercentage(),
                report.getTask().getId(),
                report.getTask().getTitle(),
                report.getEmployee().getId(),
                report.getEmployee().getUsername(),
                report.getSubmittedAt()
        );
    }

    // Get currently logged-in user
    private User getCurrentUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String email = Emails.normalize(authentication.getName());

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));
    }

    // Manager views all progress reports from their department
    @Transactional(readOnly = true)
    public List<ProgressReportResponse> getTeamReports() {

        User currentUser = getCurrentUser();

        if (currentUser.getRole() != Role.MANAGER) {
            throw new UnauthorizedOperationException(
                    "Only Managers can view team progress reports");
        }

        if (currentUser.getDepartment() == null) {
            throw new UnauthorizedOperationException(
                    "You are not assigned to any department");
        }

        return reportRepository
                .findByEmployee_Department_IdOrderBySubmittedAtDesc(
                        currentUser.getDepartment().getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }
    
 // Employee views their own progress reports
    @Transactional(readOnly = true)
    public List<ProgressReportResponse> getMyReports() {

        User currentUser = getCurrentUser();

        if (currentUser.getRole() != Role.EMPLOYEE) {
            throw new UnauthorizedOperationException(
                    "Only Employees can view their own progress reports");
        }

        return reportRepository
                .findByEmployee_IdOrderBySubmittedAtDesc(currentUser.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }
}
