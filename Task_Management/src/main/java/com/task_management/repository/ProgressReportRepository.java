
package com.task_management.repository;

import com.task_management.entity.ProgressReport;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProgressReportRepository
        extends JpaRepository<ProgressReport, Long> {

    List<ProgressReport> findByTask_Id(Long taskId);

    List<ProgressReport> findByEmployee_Id(Long employeeId);

    List<ProgressReport> findByTask_IdOrderBySubmittedAtDesc(Long taskId);

    List<ProgressReport> findByEmployee_IdOrderBySubmittedAtDesc(Long employeeId);

    // Get all reports submitted by employees in a department
    List<ProgressReport> findByEmployee_Department_IdOrderBySubmittedAtDesc(Long departmentId);
}
