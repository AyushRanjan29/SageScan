import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

const AI = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

export const generateAIResponse = async (prompt, { json = false, maxOutputTokens = 8192 } = {}) => {
    if (!process.env.GEMINI_API_KEY) {
        const error = new Error("AI service is not configured");
        error.status = 503;
        throw error;
    }

    try {
        const response = await AI.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: prompt,
            config: {
                temperature: json ? 0.15 : 0.35,
                maxOutputTokens,
                ...(json ? { responseMimeType: "application/json" } : {}),
            },
        });

        const finishReason = response.candidates?.[0]?.finishReason;
        if (finishReason === "MAX_TOKENS") {
            const error = new Error("AI response was truncated; try a smaller code sample");
            error.status = 502;
            throw error;
        }

        const text = response.text?.trim();
        if (!text) {
            const error = new Error("AI returned an empty response");
            error.status = 502;
            throw error;
        }
        return text;
    } catch (error) {
        if (error.status) throw error;
        const upstreamStatus = error.status || error.code;
        const wrapped = new Error(
            upstreamStatus === 429
                ? "AI service is busy; please try again shortly"
                : "AI service could not complete the request",
        );
        wrapped.status = upstreamStatus === 429 ? 429 : 502;
        throw wrapped;
    }
};
