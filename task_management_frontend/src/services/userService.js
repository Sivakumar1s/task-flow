
import api from "./api";

// Get all users
export const getAllUsers = async () => {
    const response = await api.get("/api/users");
    return response.data;
};

// Get users by role
export const getUsersByRole = async (role) => {
    const response = await api.get(`/api/users/role/${role}`);
    return response.data;
};

// Create Manager
export const createManager = async (userData) => {
    const response = await api.post("/api/users/managers", userData);
    return response.data;
};

// Create Employee
export const createEmployee = async (userData) => {
    const response = await api.post("/api/users/employees", userData);
    return response.data;
};

// Update User
export const updateUser = async (userId, userData) => {
    const response = await api.put(`/api/users/${userId}`, userData);
    return response.data;
};

// Delete User
export const deleteUser = async (userId) => {
    const response = await api.delete(`/api/users/${userId}`);
    return response.data;
};
