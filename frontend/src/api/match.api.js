import axiosInstance from "./axios";

export const getAllMatches = async () => {
    const response = await axiosInstance.get("/matches");

    return response.data;
};

export const getMatchById = async (matchId) => {
    const response = await axiosInstance.get(
        `/matches/${matchId}`
    );

    return response.data;
};

export const getMatchScoreboard = async (matchId) => {
    const response = await axiosInstance.get(
        `/matches/${matchId}/scoreboard`
    );

    return response.data;
};

export const getMatchScorecard = async (matchId) => {
    const response = await axiosInstance.get(
        `/matches/${matchId}/scorecard`
    );

    return response.data;
};

export const getMatchBalls = async (matchId, since = 0) => {
    const response = await axiosInstance.get(
        `/matches/${matchId}/balls`,
        {
            params: { since }
        }
    );

    return response.data;
};

export const createMatch = async (matchData) => {
    const response = await axiosInstance.post("/matches", matchData);

    return response.data;
};