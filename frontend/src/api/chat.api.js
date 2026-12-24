
import axiosInstance from "./axios";

// Send a chat message
export const sendChatMessage = async (matchId, text) => {
    const response = await axiosInstance.post(
        `/matches/${matchId}/chat`,
        { text }
    );

    return response.data;
};

// Fetch chat history
export const getChatHistory = async (
    matchId,
    { limit = 20, before = null } = {}
) => {
    const response = await axiosInstance.get(
        `/matches/${matchId}/chat`,
        {
            params: {
                limit,
                ...(before && { before })
            }
        }
    );

    return response.data;
};
