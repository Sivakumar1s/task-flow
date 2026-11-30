package com.task_management.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ManagerDashboardResponse {

    private long totalEmployees;

    private long activeProjects;

    private long totalTasks;

    private long completedTasks;
}