import axiosInstance from "./axios";

// Register a new fan.
export const signupUser = async (userData) => {
    const response = await axiosInstance.post(
        "/auth/signup",
        userData
    );

    return response.data;
};

// Login an existing user.
export const loginUser = async (credentials) => {
    const response = await axiosInstance.post(
        "/auth/login",
        credentials
    );

    return response.data;
};