
import api from "./api";

// Get all projects
export const getAllProjects = async () => {
    const response = await api.get("/api/projects");
    return response.data;
};

// Create a project
export const createProject = async (projectData) => {
    const response = await api.post("/api/projects", projectData);
    return response.data;
};

// Update a project
export const updateProject = async (projectId, projectData) => {
    const response = await api.put(
        `/api/projects/${projectId}`,
        projectData
    );
    return response.data;
};

// Delete a project
export const deleteProject = async (projectId) => {
    const response = await api.delete(
        `/api/projects/${projectId}`
    );
    return response.data;
};
