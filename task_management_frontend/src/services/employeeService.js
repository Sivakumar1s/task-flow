
import api from "./api";

// Get tasks assigned to the logged-in employee
export const getMyTasks = async () => {
  const response = await api.get("/api/tasks");
  return response.data;
};

export const updateMyTaskStatus = async (taskId, status) => {
  const response = await api.patch(
    `/api/tasks/${taskId}/status`,
    { status }
  );
  return response.data;
};

// Submit progress report for a task
export const submitProgressReport = async (taskId, reportData) => {
  const response = await api.post(
    `/api/progress-reports/tasks/${taskId}`,
    reportData
  );
  return response.data;
};

// Get progress reports submitted by the logged-in employee
export const getMyReports = async () => {
  const response = await api.get("/api/progress-reports/my");
  return response.data;
};
