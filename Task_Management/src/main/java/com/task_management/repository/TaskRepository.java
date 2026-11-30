
package com.task_management.repository;

import com.task_management.entity.Task;
import com.task_management.enums.TaskStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByAssignedTo_Id(Long employeeId);

    List<Task> findByCreatedBy_Id(Long userId);

    List<Task> findByProject_Id(Long projectId);

    List<Task> findByAssignedTo_IdAndStatus(
            Long employeeId,
            TaskStatus status
    );

    // Get tasks assigned to employees in a department
    @Query(" SELECT t FROM Task t WHERE t.assignedTo.department.id = :departmentId ")
    List<Task> findTasksByDepartmentId(@Param("departmentId") Long departmentId);
    long countByAssignedTo_Department_Id(Long departmentId);

    long countByAssignedTo_Department_IdAndStatus(
            Long departmentId,
            TaskStatus status
    );
}
