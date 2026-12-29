const API_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");

const request = async (endpoint, data) => {
    const response = await fetch(`${API_URL}${endpoint}`, {
    method: "POST",
    headers: {
        "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
    });

    let result;
    try { result = await response.json(); } catch { result = {}; }

    if (!response.ok) {
    throw new Error(result.message || `Request failed (${response.status})`);
    }

    return result;
};

export const analyzeCode = async (code, language) => {
    return request("/reviews/analyze", {
    code,
    language
    });
};

export const explainCode = async (code, language) => {
    return request("/reviews/explain", {
    code,
    language
    });
};

export const fixCode = async (code, language) => {
    return request("/reviews/fix", {
    code,
    language
    });
};
