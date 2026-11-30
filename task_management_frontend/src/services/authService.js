
import api from "./api";

// Login API
export const login = (email, password) => {
    return api.post("/api/auth/login", {
        email,
        password
    });
};

// Forgot Password API
export const forgotPassword = (email) => {
    return api.post("/api/auth/forgot-password", {
        email
    });
};

// Reset Password API
export const resetPassword = (request) => {
    return api.post("/api/auth/reset-password", request);
};
