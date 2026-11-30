package com.task_management.service;

import com.task_management.entity.Project;
import com.task_management.exception.ResourceNotFoundException;
import com.task_management.repository.ProjectRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class DeleteProjectService {

    private final ProjectRepository projectRepository;

    @Transactional
    public void deleteProject(Long projectId) {

        Project project = projectRepository.findById(projectId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Project not found"));

        if (project.getStatus() != null) {
            // Project deletion will be protected by task relationships.
            // We will handle existing tasks before enabling deletion.
        }

        projectRepository.delete(project);
    }
}