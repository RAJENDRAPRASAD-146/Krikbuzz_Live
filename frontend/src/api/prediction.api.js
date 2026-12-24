import axiosInstance from "./axios";

export const submitPrediction = async (matchId, predictionData) => {
    const response = await axiosInstance.post(
        `/matches/${matchId}/predictions`,
        predictionData
    );

    return response.data;
};

export const getMatchLeaderboard = async (matchId) => {
    const response = await axiosInstance.get(
        `/matches/${matchId}/leaderboard`
    );

    return response.data;
};