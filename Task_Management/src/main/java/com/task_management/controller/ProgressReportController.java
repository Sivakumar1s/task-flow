package com.task_management.controller;

import com.task_management.dto.ProgressReportRequest;
import com.task_management.dto.ProgressReportResponse;
import com.task_management.service.ProgressReportService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/progress-reports")
@RequiredArgsConstructor
public class ProgressReportController {

    private final ProgressReportService reportService;

    // Employee submits a report for an assigned task
    @PostMapping("/tasks/{taskId}")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<ProgressReportResponse> submitReport(
            @PathVariable Long taskId,
            @Valid @RequestBody ProgressReportRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reportService.submitReport(taskId, request));
    }

    // Admin views all progress reports
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<ProgressReportResponse>> getAllReports() {

        return ResponseEntity.ok(reportService.getAllReports());
    }

    // Admin or Manager views reports for a particular task
    @GetMapping("/task/{taskId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<List<ProgressReportResponse>> getReportsByTask(
            @PathVariable Long taskId) {

        return ResponseEntity.ok(
                reportService.getReportsByTask(taskId));
    }

    // Manager views reports from their team
    @GetMapping("/team")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<List<ProgressReportResponse>> getTeamReports() {

        return ResponseEntity.ok(reportService.getTeamReports());
    }
    
 // Employee views their own progress reports
    @GetMapping("/my")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<List<ProgressReportResponse>> getMyReports() {

        return ResponseEntity.ok(reportService.getMyReports());
    }
}