
package com.task_management.controller;

import com.task_management.dto.ManagerDashboardResponse;
import com.task_management.dto.ProjectResponse;
import com.task_management.service.ManagerDashboardService;
import com.task_management.service.ProjectService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/manager")
@RequiredArgsConstructor
@PreAuthorize("hasRole('MANAGER')")
public class ManagerDashboardController {

    private final ManagerDashboardService managerDashboardService;
    private final ProjectService projectService;

    // GET MANAGER DASHBOARD STATISTICS
    @GetMapping("/dashboard")
    public ResponseEntity<ManagerDashboardResponse> getDashboardSummary() {
        return ResponseEntity.ok(
                managerDashboardService.getDashboardSummary());
    }

    // GET ALL PROJECTS (READ ONLY)
    @GetMapping("/projects")
    public ResponseEntity<List<ProjectResponse>> getManagerProjects() {
        return ResponseEntity.ok(
                projectService.getAllProjects());
    }
}
