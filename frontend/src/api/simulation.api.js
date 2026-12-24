import axiosInstance from "./axios";

export const startMatchSimulation = async (matchId) => {
    const response = await axiosInstance.post(
        `/matches/${matchId}/simulate`
    );

    return response.data;
};

export const startNextInningsSimulation = async (matchId) => {
    const response = await axiosInstance.post(
        `/matches/${matchId}/simulate/next-innings`
    );

    return response.data;
};