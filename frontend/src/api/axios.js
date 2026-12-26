import axios from "axios";

const axiosInstance = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json"
    }
});

// Attach the access token to authenticated requests.
axiosInstance.interceptors.request.use(
    (config) => {
        const accessToken =
            localStorage.getItem("accessToken") ||
            localStorage.getItem("token");

        if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Centralized response error handling.
axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response) {
            // The server responded with an error status.
            console.error(
                "API Error:",
                error.response.status,
                error.response.data
            );
        } else if (error.request) {
            // The request was sent, but no response was received.
            console.error("Backend is not responding.");
        } else {
            console.error("Request setup failed:", error.message);
        }

        return Promise.reject(error);
    }
);

export default axiosInstance;
