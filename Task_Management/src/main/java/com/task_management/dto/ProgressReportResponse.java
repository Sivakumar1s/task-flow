package com.task_management.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ProgressReportResponse {

    private Long id;
    private String description;
    private Integer progressPercentage;

    private Long taskId;
    private String taskTitle;

    private Long employeeId;
    private String employeeName;

    private LocalDateTime submittedAt;
}