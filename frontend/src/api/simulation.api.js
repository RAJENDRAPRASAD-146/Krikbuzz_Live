import axiosInstance from "./axios";

export const startMatchSimulation = async (matchId) => {
    const response = await axiosInstance.post(
        `/matches/${matchId}/simulate`
    );

    return response.data;
};