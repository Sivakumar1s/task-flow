package com.task_management.controller;

import com.task_management.dto.AssignTaskRequest;
import com.task_management.dto.CreateTaskRequest;
import com.task_management.dto.TaskResponse;
import com.task_management.dto.UpdateTaskRequest;
import com.task_management.dto.UpdateTaskStatusRequest;

import com.task_management.service.TaskService;
import com.task_management.service.TaskDetailsService;
import com.task_management.service.TaskStatusService;
import com.task_management.service.TaskUpdateService;
import com.task_management.service.DeleteTaskService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService taskService;
    private final TaskDetailsService taskDetailsService;
    private final TaskStatusService taskStatusService;
    private final TaskUpdateService taskUpdateService;
    private final DeleteTaskService deleteTaskService;

    // CREATE TASK
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<TaskResponse> createTask(
            @Valid @RequestBody CreateTaskRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(taskService.createTask(request));
    }

    // GET TASKS BASED ON LOGGED-IN USER
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'EMPLOYEE')")
    public ResponseEntity<List<TaskResponse>> getMyTasks() {

        return ResponseEntity.ok(
                taskDetailsService.getTasksForCurrentUser());
    }

    // ASSIGN TASK
    @PatchMapping("/{taskId}/assign")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<TaskResponse> assignTask(
            @PathVariable Long taskId,
            @Valid @RequestBody AssignTaskRequest request) {

        return ResponseEntity.ok(
                taskService.assignTask(taskId, request));
    }

    // UPDATE TASK STATUS
    @PatchMapping("/{taskId}/status")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<TaskResponse> updateTaskStatus(
            @PathVariable Long taskId,
            @Valid @RequestBody UpdateTaskStatusRequest request) {

        return ResponseEntity.ok(
                taskStatusService.updateTaskStatus(taskId, request));
    }

    // UPDATE TASK DETAILS
    @PutMapping("/{taskId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<TaskResponse> updateTask(
            @PathVariable Long taskId,
            @Valid @RequestBody UpdateTaskRequest request) {

        return ResponseEntity.ok(
                taskUpdateService.updateTask(taskId, request));
    }

    // DELETE TASK
    @DeleteMapping("/{taskId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<String> deleteTask(
            @PathVariable Long taskId) {

        deleteTaskService.deleteTask(taskId);

        return ResponseEntity.ok("Task deleted successfully");
    }
}