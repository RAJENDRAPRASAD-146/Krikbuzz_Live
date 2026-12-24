
import axiosInstance from "./axios";

// Ask a question about a match
export const askMatchQuestion = async (matchId, question) => {
    const response = await axiosInstance.post(
        `/matches/${matchId}/ask`,
        { question }
    );

    return response.data;
};
