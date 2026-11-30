package com.task_management.controller;

import com.task_management.dto.ProjectRequest;
import com.task_management.dto.ProjectResponse;
import com.task_management.dto.UpdateProjectRequest;

import com.task_management.service.ProjectService;
import com.task_management.service.ProjectUpdateService;
import com.task_management.service.DeleteProjectService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class ProjectController {

    private final ProjectService projectService;
    private final ProjectUpdateService projectUpdateService;
    private final DeleteProjectService deleteProjectService;

    // CREATE PROJECT
    @PostMapping
    public ResponseEntity<ProjectResponse> createProject(
            @Valid @RequestBody ProjectRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(projectService.createProject(request));
    }

    // GET ALL PROJECTS
    @GetMapping
    public ResponseEntity<List<ProjectResponse>> getAllProjects() {

        return ResponseEntity.ok(
                projectService.getAllProjects());
    }

    // UPDATE PROJECT
    @PutMapping("/{projectId}")
    public ResponseEntity<ProjectResponse> updateProject(
            @PathVariable Long projectId,
            @Valid @RequestBody UpdateProjectRequest request) {

        return ResponseEntity.ok(
                projectUpdateService.updateProject(projectId, request));
    }

    // DELETE PROJECT
    @DeleteMapping("/{projectId}")
    public ResponseEntity<String> deleteProject(
            @PathVariable Long projectId) {

        deleteProjectService.deleteProject(projectId);

        return ResponseEntity.ok("Project deleted successfully");
    }
}