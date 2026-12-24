import axiosInstance from "./axios";

export const getAllMatches = async () => {
    const response = await axiosInstance.get("/matches");

    return response.data;
};