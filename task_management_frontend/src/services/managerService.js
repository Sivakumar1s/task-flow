import api from "./api";

export const getManagerDashboard = async () => {
    const response = await api.get("/api/manager/dashboard");
    return response.data;
};


export const getManagerEmployees = async () => {
    const response = await api.get("/api/users/employees");
    return response.data;
};

export const getManagerProjects = async () => {
    const response = await api.get("/api/manager/projects");
    return response.data;
};


// Get department tasks
export const getManagerTasks = async () => {
    const response = await api.get("/api/tasks");
    return response.data;
};

// Create task
export const createManagerTask = async (taskData) => {
    const response = await api.post("/api/tasks", taskData);
    return response.data;
};

// Assign task to employee
export const assignManagerTask = async (taskId, employeeId) => {
    const response = await api.patch(`/api/tasks/${taskId}/assign`, {
        employeeId
    });
    return response.data;
};

// Update task details
export const updateManagerTask = async (taskId, taskData) => {
    const response = await api.put(`/api/tasks/${taskId}`, taskData);
    return response.data;
};

// Delete task
export const deleteManagerTask = async (taskId) => {
    const response = await api.delete(`/api/tasks/${taskId}`);
    return response.data;
};


// Get department progress reports
export const getManagerReports = async () => {
  const response = await api.get("/api/progress-reports/team");
  return response.data;
};
