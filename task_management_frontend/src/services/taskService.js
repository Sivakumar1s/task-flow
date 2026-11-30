
import api from "./api";

// Get tasks based on logged-in user's role
export const getAllTasks = async () => {
    const response = await api.get("/api/tasks");
    return response.data;
};

// Create a new task
export const createTask = async (taskData) => {
    const response = await api.post("/api/tasks", taskData);
    return response.data;
};

// Assign task to an employee
export const assignTask = async (taskId, employeeId) => {
    const response = await api.patch(
        `/api/tasks/${taskId}/assign`,
        { employeeId }
    );
    return response.data;
};

// Update task details
export const updateTask = async (taskId, taskData) => {
    const response = await api.put(
        `/api/tasks/${taskId}`,
        taskData
    );
    return response.data;
};

// Update task status
export const updateTaskStatus = async (taskId, status) => {
    const response = await api.patch(
        `/api/tasks/${taskId}/status`,
        { status }
    );
    return response.data;
};

// Delete task
export const deleteTask = async (taskId) => {
    const response = await api.delete(`/api/tasks/${taskId}`);
    return response.data;
};
