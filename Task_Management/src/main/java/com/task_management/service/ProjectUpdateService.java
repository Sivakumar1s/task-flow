package com.task_management.service;

import com.task_management.dto.ProjectResponse;
import com.task_management.dto.UpdateProjectRequest;
import com.task_management.entity.Project;
import com.task_management.exception.ResourceNotFoundException;
import com.task_management.repository.ProjectRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ProjectUpdateService {

    private final ProjectRepository projectRepository;

    @Transactional
    public ProjectResponse updateProject(
            Long projectId,
            UpdateProjectRequest request) {

        Project project = projectRepository.findById(projectId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Project not found"));

        if (request.getEndDate() != null
                && request.getEndDate().isBefore(request.getStartDate())) {

            throw new IllegalArgumentException(
                    "End date cannot be before start date");
        }

        if (!project.getProjectName().equalsIgnoreCase(
                request.getProjectName().trim())
                && projectRepository.existsByProjectNameIgnoreCase(
                        request.getProjectName().trim())) {

            throw new IllegalArgumentException(
                    "Project name already exists");
        }

        project.setProjectName(request.getProjectName().trim());
        project.setDescription(request.getDescription());
        project.setStatus(request.getStatus());
        project.setStartDate(request.getStartDate());
        project.setEndDate(request.getEndDate());

        Project updatedProject = projectRepository.save(project);

        return new ProjectResponse(
                updatedProject.getId(),
                updatedProject.getProjectName(),
                updatedProject.getDescription(),
                updatedProject.getStatus(),
                updatedProject.getStartDate(),
                updatedProject.getEndDate(),
                updatedProject.getCreatedAt(),
                updatedProject.getUpdatedAt()
        );
    }
}