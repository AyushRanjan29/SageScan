import Review from "../models/Review.js";
import { generateAIResponse } from "../services/geminiService.js";
import { SYSTEM_PROMPT_ANALYZE } from "../prompts/analyzePrompt.js";
import { SYSTEM_PROMPT_EXPLAIN } from "../prompts/explainPrompt.js";
import { SYSTEM_PROMPT_FIX } from "../prompts/fixPrompt.js";

const validateInput = (req, res) => {
    const { code, language } = req.body || {};
    if (typeof code !== "string" || !code.trim()) {
        res.status(400).json({ message: "Code is required" });
        return false;
    }
    if (typeof language !== "string" || !language.trim()) {
        res.status(400).json({ message: "Language is required" });
        return false;
    }
    return true;
};

const buildPrompt = (systemPrompt, language, code) =>
    `${systemPrompt}\n\nSelected language: ${language}\n<submitted_source>\n${code}\n</submitted_source>`;

const parseJsonObject = (text) => {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start < 0 || end <= start) throw new Error("AI returned invalid JSON");
    const parsed = JSON.parse(text.slice(start, end + 1));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("AI returned an invalid response shape");
    }
    return parsed;
};

const asText = (value) => typeof value === "string" ? value.trim() : "";
const validSeverities = new Set(["high", "medium", "low", "info"]);

const normalizeFinding = (item) => {
    if (!item || typeof item !== "object") return null;
    const title = asText(item.title);
    const description = asText(item.description);
    if (!title || !description) return null;
    const lineValue = item.line;
    const line = Number.isInteger(Number(lineValue)) && Number(lineValue) > 0
        ? Number(lineValue)
        : null;
    const severity = validSeverities.has(item.severity) ? item.severity : "info";
    return {
        ...item,
        title,
        description,
        severity,
        line,
        rootCause: asText(item.rootCause),
        impact: asText(item.impact),
        recommendation: asText(item.recommendation),
        confidence: ["confirmed", "context-dependent"].includes(item.confidence) ? item.confidence : "",
    };
};

const normalizeFindings = (items) => {
    const seen = new Set();
    return (Array.isArray(items) ? items : []).slice(0, 100).flatMap((item) => {
        const finding = normalizeFinding(item);
        if (!finding) return [];
        const key = `${finding.title.toLowerCase()}|${finding.line ?? ""}`;
        if (seen.has(key)) return [];
        seen.add(key);
        return [finding];
    });
};

const normalizeAnalysis = (raw) => {
    const score = Number(raw.overallScore);
    if (!Number.isFinite(score)) throw new Error("AI returned an incomplete analysis");
    const scoreBreakdown = (Array.isArray(raw.scoreBreakdown) ? raw.scoreBreakdown : [])
        .filter((item) => item && typeof item.name === "string" && Number.isFinite(Number(item.score)))
        .map((item) => ({ ...item, score: Math.max(0, Math.min(100, Number(item.score))) }));
    const securityAudit = raw.securityAudit && typeof raw.securityAudit === "object" ? raw.securityAudit : {};
    const profile = raw.performanceProfile && typeof raw.performanceProfile === "object" ? raw.performanceProfile : null;
    return {
        ...raw,
        overallScore: Math.max(0, Math.min(100, score)),
        scoreBreakdown,
        scoreRationale: asText(raw.scoreRationale),
        summary: asText(raw.summary),
        critical: normalizeFindings(raw.critical),
        warnings: normalizeFindings(raw.warnings),
        securityAudit: {
            ...securityAudit,
            metrics: Array.isArray(securityAudit.metrics)
                ? securityAudit.metrics.filter((item) => item && typeof item.name === "string" && typeof item.value === "string")
                : [],
            findings: normalizeFindings(securityAudit.findings),
        },
        performanceProfile: profile ? {
            ...profile,
            timeComplexity: asText(profile.timeComplexity),
            spaceComplexity: asText(profile.spaceComplexity),
            complexityReasoning: asText(profile.complexityReasoning),
            bottleneck: asText(profile.bottleneck),
            bottleneckScore: Math.max(0, Math.min(100, Number(profile.bottleneckScore) || 0)),
            bottlenecks: Array.isArray(profile.bottlenecks) ? profile.bottlenecks.filter((item) => item && typeof item === "object") : [],
        } : null,
        recommendations: Array.isArray(raw.recommendations) ? raw.recommendations.filter((item) => item && typeof item.title === "string" && typeof item.description === "string") : [],
        suggestedTests: Array.isArray(raw.suggestedTests) ? raw.suggestedTests.filter((item) => item && typeof item.case === "string" && typeof item.reason === "string") : [],
        complianceStandards: Array.isArray(raw.complianceStandards) ? raw.complianceStandards.filter((item) => item && typeof item.name === "string" && ["yes", "no"].includes(item.check)) : [],
        proTip: asText(raw.proTip),
        needToFix: raw.needToFix === true,
    };
};

const sendInvalidAIResponse = (res, feature) =>
    res.status(502).json({ message: `AI returned an invalid ${feature} response` });

const cleanSourceCode = (source) => {
    const trimmed = source.trim();
    const fenced = trimmed.match(/^```(?:[\w+#.-]+)?\s*\r?\n([\s\S]*?)\r?\n```$/);
    return fenced ? fenced[1] : source;
};

export const analyzeCode = async (req, res, next) => {
    try {
        if (!validateInput(req, res)) return;
        const { code, language } = req.body;
        const aiResponse = await generateAIResponse(buildPrompt(SYSTEM_PROMPT_ANALYZE, language, code), { json: true });
        let analysis;
        try {
            analysis = normalizeAnalysis(parseJsonObject(aiResponse));
        } catch {
            return sendInvalidAIResponse(res, "analysis");
        }

        const review = await Review.create({ language, code, overallScore: analysis.overallScore, analysis });
        return res.status(201).json({ reviewId: review._id, ...analysis });
    } catch (error) {
        return next(error);
    }
};

export const explainCode = async (req, res, next) => {
    try {
        if (!validateInput(req, res)) return;
        const { code, language } = req.body;
        const explanation = await generateAIResponse(buildPrompt(SYSTEM_PROMPT_EXPLAIN, language, code));
        return res.json({ explanation });
    } catch (error) {
        return next(error);
    }
};

export const fixCode = async (req, res, next) => {
    try {
        if (!validateInput(req, res)) return;
        const { code, language } = req.body;
        const aiResponse = await generateAIResponse(buildPrompt(SYSTEM_PROMPT_FIX, language, code), { json: true });
        let result;
        try {
            result = parseJsonObject(aiResponse);
        } catch {
            return sendInvalidAIResponse(res, "code fix");
        }
        if (typeof result.fixedCode !== "string" || !result.fixedCode.trim()) {
            return sendInvalidAIResponse(res, "code fix");
        }
        return res.json({
            fixedCode: cleanSourceCode(result.fixedCode),
            changes: Array.isArray(result.changes) ? result.changes.filter((item) => item && typeof item === "object") : [],
            limitations: Array.isArray(result.limitations) ? result.limitations.filter((item) => typeof item === "string") : [],
            verification: result.verification && typeof result.verification === "object"
                ? { performed: result.verification.performed === true, details: asText(result.verification.details) }
                : { performed: false, details: "Code was not compiled or executed." },
        });
    } catch (error) {
        return next(error);
    }
};
