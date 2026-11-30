
import api from "./api";

// Get all employee progress reports (Admin)
export const getAllReports = async () => {
    const response = await api.get("/api/progress-reports");
    return response.data;
};

// Get reports for a particular task
export const getReportsByTask = async (taskId) => {
    const response = await api.get(
        `/api/progress-reports/task/${taskId}`
    );
    return response.data;
};

// Get team reports (Manager)
export const getTeamReports = async () => {
    const response = await api.get("/api/progress-reports/team");
    return response.data;
};
