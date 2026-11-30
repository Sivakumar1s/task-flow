package com.task_management.repository;

import com.task_management.entity.Project;
import com.task_management.enums.ProjectStatus;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProjectRepository extends JpaRepository<Project, Long> {

    List<Project> findByStatus(ProjectStatus status);

    boolean existsByProjectNameIgnoreCase(String projectName);
    
    long countByStatus(ProjectStatus status);
}