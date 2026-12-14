import "dotenv/config";
import express, { type NextFunction, type Request, type Response } from "express";
import fs from "fs";
import os from "os";
import path from "path";
import { execFile, spawn } from "child_process";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";

function createAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Sliding-window per-IP rate limiter with stale-entry pruning to protect Gemini quota
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const MAX_TRACKED_IPS = 2000;

function checkRateLimit(ip: string): {
  allowed: boolean;
  remaining: number;
  retryAfterSec?: number;
} {
  const now = Date.now();
  if (rateLimitMap.size > MAX_TRACKED_IPS) {
    for (const [key, times] of rateLimitMap.entries()) {
      if (times.every((t) => now - t >= RATE_LIMIT_WINDOW_MS)) {
        rateLimitMap.delete(key);
      }
    }
  }
  const timestamps = (rateLimitMap.get(ip) ?? []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS,
  );
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = timestamps[0] ?? now;
    const retryAfterSec = Math.max(
      1,
      Math.ceil((RATE_LIMIT_WINDOW_MS - (now - oldest)) / 1000),
    );
    rateLimitMap.set(ip, timestamps);
    return { allowed: false, remaining: 0, retryAfterSec };
  }
  timestamps.push(now);
  rateLimitMap.set(ip, timestamps);
  return {
    allowed: true,
    remaining: Math.max(0, RATE_LIMIT_MAX_REQUESTS - timestamps.length),
  };
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === "object" && val !== null && !Array.isArray(val);
}

function safeParseJsonObject<T extends Record<string, unknown>>(rawText: string): Partial<T> {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  if (!cleaned) return {};
  try {
    const parsed = JSON.parse(cleaned) as unknown;
    return isPlainObject(parsed) ? (parsed as Partial<T>) : {};
  } catch {
    return {};
  }
}

function sanitizeText(input: unknown, maxLen = 1200): string {
  if (typeof input !== "string") return "";
  return input.trim().slice(0, maxLen);
}

function sanitizeCodeLines(input: unknown, maxLines = 45, maxChars = 3000): string {
  if (Array.isArray(input)) {
    return input
      .slice(0, maxLines)
      .map((line, i) => `${i + 1}: ${typeof line === "string" ? line : String(line ?? "")}`)
      .join("\n")
      .slice(0, maxChars);
  }
  if (typeof input === "string") {
    return input
      .split("\n")
      .slice(0, maxLines)
      .map((line, i) => `${i + 1}: ${line}`)
      .join("\n")
      .slice(0, maxChars);
  }
  return "";
}

type ExplainMode =
  | "algorithm"
  | "step"
  | "all_steps"
  | "code"
  | "complexity"
  | "hint"
  | "custom";

const VALID_EXPLAIN_MODES = new Set<ExplainMode>([
  "algorithm",
  "step",
  "all_steps",
  "code",
  "complexity",
  "hint",
  "custom",
]);

const PRIMARY_TEXT_MODEL = "gemini-4-hydrogen";
const FALLBACK_TEXT_MODEL = "gemini-3.1-flash-lite";
let lastApiKeySig = "";
let primaryModelCooldownUntil = 0;

function syncCooldownsWithApiKey(): void {
  const sig = (process.env.GEMINI_API_KEY?.trim() || "").slice(-8);
  if (sig !== lastApiKeySig) {
    lastApiKeySig = sig;
    primaryModelCooldownUntil = 0;
  }
}

function isQuotaOrRateError(err: unknown): boolean {
  const status = (err as { status?: number })?.status;
  const msg = err instanceof Error ? err.message : String(err);
  return (
    status === 429 ||
    /RESOURCE_EXHAUSTED|quota|rate[- ]?limit|too many requests/i.test(msg)
  );
}

function isDailyQuotaExhausted(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /GenerateRequestsPerDay|per day|FreeTier|retryDelay["']?\s*:\s*["']\d{3,}s/i.test(msg);
}

function buildThinkingConfigForModel(
  model: string,
  level: ThinkingLevel,
): { thinkingLevel: ThinkingLevel } | undefined {
  if (model === FALLBACK_TEXT_MODEL) {
    if (level === ThinkingLevel.XHIGH) {
      return { thinkingLevel: ThinkingLevel.HIGH };
    }
    if (level === ThinkingLevel.LOW || level === ThinkingLevel.MINIMAL) {
      // Omit thinkingConfig on flash-lite for fast/normal so it uses its lightweight default
      return undefined;
    }
    return { thinkingLevel: level };
  }
  return { thinkingLevel: level };
}

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      if (isQuotaOrRateError(err)) {
        throw err;
      }
      const status = (err as { status?: number })?.status;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient = status === 503 || /UNAVAILABLE|503/i.test(msg);
      if (!isTransient || attempt === maxRetries) {
        throw err;
      }
      const delays = [600, 1300, 2400];
      const baseDelay = delays[attempt] ?? 2400;
      const jitter = Math.floor(Math.random() * 250);
      await new Promise((r) => setTimeout(r, baseDelay + jitter));
    }
  }
  throw lastError;
}

async function generateContentWithFallback(
  ai: GoogleGenAI,
  params: {
    contents: string;
    thinkingLevel: ThinkingLevel;
    systemInstruction: string;
    responseMimeType?: string;
    responseSchema?: Record<string, unknown>;
  },
) {
  syncCooldownsWithApiKey();
  const now = Date.now();
  const modelsToTry =
    now < primaryModelCooldownUntil
      ? [FALLBACK_TEXT_MODEL]
      : [PRIMARY_TEXT_MODEL, FALLBACK_TEXT_MODEL];

  let lastErr: unknown;
  for (const model of modelsToTry) {
    try {
      const thinkingConfig = buildThinkingConfigForModel(model, params.thinkingLevel);
      return await withRetry(() =>
        ai.models.generateContent({
          model,
          contents: params.contents,
          config: {
            ...(thinkingConfig ? { thinkingConfig } : {}),
            systemInstruction: params.systemInstruction,
            ...(params.responseMimeType ? { responseMimeType: params.responseMimeType } : {}),
            ...(params.responseSchema ? { responseSchema: params.responseSchema } : {}),
          },
        }),
      );
    } catch (err) {
      lastErr = err;
      if (model === PRIMARY_TEXT_MODEL && isQuotaOrRateError(err)) {
        primaryModelCooldownUntil =
          Date.now() + (isDailyQuotaExhausted(err) ? 10 * 60_000 : 45_000);
        continue;
      }
      const status = (err as { status?: number })?.status;
      if (model === PRIMARY_TEXT_MODEL && status === 503) {
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

function mapGeminiError(err: unknown): { status: number; message: string; code: string } {
  const status = (err as { status?: number })?.status;
  const rawMessage = err instanceof Error ? err.message : String(err);
  console.error("[Gemini API Error]", status ?? "unknown", rawMessage);

  if (
    status === 429 ||
    /RESOURCE_EXHAUSTED|quota|rate[- ]?limit|too many requests/i.test(rawMessage)
  ) {
    const dailyHit = isDailyQuotaExhausted(err);
    return {
      status: 429,
      code: "RATE_LIMIT",
      message: dailyHit
        ? "Gemini API free-tier daily quota reached. Please select a billing-enabled API key in Settings > Secrets for higher quota, or try again after quota resets."
        : "Gemini API rate limit reached. Please wait a few seconds and click Retry, or verify your API key quota in Settings > Secrets.",
    };
  }
  if (
    status === 401 ||
    status === 403 ||
    /PERMISSION_DENIED|API_KEY_INVALID/i.test(rawMessage)
  ) {
    return {
      status: 403,
      code: "AUTH_ERROR",
      message:
        "Gemini API key is invalid or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.",
    };
  }
  if (status === 400 || /INVALID_ARGUMENT/i.test(rawMessage)) {
    return {
      status: 400,
      code: "BAD_REQUEST",
      message: "Invalid request sent to Gemini API.",
    };
  }
  if (status === 503 || /UNAVAILABLE/i.test(rawMessage)) {
    return {
      status: 503,
      code: "MODEL_BUSY",
      message: "AI model is experiencing temporary high demand. Please retry in a few seconds.",
    };
  }
  return {
    status: 500,
    code: "GEMINI_ERROR",
    message: "Unable to generate AI response right now. Please try again shortly.",
  };
}

const sandboxRateLimitMap = new Map<string, number[]>();
const SANDBOX_RATE_LIMIT_MAX_REQUESTS = 60;

function checkSandboxRateLimit(ip: string): {
  allowed: boolean;
  remaining: number;
  retryAfterSec?: number;
} {
  const now = Date.now();
  if (sandboxRateLimitMap.size > MAX_TRACKED_IPS) {
    for (const [key, times] of sandboxRateLimitMap.entries()) {
      if (times.every((t) => now - t >= RATE_LIMIT_WINDOW_MS)) {
        sandboxRateLimitMap.delete(key);
      }
    }
  }
  const timestamps = (sandboxRateLimitMap.get(ip) ?? []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS,
  );
  if (timestamps.length >= SANDBOX_RATE_LIMIT_MAX_REQUESTS) {
    const oldest = timestamps[0] ?? now;
    const retryAfterSec = Math.max(
      1,
      Math.ceil((RATE_LIMIT_WINDOW_MS - (now - oldest)) / 1000),
    );
    sandboxRateLimitMap.set(ip, timestamps);
    return { allowed: false, remaining: 0, retryAfterSec };
  }
  timestamps.push(now);
  sandboxRateLimitMap.set(ip, timestamps);
  return {
    allowed: true,
    remaining: Math.max(0, SANDBOX_RATE_LIMIT_MAX_REQUESTS - timestamps.length),
  };
}

function applyRateLimit(req: Request, res: Response): boolean {
  const clientIp = req.ip || "local";
  const rateCheck = checkRateLimit(clientIp);
  res.setHeader("X-RateLimit-Limit", String(RATE_LIMIT_MAX_REQUESTS));
  res.setHeader("X-RateLimit-Remaining", String(rateCheck.remaining));
  if (!rateCheck.allowed) {
    res.setHeader("Retry-After", String(rateCheck.retryAfterSec ?? 10));
    res.status(429).json({
      error: `Too many requests. Please wait ${rateCheck.retryAfterSec ?? 10} seconds before sending another AI request.`,
      code: "LOCAL_RATE_LIMIT",
      retryAfterSec: rateCheck.retryAfterSec ?? 10,
    });
    return false;
  }
  return true;
}

function applySandboxRateLimit(req: Request, res: Response): boolean {
  const clientIp = req.ip || "local";
  const rateCheck = checkSandboxRateLimit(clientIp);
  res.setHeader("X-RateLimit-Limit", String(SANDBOX_RATE_LIMIT_MAX_REQUESTS));
  res.setHeader("X-RateLimit-Remaining", String(rateCheck.remaining));
  if (!rateCheck.allowed) {
    res.setHeader("Retry-After", String(rateCheck.retryAfterSec ?? 10));
    res.status(429).json({
      error: `Playground execution limit reached. Please wait ${rateCheck.retryAfterSec ?? 10} seconds before running again.`,
      code: "SANDBOX_RATE_LIMIT",
      retryAfterSec: rateCheck.retryAfterSec ?? 10,
    });
    return false;
  }
  return true;
}

async function startServer() {
  const app = express();
  app.set("trust proxy", true);
  app.use(express.json({ limit: "256kb" }));
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err && typeof err === "object") {
      const errObj = err as { type?: string; status?: number };
      if (errObj.type === "entity.too.large" || errObj.status === 413) {
        return res.status(413).json({
          error: "Request payload exceeds the 256 KB limit.",
          code: "PAYLOAD_TOO_LARGE",
        });
      }
      if (errObj.type === "entity.parse.failed" || err instanceof SyntaxError) {
        return res.status(400).json({
          error: "Invalid JSON request body.",
          code: "INVALID_JSON",
        });
      }
    }
    return next(err);
  });

  // Health check
  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ ok: true, aiConfigured: Boolean(createAiClient()) });
  });

  // POST /api/ai/explain
  app.post("/api/ai/explain", async (req: Request, res: Response) => {
    if (!applyRateLimit(req, res)) return;

    if (!isPlainObject(req.body)) {
      return res.status(400).json({
        error: "Request body must be a JSON object.",
        code: "VALIDATION_ERROR",
      });
    }

    const rawMode = req.body.mode === undefined ? "step" : sanitizeText(req.body.mode, 32);
    if (!VALID_EXPLAIN_MODES.has(rawMode as ExplainMode)) {
      return res.status(400).json({
        error:
          "Invalid mode. Allowed values: algorithm, step, all_steps, code, complexity, hint, custom.",
        code: "VALIDATION_ERROR",
      });
    }
    const mode = rawMode as ExplainMode;

    const moduleName = sanitizeText(req.body.module, 80);
    const operation = sanitizeText(req.body.operation, 140);
    const stepDescription = sanitizeText(req.body.stepDescription, 600);
    const dataState = sanitizeText(req.body.dataState, 600);
    const timeComplexity = sanitizeText(req.body.timeComplexity, 160);
    const spaceComplexity = sanitizeText(req.body.spaceComplexity, 160);
    const complexitySummary = sanitizeText(req.body.complexitySummary, 300);
    const question = sanitizeText(req.body.question, 500);
    const preferredLanguage =
      req.body.preferredLanguage === "python" ? "python" : "java";
    const activeLineJava =
      typeof req.body.activeLineJava === "number" && Number.isFinite(req.body.activeLineJava)
        ? Math.max(1, Math.floor(req.body.activeLineJava))
        : undefined;
    const activeLinePython =
      typeof req.body.activeLinePython === "number" && Number.isFinite(req.body.activeLinePython)
        ? Math.max(1, Math.floor(req.body.activeLinePython))
        : undefined;
    const hintLevel =
      typeof req.body.hintLevel === "number" && Number.isFinite(req.body.hintLevel)
        ? Math.min(3, Math.max(1, Math.floor(req.body.hintLevel)))
        : 1;

    const javaCode = sanitizeCodeLines(req.body.javaCode);
    const pythonCode = sanitizeCodeLines(req.body.pythonCode);

    const rawSteps = req.body.steps;
    const parsedSteps: Array<{ stepNumber: number; description: string }> = [];
    if (rawSteps !== undefined) {
      if (!Array.isArray(rawSteps)) {
        return res.status(400).json({
          error: "Field 'steps' must be an array when provided.",
          code: "VALIDATION_ERROR",
        });
      }
      for (let i = 0; i < Math.min(rawSteps.length, 20); i++) {
        const entry = rawSteps[i];
        const desc = isPlainObject(entry)
          ? sanitizeText(entry.description, 220)
          : sanitizeText(entry, 220);
        if (desc) {
          parsedSteps.push({ stepNumber: i + 1, description: desc });
        }
      }
    }

    if (!moduleName) {
      return res.status(400).json({
        error: "Missing required field: module.",
        code: "VALIDATION_ERROR",
      });
    }
    if ((mode === "step" || mode === "hint") && !stepDescription) {
      return res.status(400).json({
        error: "Missing required field: stepDescription is required for this mode.",
        code: "VALIDATION_ERROR",
      });
    }
    if (mode === "all_steps" && parsedSteps.length === 0) {
      return res.status(400).json({
        error: "Field 'steps' must include at least one execution step for all_steps mode.",
        code: "VALIDATION_ERROR",
      });
    }
    if (mode === "code" && !javaCode && !pythonCode) {
      return res.status(400).json({
        error: "At least one of javaCode or pythonCode is required for code mode.",
        code: "VALIDATION_ERROR",
      });
    }
    if (mode === "custom" && !question) {
      return res.status(400).json({
        error: "Field 'question' is required for custom mode.",
        code: "VALIDATION_ERROR",
      });
    }

    const ai = createAiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          "Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets to enable AI Tutor.",
        code: "MISSING_API_KEY",
      });
    }

    const contextBlock = [
      `Data Structure / Topic: ${moduleName}`,
      operation ? `Selected Algorithm / Operation: ${operation}` : "",
      stepDescription ? `Current Step: ${stepDescription}` : "",
      dataState ? `Current Data State: ${dataState}` : "",
      timeComplexity ? `Time Complexity: ${timeComplexity}` : "",
      spaceComplexity ? `Space Complexity: ${spaceComplexity}` : "",
      complexitySummary ? `Complexity Notes: ${complexitySummary}` : "",
      `Preferred Language: ${preferredLanguage}`,
      activeLineJava ? `Highlighted Java Line: ${activeLineJava}` : "",
      activeLinePython ? `Highlighted Python Line: ${activeLinePython}` : "",
      javaCode ? `Java Implementation:\n${javaCode}` : "",
      pythonCode ? `Python Implementation:\n${pythonCode}` : "",
      parsedSteps.length > 0
        ? `Execution Steps (${parsedSteps.length}):\n${parsedSteps
            .map((s) => `Step ${s.stepNumber}: ${s.description}`)
            .join("\n")}`
        : "",
      question ? `Student Question: ${question}` : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    const modeInstructions: Record<ExplainMode, string> = {
      algorithm:
        "Explain the currently selected algorithm or data structure operation to a beginner: what problem it solves, how the core idea works with a crisp everyday analogy, and when you should pick it.",
      step:
        "Explain ONLY the current execution step in warm, beginner-friendly English. Clearly state what changed in the data, why this step happens right now, and what the algorithm checks next.",
      all_steps:
        "Walk through EVERY provided execution step in order in beginner-friendly language inside stepWalkthrough, one entry per stepNumber, so a complete beginner understands every transition.",
      code:
        "Explain both the Java and Python implementations clearly: what the highlighted line(s) are doing right now, how the Java and Python versions mirror each other, and any key syntax differences (types, indexing, swaps, loops).",
      complexity:
        "Explain the Best, Average, and Worst-case Time Complexity and the Space Complexity in plain English. Explain *why* the exponent/logarithm/linear factor occurs and whether memory is in-place or auxiliary.",
      hint:
        `Provide a level-${hintLevel} Socratic hint (1 = gentle nudge, 2 = structural clue, 3 = guided check) about what happens next or how to solve the student's question WITHOUT directly giving away the final answer or exact solution.`,
      custom:
        "Answer the student's question clearly and directly in beginner-friendly language using the current algorithm, step, data state, and Java/Python code.",
    };

    try {
      const response = await generateContentWithFallback(ai, {
        contents: `Task Mode: ${mode}\nInstruction: ${modeInstructions[mode]}\n\nContext:\n${contextBlock}`,
        thinkingLevel: ThinkingLevel.MEDIUM,
        systemInstruction:
          "You are a friendly, accurate computer science tutor inside DSA Learning Hub. Use beginner-friendly, jargon-free English while staying technically exact. When mode is 'hint', NEVER reveal the direct final answer—only give a helpful nudge. Keep each section concise (2-4 sentences).",
        responseMimeType: "application/json",
        responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: {
                  type: Type.STRING,
                  description: "Short heading summarizing this tutor response.",
                },
                simpleExplanation: {
                  type: Type.STRING,
                  description:
                    "Primary beginner-friendly explanation for the selected mode.",
                },
                complexityBreakdown: {
                  type: Type.STRING,
                  description:
                    "Time & space complexity note (or Java vs Python note in code mode, or next check in hint mode).",
                },
                javaExplanation: {
                  type: Type.STRING,
                  description:
                    "Concise explanation of the Java implementation (especially useful in code mode).",
                },
                pythonExplanation: {
                  type: Type.STRING,
                  description:
                    "Concise explanation of the Python implementation (especially useful in code mode).",
                },
                keyTakeaway: {
                  type: Type.STRING,
                  description:
                    "One practical invariant, common mistake, or takeaway to remember.",
                },
                stepWalkthrough: {
                  type: Type.ARRAY,
                  description:
                    "Populated in all_steps mode: beginner-friendly explanation for each numbered execution step.",
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      stepNumber: { type: Type.INTEGER },
                      beginnerExplanation: { type: Type.STRING },
                    },
                    required: ["stepNumber", "beginnerExplanation"],
                  },
                },
              },
              required: [
                "title",
                "simpleExplanation",
                "complexityBreakdown",
                "keyTakeaway",
              ],
            },
      });

      const rawText = (response.text ?? "{}").trim();
      const parsed = safeParseJsonObject<{
        title?: string;
        simpleExplanation?: string;
        complexityBreakdown?: string;
        javaExplanation?: string;
        pythonExplanation?: string;
        keyTakeaway?: string;
        stepWalkthrough?: Array<Record<string, unknown>>;
      }>(rawText);
      const stepWalkthrough = Array.isArray(parsed.stepWalkthrough)
        ? parsed.stepWalkthrough.map((item: Record<string, unknown>, idx: number) => ({
            stepNumber:
              typeof item.stepNumber === "number" ? item.stepNumber : idx + 1,
            beginnerExplanation: String(item.beginnerExplanation ?? ""),
          }))
        : undefined;

      return res.json({
        mode,
        title: String(parsed.title ?? `${moduleName} Tutor`),
        simpleExplanation: String(parsed.simpleExplanation ?? ""),
        complexityBreakdown: String(parsed.complexityBreakdown ?? ""),
        javaExplanation: parsed.javaExplanation
          ? String(parsed.javaExplanation)
          : undefined,
        pythonExplanation: parsed.pythonExplanation
          ? String(parsed.pythonExplanation)
          : undefined,
        keyTakeaway: String(parsed.keyTakeaway ?? ""),
        stepWalkthrough,
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      return res
        .status(mapped.status)
        .json({ error: mapped.message, code: mapped.code });
    }
  });

  // POST /api/ai/practice
  app.post("/api/ai/practice", async (req: Request, res: Response) => {
    if (!applyRateLimit(req, res)) return;

    if (!isPlainObject(req.body)) {
      return res.status(400).json({
        error: "Request body must be a JSON object.",
        code: "VALIDATION_ERROR",
      });
    }

    const moduleName = sanitizeText(req.body.module, 80);
    const topic = sanitizeText(req.body.topic, 140);
    const difficultyRaw = sanitizeText(req.body.difficulty, 30).toLowerCase();
    if (
      difficultyRaw &&
      !["beginner", "intermediate", "advanced"].includes(difficultyRaw)
    ) {
      return res.status(400).json({
        error: "Difficulty must be beginner, intermediate, or advanced.",
        code: "VALIDATION_ERROR",
      });
    }
    const difficulty = difficultyRaw || "intermediate";

    const countRaw =
      typeof req.body.count === "number" && Number.isFinite(req.body.count)
        ? Math.floor(req.body.count)
        : 3;
    const count = Math.min(5, Math.max(1, countRaw));

    if (!moduleName) {
      return res.status(400).json({
        error: "Missing required field: module.",
        code: "VALIDATION_ERROR",
      });
    }

    const ai = createAiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          "Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets to generate practice questions.",
        code: "MISSING_API_KEY",
      });
    }

    const prompt = `Generate ${count} ${difficulty}-level multiple-choice DSA practice questions on "${moduleName}"${
      topic ? ` focusing on "${topic}"` : ""
    }. For each question provide:
- question (clear prompt, may include a tiny array or trace example)
- options (4 distinct choices)
- correctIndex (0-3)
- hints (an array of EXACTLY 2 progressive hints: Hint 1 is a subtle conceptual nudge, Hint 2 is a stronger clue narrowing down the logic—NEITHER hint may name the option letter or reveal the exact final answer)
- explanation (1-2 sentence explanation shown only after answering).`;

    try {
      const response = await generateContentWithFallback(ai, {
        contents: prompt,
        thinkingLevel: ThinkingLevel.MEDIUM,
        systemInstruction:
          "You are a computer science professor creating crisp, accurate DSA practice questions with progressive Socratic hints. Never reveal the final answer inside the hints array.",
        responseMimeType: "application/json",
        responseSchema: {
              type: Type.OBJECT,
              properties: {
                questions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      question: { type: Type.STRING },
                      options: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      correctIndex: { type: Type.INTEGER },
                      hints: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      explanation: { type: Type.STRING },
                    },
                    required: [
                      "question",
                      "options",
                      "correctIndex",
                      "hints",
                      "explanation",
                    ],
                  },
                },
              },
              required: ["questions"],
            },
      });

      const rawText = (response.text ?? "{}").trim();
      const parsed = safeParseJsonObject<{ questions?: Array<Record<string, unknown>> }>(rawText);
      const questions = Array.isArray(parsed.questions)
        ? parsed.questions
            .slice(0, count)
            .map((q: Record<string, unknown>, idx: number) => ({
              id: `q-${Date.now()}-${idx}`,
              question: String(q.question ?? ""),
              options: Array.isArray(q.options)
                ? q.options.slice(0, 4).map(String)
                : [],
              correctIndex:
                typeof q.correctIndex === "number" &&
                q.correctIndex >= 0 &&
                q.correctIndex < 4
                  ? q.correctIndex
                  : 0,
              hints: Array.isArray(q.hints)
                ? q.hints.slice(0, 2).map(String).filter(Boolean)
                : [],
              explanation: String(q.explanation ?? ""),
            }))
        : [];

      return res.json({ questions });
    } catch (err) {
      const mapped = mapGeminiError(err);
      return res
        .status(mapped.status)
        .json({ error: mapped.message, code: mapped.code });
    }
  });

  // POST /api/ai/hint - On-demand Socratic hint for a quiz question or current step without revealing the answer
  app.post("/api/ai/hint", async (req: Request, res: Response) => {
    if (!applyRateLimit(req, res)) return;

    if (!isPlainObject(req.body)) {
      return res.status(400).json({
        error: "Request body must be a JSON object.",
        code: "VALIDATION_ERROR",
      });
    }

    const moduleName = sanitizeText(req.body.module, 80);
    const topic = sanitizeText(req.body.topic, 140);
    const problemText = sanitizeText(req.body.problemText, 800);
    const studentAttempt = sanitizeText(req.body.studentAttempt, 400);
    const previousHints = Array.isArray(req.body.previousHints)
      ? req.body.previousHints.slice(0, 4).map((h) => sanitizeText(h, 240)).filter(Boolean)
      : [];

    if (!moduleName || !problemText) {
      return res.status(400).json({
        error: "Missing required fields: module and problemText.",
        code: "VALIDATION_ERROR",
      });
    }

    const ai = createAiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          "Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets to request hints.",
        code: "MISSING_API_KEY",
      });
    }

    const prompt = [
      `Topic: ${moduleName}${topic ? ` (${topic})` : ""}`,
      `Problem / Step: ${problemText}`,
      studentAttempt ? `Student's Thinking So Far: ${studentAttempt}` : "",
      previousHints.length > 0
        ? `Hints Already Shown:\n${previousHints.map((h, i) => `${i + 1}. ${h}`).join("\n")}`
        : "",
      "Give the next helpful Socratic hint in 1-2 beginner-friendly sentences. Do NOT reveal the answer, choice letter, or final numeric output.",
    ]
      .filter(Boolean)
      .join("\n\n");

    try {
      const response = await generateContentWithFallback(ai, {
        contents: prompt,
        thinkingLevel: ThinkingLevel.MEDIUM,
        systemInstruction:
          "You are a Socratic CS tutor. Help the student discover the answer themselves. Strictly never state the final answer or directly identify which option is correct.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            hint: { type: Type.STRING },
            guidingQuestion: { type: Type.STRING },
          },
          required: ["hint", "guidingQuestion"],
        },
      });

      const rawText = (response.text ?? "{}").trim();
      const parsed = safeParseJsonObject<{ hint?: string; guidingQuestion?: string }>(rawText);
      return res.json({
        hint: String(parsed.hint ?? ""),
        guidingQuestion: String(parsed.guidingQuestion ?? ""),
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      return res
        .status(mapped.status)
        .json({ error: mapped.message, code: mapped.code });
    }
  });

  // Java Runtime Inspection & Sandboxed Execution API
  interface JavaRuntimeInfo {
    supported: boolean;
    mode: "local-jdk" | "remote-sandbox";
    javacVersion: string | null;
    javaVersion: string | null;
    reason?: string;
  }

  let cachedJavaRuntime: { checkedAt: number; info: JavaRuntimeInfo } | null = null;

  async function runVersionCmd(bin: string, args: string[]): Promise<string | null> {
    return new Promise((resolve) => {
      execFile(
        bin,
        args,
        { timeout: 2500, maxBuffer: 8192, windowsHide: true },
        (err, stdout, stderr) => {
          if (err) {
            resolve(null);
            return;
          }
          const combined = `${stdout || ""}\n${stderr || ""}`.trim();
          const firstLine = combined.split(/\r?\n/)[0]?.trim() || bin;
          resolve(firstLine.slice(0, 120));
        },
      );
    });
  }

  async function detectJavaRuntime(): Promise<JavaRuntimeInfo> {
    if (cachedJavaRuntime && Date.now() - cachedJavaRuntime.checkedAt < 60_000) {
      return cachedJavaRuntime.info;
    }
    const [javacVersion, javaVersion] = await Promise.all([
      runVersionCmd("javac", ["-version"]),
      runVersionCmd("java", ["-version"]),
    ]);
    const hasLocalJdk = Boolean(javacVersion && javaVersion);
    const info: JavaRuntimeInfo = hasLocalJdk
      ? {
          supported: true,
          mode: "local-jdk",
          javacVersion,
          javaVersion,
        }
      : {
          supported: true,
          mode: "remote-sandbox",
          javacVersion: "OpenJDK 21 (Cloud Sandbox)",
          javaVersion: "OpenJDK 21",
          reason:
            "Local JDK is unavailable on this container; executing via remote OpenJDK 21 sandbox.",
        };
    cachedJavaRuntime = { checkedAt: Date.now(), info };
    return info;
  }

  function resolveJavaSource(rawCode: string): {
    sourceCode: string;
    fileClassName: string;
    fqcn: string;
  } {
    const hasTypeDecl = /\b(?:class|interface|enum|record)\s+[A-Za-z_][A-Za-z0-9_]*/.test(
      rawCode,
    );
    const sourceCode = hasTypeDecl
      ? rawCode
      : `public class Main {\n    public static void main(String[] args) throws Exception {\n${rawCode}\n    }\n}`;

    const pkgMatch = sourceCode.match(/^\s*package\s+([A-Za-z_][A-Za-z0-9_.]*)\s*;/m);
    const packageName = pkgMatch?.[1] ?? "";

    const publicClassMatch = sourceCode.match(
      /\bpublic\s+(?:final\s+|abstract\s+)?(?:class|record|enum)\s+([A-Za-z_][A-Za-z0-9_]*)/,
    );
    const allClassMatches = Array.from(
      sourceCode.matchAll(/\b(?:class|record|enum)\s+([A-Za-z_][A-Za-z0-9_]*)/g),
    );

    // Find which declared class owns `static void main(` when multiple classes exist
    let mainOwnerClass: string | null = null;
    const mainIdx = sourceCode.search(/\bpublic\s+static\s+void\s+main\s*\(|\bstatic\s+public\s+void\s+main\s*\(/);
    if (mainIdx !== -1) {
      for (const m of allClassMatches) {
        if ((m.index ?? 0) < mainIdx && m[1]) {
          mainOwnerClass = m[1];
        }
      }
    }

    const rawFileClass =
      publicClassMatch?.[1] ?? mainOwnerClass ?? allClassMatches[0]?.[1] ?? "Main";
    const fileClassName = /^[A-Za-z_][A-Za-z0-9_]{0,63}$/.test(rawFileClass)
      ? rawFileClass
      : "Main";

    const rawRunClass = mainOwnerClass ?? fileClassName;
    const runClassName = /^[A-Za-z_][A-Za-z0-9_]{0,63}$/.test(rawRunClass)
      ? rawRunClass
      : fileClassName;

    const fqcn = packageName ? `${packageName}.${runClassName}` : runClassName;
    return { sourceCode, fileClassName, fqcn };
  }

  async function runRemoteJavaSandbox(
    sourceCode: string,
    stdinText: string,
    maxOutBytes: number,
  ): Promise<{
    supported: boolean;
    compiled: boolean;
    exitCode: number | null;
    stdout: string;
    stderr: string;
    mode: "remote-sandbox";
    reason?: string;
  }> {
    // Wandbox saves code as prog.java, so top-level `public class Foo` must become `class Foo`
    // and any `package ...;` statement is stripped so the main class executes directly.
    const wandboxCode = sourceCode
      .replace(/^\s*package\s+[A-Za-z_][A-Za-z0-9_.]*\s*;\s*$/gm, "")
      .replace(
        /\bpublic\s+((?:final\s+|abstract\s+)?(?:class|interface|enum|record)\s+[A-Za-z_][A-Za-z0-9_]*)/g,
        "$1",
      );

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 22_000);

    try {
      const resp = await fetch("https://wandbox.org/api/compile.json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          compiler: "openjdk-jdk-21+35",
          code: wandboxCode,
          stdin: stdinText,
        }),
        signal: controller.signal,
      });

      if (!resp.ok) {
        return {
          supported: false,
          compiled: false,
          exitCode: null,
          stdout: "",
          stderr: "",
          mode: "remote-sandbox",
          reason: `Remote Java sandbox returned HTTP ${resp.status}. Please try again shortly.`,
        };
      }

      const data = (await resp.json()) as {
        status?: string;
        signal?: string;
        compiler_output?: string;
        compiler_error?: string;
        compiler_message?: string;
        program_output?: string;
        program_error?: string;
      };

      const compilerErr = (data.compiler_error || data.compiler_message || "").trim();
      const compilerOut = (data.compiler_output || "").trim();
      const programOut = (data.program_output || "").slice(0, maxOutBytes);
      const programErr = (data.program_error || "").slice(0, maxOutBytes);
      const parsedStatus = data.status !== undefined ? Number(data.status) : null;
      const exitCode = Number.isFinite(parsedStatus) ? parsedStatus : null;

      if (compilerErr && !programOut && !programErr && (exitCode === null || exitCode !== 0)) {
        return {
          supported: true,
          compiled: false,
          exitCode: 1,
          stdout: compilerOut.slice(0, maxOutBytes),
          stderr: compilerErr.slice(0, maxOutBytes),
          mode: "remote-sandbox",
        };
      }

      return {
        supported: true,
        compiled: true,
        exitCode: exitCode ?? 0,
        stdout: programOut,
        stderr: [compilerErr, programErr, data.signal ? `Terminated by signal: ${data.signal}` : ""]
          .filter(Boolean)
          .join("\n")
          .slice(0, maxOutBytes),
        mode: "remote-sandbox",
      };
    } catch (err) {
      const msg =
        err instanceof Error && err.name === "AbortError"
          ? "Remote Java sandbox request timed out. Please try again."
          : "Unable to reach the remote Java sandbox right now.";
      return {
        supported: false,
        compiled: false,
        exitCode: null,
        stdout: "",
        stderr: "",
        mode: "remote-sandbox",
        reason: msg,
      };
    } finally {
      clearTimeout(timer);
    }
  }

  app.get("/api/java/status", async (_req: Request, res: Response) => {
    const status = await detectJavaRuntime();
    return res.json(status);
  });

  app.post("/api/java/run", async (req: Request, res: Response) => {
    if (!applySandboxRateLimit(req, res)) return;

    if (!isPlainObject(req.body)) {
      return res.status(400).json({
        error: "Request body must be a JSON object.",
        code: "VALIDATION_ERROR",
      });
    }

    const code = typeof req.body.code === "string" ? req.body.code : "";
    const stdinText = typeof req.body.stdin === "string" ? req.body.stdin.slice(0, 2000) : "";

    if (!code.trim()) {
      return res.status(400).json({
        error: "Java source code cannot be empty.",
        code: "VALIDATION_ERROR",
      });
    }
    if (code.length > 12_000) {
      return res.status(400).json({
        error: "Java snippet exceeds the 12,000-character sandbox limit.",
        code: "VALIDATION_ERROR",
      });
    }

    const MAX_OUT_BYTES = 32_768;
    const { sourceCode, fileClassName, fqcn } = resolveJavaSource(code);
    const runtime = await detectJavaRuntime();

    if (runtime.mode === "remote-sandbox") {
      const remoteResult = await runRemoteJavaSandbox(sourceCode, stdinText, MAX_OUT_BYTES);
      return res.status(200).json(remoteResult);
    }

    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "java-run-"));
    const sourceFile = path.join(tempDir, `${fileClassName}.java`);

    try {
      fs.writeFileSync(sourceFile, sourceCode, { encoding: "utf8" });

      const compileResult = await new Promise<{
        ok: boolean;
        stderr: string;
        stdout: string;
      }>((resolve) => {
        execFile(
          "javac",
          ["-encoding", "UTF-8", "-d", tempDir, sourceFile],
          { cwd: tempDir, timeout: 8000, maxBuffer: MAX_OUT_BYTES * 2, windowsHide: true },
          (err, stdout, stderr) => {
            if (err) {
              resolve({
                ok: false,
                stdout: (stdout || "").slice(0, MAX_OUT_BYTES),
                stderr: (stderr || err.message || "Compilation failed.").slice(0, MAX_OUT_BYTES),
              });
              return;
            }
            resolve({
              ok: true,
              stdout: (stdout || "").slice(0, MAX_OUT_BYTES),
              stderr: (stderr || "").slice(0, MAX_OUT_BYTES),
            });
          },
        );
      });

      if (!compileResult.ok) {
        return res.status(200).json({
          supported: true,
          mode: "local-jdk",
          compiled: false,
          exitCode: 1,
          stdout: compileResult.stdout,
          stderr: compileResult.stderr,
        });
      }

      const execResult = await new Promise<{
        exitCode: number | null;
        stdout: string;
        stderr: string;
        timedOut: boolean;
      }>((resolve) => {
        const child = spawn(
          "java",
          ["-Xmx64m", "-cp", tempDir, fqcn],
          {
            cwd: tempDir,
            shell: false,
            windowsHide: true,
            env: {
              PATH: process.env.PATH ?? "/usr/local/bin:/usr/bin:/bin",
              HOME: tempDir,
              TMPDIR: tempDir,
              LANG: "C.UTF-8",
            },
            stdio: ["pipe", "pipe", "pipe"],
          },
        );

        let stdoutBuf = "";
        let stderrBuf = "";
        let timedOut = false;

        const timer = setTimeout(() => {
          timedOut = true;
          child.kill("SIGKILL");
        }, 5000);

        child.stdout.on("data", (chunk: Buffer) => {
          if (stdoutBuf.length < MAX_OUT_BYTES) {
            stdoutBuf += chunk.toString("utf8").slice(0, MAX_OUT_BYTES - stdoutBuf.length);
          }
        });
        child.stderr.on("data", (chunk: Buffer) => {
          if (stderrBuf.length < MAX_OUT_BYTES) {
            stderrBuf += chunk.toString("utf8").slice(0, MAX_OUT_BYTES - stderrBuf.length);
          }
        });

        child.on("error", (err) => {
          clearTimeout(timer);
          resolve({
            exitCode: 1,
            stdout: stdoutBuf,
            stderr: err.message,
            timedOut,
          });
        });

        child.on("close", (exitCode) => {
          clearTimeout(timer);
          if (timedOut) {
            stderrBuf = `${stderrBuf}\nExecution timed out after 5 seconds.`.trim();
          }
          resolve({ exitCode, stdout: stdoutBuf, stderr: stderrBuf, timedOut });
        });

        if (stdinText) {
          child.stdin.write(stdinText);
        }
        child.stdin.end();
      });

      return res.status(200).json({
        supported: true,
        mode: "local-jdk",
        compiled: true,
        exitCode: execResult.exitCode,
        stdout: execResult.stdout,
        stderr: execResult.stderr,
      });
    } finally {
      try {
        fs.rmSync(tempDir, { recursive: true, force: true });
      } catch {
        // Ignore temp dir cleanup error
      }
    }
  });

  // Python Runtime Inspection & Sandboxed Execution API
  interface PythonRuntimeInfo {
    supported: boolean;
    mode: "local-python" | "remote-sandbox";
    binary: string | null;
    version: string | null;
    reason?: string;
  }

  let cachedPythonRuntime: { checkedAt: number; info: PythonRuntimeInfo } | null = null;

  async function detectPythonRuntime(): Promise<PythonRuntimeInfo> {
    if (cachedPythonRuntime && Date.now() - cachedPythonRuntime.checkedAt < 60_000) {
      return cachedPythonRuntime.info;
    }
    const py3Version = await runVersionCmd("python3", ["--version"]);
    if (py3Version) {
      const info: PythonRuntimeInfo = {
        supported: true,
        mode: "local-python",
        binary: "python3",
        version: py3Version,
      };
      cachedPythonRuntime = { checkedAt: Date.now(), info };
      return info;
    }
    const pyVersion = await runVersionCmd("python", ["--version"]);
    if (pyVersion && /Python\s+3/i.test(pyVersion)) {
      const info: PythonRuntimeInfo = {
        supported: true,
        mode: "local-python",
        binary: "python",
        version: pyVersion,
      };
      cachedPythonRuntime = { checkedAt: Date.now(), info };
      return info;
    }
    const info: PythonRuntimeInfo = {
      supported: true,
      mode: "remote-sandbox",
      binary: "cpython-3.12.16",
      version: "Python 3.12 (Cloud Sandbox)",
      reason:
        "Local python3 is unavailable on this container; executing via remote Python 3.12 cloud sandbox.",
    };
    cachedPythonRuntime = { checkedAt: Date.now(), info };
    return info;
  }

  async function runRemotePythonSandbox(
    code: string,
    stdinText: string,
    maxOutBytes: number,
  ): Promise<{
    supported: boolean;
    mode: "remote-sandbox";
    exitCode: number | null;
    stdout: string;
    stderr: string;
    reason?: string;
  }> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20_000);
    try {
      const resp = await fetch("https://wandbox.org/api/compile.json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          compiler: "cpython-3.12.16",
          code,
          stdin: stdinText,
        }),
        signal: controller.signal,
      });

      if (!resp.ok) {
        return {
          supported: false,
          mode: "remote-sandbox",
          exitCode: null,
          stdout: "",
          stderr: "",
          reason: `Remote Python sandbox returned HTTP ${resp.status}. Please try again shortly.`,
        };
      }

      const data = (await resp.json()) as {
        status?: string;
        signal?: string;
        program_output?: string;
        program_error?: string;
        compiler_error?: string;
      };

      const parsedStatus = data.status !== undefined ? Number(data.status) : null;
      const exitCode = Number.isFinite(parsedStatus)
        ? parsedStatus
        : data.compiler_error || data.program_error || data.signal
          ? 1
          : 0;
      const stdout = (data.program_output || "").slice(0, maxOutBytes);
      const stderr = [
        data.compiler_error || "",
        data.program_error || "",
        data.signal ? `Terminated by signal: ${data.signal}` : "",
      ]
        .filter(Boolean)
        .join("\n")
        .slice(0, maxOutBytes);

      return {
        supported: true,
        mode: "remote-sandbox",
        exitCode,
        stdout,
        stderr,
      };
    } catch (err) {
      const msg =
        err instanceof Error && err.name === "AbortError"
          ? "Remote Python sandbox request timed out. Please try again."
          : "Unable to reach the remote Python sandbox right now.";
      return {
        supported: false,
        mode: "remote-sandbox",
        exitCode: null,
        stdout: "",
        stderr: "",
        reason: msg,
      };
    } finally {
      clearTimeout(timer);
    }
  }

  app.get("/api/python/status", async (_req: Request, res: Response) => {
    const status = await detectPythonRuntime();
    return res.json(status);
  });

  app.post("/api/python/run", async (req: Request, res: Response) => {
    if (!applySandboxRateLimit(req, res)) return;

    if (!isPlainObject(req.body)) {
      return res.status(400).json({
        error: "Request body must be a JSON object.",
        code: "VALIDATION_ERROR",
      });
    }

    const code = typeof req.body.code === "string" ? req.body.code : "";
    const stdinText = typeof req.body.stdin === "string" ? req.body.stdin.slice(0, 2000) : "";

    if (!code.trim()) {
      return res.status(400).json({
        error: "Python source code cannot be empty.",
        code: "VALIDATION_ERROR",
      });
    }
    if (code.length > 12_000) {
      return res.status(400).json({
        error: "Python snippet exceeds the 12,000-character sandbox limit.",
        code: "VALIDATION_ERROR",
      });
    }

    const MAX_OUT_BYTES = 32_768;
    const runtime = await detectPythonRuntime();
    if (runtime.mode === "remote-sandbox" || !runtime.binary) {
      const remoteResult = await runRemotePythonSandbox(code, stdinText, MAX_OUT_BYTES);
      return res.status(200).json(remoteResult);
    }

    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "py-run-"));
    const mainFile = path.join(tempDir, "main.py");

    try {
      fs.writeFileSync(mainFile, code, { encoding: "utf8" });

      const execResult = await new Promise<{
        exitCode: number | null;
        stdout: string;
        stderr: string;
        timedOut: boolean;
        spawnMissing?: boolean;
      }>((resolve) => {
        const child = spawn(
          runtime.binary as string,
          ["-I", "-B", mainFile],
          {
            cwd: tempDir,
            shell: false,
            windowsHide: true,
            env: {
              PATH: process.env.PATH ?? "/usr/local/bin:/usr/bin:/bin",
              HOME: tempDir,
              TMPDIR: tempDir,
              LANG: "C.UTF-8",
            },
            stdio: ["pipe", "pipe", "pipe"],
          },
        );

        let stdoutBuf = "";
        let stderrBuf = "";
        let timedOut = false;

        const timer = setTimeout(() => {
          timedOut = true;
          child.kill("SIGKILL");
        }, 5000);

        child.stdout.on("data", (chunk: Buffer) => {
          if (stdoutBuf.length < MAX_OUT_BYTES) {
            stdoutBuf += chunk.toString("utf8").slice(0, MAX_OUT_BYTES - stdoutBuf.length);
          }
        });
        child.stderr.on("data", (chunk: Buffer) => {
          if (stderrBuf.length < MAX_OUT_BYTES) {
            stderrBuf += chunk.toString("utf8").slice(0, MAX_OUT_BYTES - stderrBuf.length);
          }
        });

        child.on("error", (err: NodeJS.ErrnoException) => {
          clearTimeout(timer);
          resolve({
            exitCode: 1,
            stdout: stdoutBuf,
            stderr: err.message,
            timedOut,
            spawnMissing: err.code === "ENOENT",
          });
        });

        child.on("close", (exitCode) => {
          clearTimeout(timer);
          if (timedOut) {
            stderrBuf = `${stderrBuf}\nExecution timed out after 5 seconds.`.trim();
          }
          resolve({ exitCode, stdout: stdoutBuf, stderr: stderrBuf, timedOut });
        });

        if (stdinText) {
          child.stdin.write(stdinText);
        }
        child.stdin.end();
      });

      if (execResult.spawnMissing) {
        const remoteResult = await runRemotePythonSandbox(code, stdinText, MAX_OUT_BYTES);
        return res.status(200).json(remoteResult);
      }

      return res.status(200).json({
        supported: true,
        mode: "local-python",
        exitCode: execResult.exitCode,
        stdout: execResult.stdout,
        stderr: execResult.stderr,
      });
    } finally {
      try {
        fs.rmSync(tempDir, { recursive: true, force: true });
      } catch {
        // Ignore temp dir cleanup error
      }
    }
  });

  // C++ Runtime Inspection & Sandboxed Execution API
  interface CppRuntimeInfo {
    supported: boolean;
    mode: "local-cpp" | "remote-sandbox";
    compiler: string | null;
    version: string | null;
    reason?: string;
  }

  let cachedCppRuntime: { checkedAt: number; info: CppRuntimeInfo } | null = null;

  async function detectCppRuntime(): Promise<CppRuntimeInfo> {
    if (cachedCppRuntime && Date.now() - cachedCppRuntime.checkedAt < 60_000) {
      return cachedCppRuntime.info;
    }
    const gppVer = await runVersionCmd("g++", ["--version"]);
    if (gppVer) {
      const info: CppRuntimeInfo = {
        supported: true,
        mode: "local-cpp",
        compiler: "g++",
        version: gppVer,
      };
      cachedCppRuntime = { checkedAt: Date.now(), info };
      return info;
    }
    const clangVer = await runVersionCmd("clang++", ["--version"]);
    if (clangVer) {
      const info: CppRuntimeInfo = {
        supported: true,
        mode: "local-cpp",
        compiler: "clang++",
        version: clangVer,
      };
      cachedCppRuntime = { checkedAt: Date.now(), info };
      return info;
    }
    const info: CppRuntimeInfo = {
      supported: true,
      mode: "remote-sandbox",
      compiler: "gcc-13.2.0",
      version: "GCC 13.2 (Cloud Sandbox)",
      reason: "Local C++ compiler unavailable; executing via remote GCC 13.2 sandbox.",
    };
    cachedCppRuntime = { checkedAt: Date.now(), info };
    return info;
  }

  async function runRemoteCppSandbox(
    code: string,
    stdinText: string,
    maxOutBytes: number,
  ): Promise<{
    supported: boolean;
    mode: "remote-sandbox";
    compiled: boolean;
    exitCode: number | null;
    stdout: string;
    stderr: string;
    reason?: string;
  }> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 22_000);
    try {
      const resp = await fetch("https://wandbox.org/api/compile.json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          compiler: "gcc-13.2.0",
          options: "warning,gnu++17",
          code,
          stdin: stdinText,
        }),
        signal: controller.signal,
      });

      if (!resp.ok) {
        return {
          supported: false,
          mode: "remote-sandbox",
          compiled: false,
          exitCode: null,
          stdout: "",
          stderr: "",
          reason: `Remote C++ sandbox returned HTTP ${resp.status}. Please try again shortly.`,
        };
      }

      const data = (await resp.json()) as {
        status?: string;
        signal?: string;
        compiler_output?: string;
        compiler_error?: string;
        compiler_message?: string;
        program_output?: string;
        program_error?: string;
      };

      const compilerErr = (data.compiler_error || data.compiler_message || "").trim();
      const compilerOut = (data.compiler_output || "").trim();
      const programOut = (data.program_output || "").slice(0, maxOutBytes);
      const programErr = (data.program_error || "").slice(0, maxOutBytes);
      const parsedStatus = data.status !== undefined ? Number(data.status) : null;
      const exitCode = Number.isFinite(parsedStatus) ? parsedStatus : null;

      if (compilerErr && !programOut && !programErr && (exitCode === null || exitCode !== 0)) {
        return {
          supported: true,
          mode: "remote-sandbox",
          compiled: false,
          exitCode: 1,
          stdout: compilerOut.slice(0, maxOutBytes),
          stderr: compilerErr.slice(0, maxOutBytes),
        };
      }

      return {
        supported: true,
        mode: "remote-sandbox",
        compiled: true,
        exitCode: exitCode ?? 0,
        stdout: programOut,
        stderr: [compilerErr, programErr, data.signal ? `Terminated by signal: ${data.signal}` : ""]
          .filter(Boolean)
          .join("\n")
          .slice(0, maxOutBytes),
      };
    } catch (err) {
      const msg =
        err instanceof Error && err.name === "AbortError"
          ? "Remote C++ sandbox request timed out. Please try again."
          : "Unable to reach the remote C++ sandbox right now.";
      return {
        supported: false,
        mode: "remote-sandbox",
        compiled: false,
        exitCode: null,
        stdout: "",
        stderr: "",
        reason: msg,
      };
    } finally {
      clearTimeout(timer);
    }
  }

  app.get("/api/cpp/status", async (_req: Request, res: Response) => {
    const status = await detectCppRuntime();
    return res.json(status);
  });

  app.post("/api/cpp/run", async (req: Request, res: Response) => {
    if (!applySandboxRateLimit(req, res)) return;

    if (!isPlainObject(req.body)) {
      return res.status(400).json({
        error: "Request body must be a JSON object.",
        code: "VALIDATION_ERROR",
      });
    }

    const code = typeof req.body.code === "string" ? req.body.code : "";
    const stdinText = typeof req.body.stdin === "string" ? req.body.stdin.slice(0, 2000) : "";

    if (!code.trim()) {
      return res.status(400).json({
        error: "C++ source code cannot be empty.",
        code: "VALIDATION_ERROR",
      });
    }
    if (code.length > 12_000) {
      return res.status(400).json({
        error: "C++ snippet exceeds the 12,000-character sandbox limit.",
        code: "VALIDATION_ERROR",
      });
    }

    const MAX_OUT_BYTES = 32_768;
    const runtime = await detectCppRuntime();
    if (runtime.mode === "remote-sandbox" || !runtime.compiler) {
      const remoteResult = await runRemoteCppSandbox(code, stdinText, MAX_OUT_BYTES);
      return res.status(200).json(remoteResult);
    }

    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cpp-run-"));
    const sourceFile = path.join(tempDir, "main.cpp");
    const outBinary = path.join(tempDir, process.platform === "win32" ? "main.exe" : "main_bin");

    try {
      fs.writeFileSync(sourceFile, code, { encoding: "utf8" });

      const compileResult = await new Promise<{
        ok: boolean;
        stdout: string;
        stderr: string;
        spawnMissing?: boolean;
      }>((resolve) => {
        execFile(
          runtime.compiler as string,
          ["-std=c++17", "-O2", "-Wall", sourceFile, "-o", outBinary],
          {
            cwd: tempDir,
            timeout: 8000,
            maxBuffer: MAX_OUT_BYTES * 2,
            windowsHide: true,
            env: {
              PATH: process.env.PATH ?? "/usr/local/bin:/usr/bin:/bin",
              HOME: tempDir,
              TMPDIR: tempDir,
              LANG: "C.UTF-8",
            },
          },
          (err, stdout, stderr) => {
            if (err) {
              resolve({
                ok: false,
                stdout: (stdout || "").slice(0, MAX_OUT_BYTES),
                stderr: (stderr || err.message || "C++ compilation failed.").slice(0, MAX_OUT_BYTES),
                spawnMissing: (err as { code?: unknown }).code === "ENOENT",
              });
              return;
            }
            resolve({
              ok: true,
              stdout: (stdout || "").slice(0, MAX_OUT_BYTES),
              stderr: (stderr || "").slice(0, MAX_OUT_BYTES),
            });
          },
        );
      });

      if (compileResult.spawnMissing) {
        const remoteResult = await runRemoteCppSandbox(code, stdinText, MAX_OUT_BYTES);
        return res.status(200).json(remoteResult);
      }

      if (!compileResult.ok) {
        return res.status(200).json({
          supported: true,
          mode: "local-cpp",
          compiled: false,
          exitCode: 1,
          stdout: compileResult.stdout,
          stderr: compileResult.stderr,
        });
      }

      const execResult = await new Promise<{
        exitCode: number | null;
        stdout: string;
        stderr: string;
        timedOut: boolean;
      }>((resolve) => {
        const child = spawn(outBinary, [], {
          cwd: tempDir,
          shell: false,
          windowsHide: true,
          env: {
            PATH: process.env.PATH ?? "/usr/local/bin:/usr/bin:/bin",
            HOME: tempDir,
            TMPDIR: tempDir,
            LANG: "C.UTF-8",
          },
          stdio: ["pipe", "pipe", "pipe"],
        });

        let stdoutBuf = "";
        let stderrBuf = "";
        let timedOut = false;

        const timer = setTimeout(() => {
          timedOut = true;
          child.kill("SIGKILL");
        }, 5000);

        child.stdout.on("data", (chunk: Buffer) => {
          if (stdoutBuf.length < MAX_OUT_BYTES) {
            stdoutBuf += chunk.toString("utf8").slice(0, MAX_OUT_BYTES - stdoutBuf.length);
          }
        });
        child.stderr.on("data", (chunk: Buffer) => {
          if (stderrBuf.length < MAX_OUT_BYTES) {
            stderrBuf += chunk.toString("utf8").slice(0, MAX_OUT_BYTES - stderrBuf.length);
          }
        });

        child.on("error", (err) => {
          clearTimeout(timer);
          resolve({
            exitCode: 1,
            stdout: stdoutBuf,
            stderr: err.message,
            timedOut,
          });
        });

        child.on("close", (exitCode) => {
          clearTimeout(timer);
          if (timedOut) {
            stderrBuf = `${stderrBuf}\nExecution timed out after 5 seconds.`.trim();
          }
          resolve({ exitCode, stdout: stdoutBuf, stderr: stderrBuf, timedOut });
        });

        if (stdinText) {
          child.stdin.write(stdinText);
        }
        child.stdin.end();
      });

      return res.status(200).json({
        supported: true,
        mode: "local-cpp",
        compiled: true,
        exitCode: execResult.exitCode,
        stdout: execResult.stdout,
        stderr: [compileResult.stderr, execResult.stderr].filter(Boolean).join("\n").slice(0, MAX_OUT_BYTES),
      });
    } finally {
      try {
        fs.rmSync(tempDir, { recursive: true, force: true });
      } catch {
        // Ignore temp dir cleanup error
      }
    }
  });

  // JavaScript (Node.js) Runtime Inspection & Sandboxed Execution API
  interface JsRuntimeInfo {
    supported: boolean;
    mode: "local-node" | "remote-sandbox";
    binary: string | null;
    version: string | null;
    reason?: string;
  }

  let cachedJsRuntime: { checkedAt: number; info: JsRuntimeInfo } | null = null;

  async function detectJsRuntime(): Promise<JsRuntimeInfo> {
    if (cachedJsRuntime && Date.now() - cachedJsRuntime.checkedAt < 60_000) {
      return cachedJsRuntime.info;
    }
    const nodeVer = await runVersionCmd("node", ["--version"]);
    if (nodeVer) {
      const info: JsRuntimeInfo = {
        supported: true,
        mode: "local-node",
        binary: "node",
        version: `Node.js ${nodeVer}`,
      };
      cachedJsRuntime = { checkedAt: Date.now(), info };
      return info;
    }
    const info: JsRuntimeInfo = {
      supported: true,
      mode: "remote-sandbox",
      binary: "nodejs-20.17.0",
      version: "Node.js 20 (Cloud Sandbox)",
      reason: "Local Node.js unavailable; executing via remote Node.js sandbox.",
    };
    cachedJsRuntime = { checkedAt: Date.now(), info };
    return info;
  }

  async function runRemoteJsSandbox(
    code: string,
    stdinText: string,
    maxOutBytes: number,
  ): Promise<{
    supported: boolean;
    mode: "remote-sandbox";
    exitCode: number | null;
    stdout: string;
    stderr: string;
    reason?: string;
  }> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20_000);
    try {
      const resp = await fetch("https://wandbox.org/api/compile.json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          compiler: "nodejs-20.17.0",
          code,
          stdin: stdinText,
        }),
        signal: controller.signal,
      });

      if (!resp.ok) {
        return {
          supported: false,
          mode: "remote-sandbox",
          exitCode: null,
          stdout: "",
          stderr: "",
          reason: `Remote JavaScript sandbox returned HTTP ${resp.status}. Please try again shortly.`,
        };
      }

      const data = (await resp.json()) as {
        status?: string;
        signal?: string;
        program_output?: string;
        program_error?: string;
        compiler_error?: string;
      };

      const parsedStatus = data.status !== undefined ? Number(data.status) : null;
      const exitCode = Number.isFinite(parsedStatus)
        ? parsedStatus
        : data.compiler_error || data.program_error || data.signal
          ? 1
          : 0;
      const stdout = (data.program_output || "").slice(0, maxOutBytes);
      const stderr = [
        data.compiler_error || "",
        data.program_error || "",
        data.signal ? `Terminated by signal: ${data.signal}` : "",
      ]
        .filter(Boolean)
        .join("\n")
        .slice(0, maxOutBytes);

      return {
        supported: true,
        mode: "remote-sandbox",
        exitCode,
        stdout,
        stderr,
      };
    } catch (err) {
      const msg =
        err instanceof Error && err.name === "AbortError"
          ? "Remote JavaScript sandbox request timed out. Please try again."
          : "Unable to reach the remote JavaScript sandbox right now.";
      return {
        supported: false,
        mode: "remote-sandbox",
        exitCode: null,
        stdout: "",
        stderr: "",
        reason: msg,
      };
    } finally {
      clearTimeout(timer);
    }
  }

  app.get("/api/js/status", async (_req: Request, res: Response) => {
    const status = await detectJsRuntime();
    return res.json(status);
  });

  app.post("/api/js/run", async (req: Request, res: Response) => {
    if (!applySandboxRateLimit(req, res)) return;

    if (!isPlainObject(req.body)) {
      return res.status(400).json({
        error: "Request body must be a JSON object.",
        code: "VALIDATION_ERROR",
      });
    }

    const code = typeof req.body.code === "string" ? req.body.code : "";
    const stdinText = typeof req.body.stdin === "string" ? req.body.stdin.slice(0, 2000) : "";

    if (!code.trim()) {
      return res.status(400).json({
        error: "JavaScript source code cannot be empty.",
        code: "VALIDATION_ERROR",
      });
    }
    if (code.length > 12_000) {
      return res.status(400).json({
        error: "JavaScript snippet exceeds the 12,000-character sandbox limit.",
        code: "VALIDATION_ERROR",
      });
    }

    const MAX_OUT_BYTES = 32_768;
    const runtime = await detectJsRuntime();
    if (runtime.mode === "remote-sandbox" || !runtime.binary) {
      const remoteResult = await runRemoteJsSandbox(code, stdinText, MAX_OUT_BYTES);
      return res.status(200).json(remoteResult);
    }

    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "js-run-"));
    const mainFile = path.join(tempDir, "main.js");

    try {
      fs.writeFileSync(mainFile, code, { encoding: "utf8" });

      const execResult = await new Promise<{
        exitCode: number | null;
        stdout: string;
        stderr: string;
        timedOut: boolean;
        spawnMissing?: boolean;
      }>((resolve) => {
        const child = spawn(
          runtime.binary as string,
          ["--max-old-space-size=64", mainFile],
          {
            cwd: tempDir,
            shell: false,
            windowsHide: true,
            env: {
              PATH: process.env.PATH ?? "/usr/local/bin:/usr/bin:/bin",
              HOME: tempDir,
              TMPDIR: tempDir,
              LANG: "C.UTF-8",
              NO_COLOR: "1",
            },
            stdio: ["pipe", "pipe", "pipe"],
          },
        );

        let stdoutBuf = "";
        let stderrBuf = "";
        let timedOut = false;

        const timer = setTimeout(() => {
          timedOut = true;
          child.kill("SIGKILL");
        }, 5000);

        child.stdout.on("data", (chunk: Buffer) => {
          if (stdoutBuf.length < MAX_OUT_BYTES) {
            stdoutBuf += chunk.toString("utf8").slice(0, MAX_OUT_BYTES - stdoutBuf.length);
          }
        });
        child.stderr.on("data", (chunk: Buffer) => {
          if (stderrBuf.length < MAX_OUT_BYTES) {
            stderrBuf += chunk.toString("utf8").slice(0, MAX_OUT_BYTES - stderrBuf.length);
          }
        });

        child.on("error", (err: NodeJS.ErrnoException) => {
          clearTimeout(timer);
          resolve({
            exitCode: 1,
            stdout: stdoutBuf,
            stderr: err.message,
            timedOut,
            spawnMissing: err.code === "ENOENT",
          });
        });

        child.on("close", (exitCode) => {
          clearTimeout(timer);
          if (timedOut) {
            stderrBuf = `${stderrBuf}\nExecution timed out after 5 seconds.`.trim();
          }
          resolve({ exitCode, stdout: stdoutBuf, stderr: stderrBuf, timedOut });
        });

        if (stdinText) {
          child.stdin.write(stdinText);
        }
        child.stdin.end();
      });

      if (execResult.spawnMissing) {
        const remoteResult = await runRemoteJsSandbox(code, stdinText, MAX_OUT_BYTES);
        return res.status(200).json(remoteResult);
      }

      return res.status(200).json({
        supported: true,
        mode: "local-node",
        exitCode: execResult.exitCode,
        stdout: execResult.stdout,
        stderr: execResult.stderr,
      });
    } finally {
      try {
        fs.rmSync(tempDir, { recursive: true, force: true });
      } catch {
        // Ignore temp dir cleanup error
      }
    }
  });

  app.get("/api/terminal/status", async (_req: Request, res: Response) => {
    const [java, cpp, python, js] = await Promise.all([
      detectJavaRuntime(),
      detectCppRuntime(),
      detectPythonRuntime(),
      detectJsRuntime(),
    ]);
    return res.json({ java, cpp, python, js });
  });

  // POST /api/python/tutor - AI Python Tutor powered by server-side Gemini API
  const VALID_PYTHON_TUTOR_MODES = new Set([
    "explain_code",
    "debug_error",
    "explain_concept",
    "generate_example",
    "coding_hint",
    "practice_question",
    "compare_java_python",
  ]);

  app.post("/api/python/tutor", async (req: Request, res: Response) => {
    if (!applyRateLimit(req, res)) return;

    if (!isPlainObject(req.body)) {
      return res.status(400).json({
        error: "Request body must be a JSON object.",
        code: "VALIDATION_ERROR",
      });
    }

    const mode = sanitizeText(req.body.mode, 40) || "explain_concept";
    if (!VALID_PYTHON_TUTOR_MODES.has(mode)) {
      return res.status(400).json({
        error:
          "Invalid Python Tutor mode. Allowed: explain_code, debug_error, explain_concept, generate_example, coding_hint, practice_question, compare_java_python.",
        code: "VALIDATION_ERROR",
      });
    }

    const topic = sanitizeText(req.body.topic, 140) || "Python Programming";
    const question = sanitizeText(req.body.question, 800);
    const code = typeof req.body.code === "string" ? req.body.code.slice(0, 4000) : "";
    const errorText = sanitizeText(req.body.errorText, 1200);
    const difficultyRaw = sanitizeText(req.body.difficulty, 24).toLowerCase();
    const difficulty = ["beginner", "intermediate", "advanced"].includes(difficultyRaw)
      ? difficultyRaw
      : "beginner";

    if (
      (mode === "explain_code" && !code.trim()) ||
      (mode === "debug_error" && !code.trim() && !errorText) ||
      (mode === "coding_hint" && !question && !code.trim())
    ) {
      return res.status(400).json({
        error: "Please provide Python code, an error traceback, or a question for this tutor mode.",
        code: "VALIDATION_ERROR",
      });
    }

    const ai = createAiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          "Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets to use the AI Python Tutor.",
        code: "MISSING_API_KEY",
      });
    }

    const modeDirectives: Record<string, string> = {
      explain_code:
        "Explain what the student's Python code does line by line in simple, beginner-friendly English. Include a clean improved snippet if helpful.",
      debug_error:
        "Diagnose the exact Python error or traceback, explain WHY it happened, show the fixed Python code in codeSnippet, and explain how to avoid it next time.",
      explain_concept:
        "Explain this Python topic clearly from first principles using an intuitive everyday analogy, clean runnable Python code, and step-by-step trace.",
      generate_example:
        "Create a practical, runnable Python 3 example illustrating this topic clearly, along with exact expected stdout output.",
      coding_hint:
        "Provide a helpful Socratic coding hint (without giving away the complete final solution!) and a small guiding pattern.",
      practice_question:
        "Design a fresh Python coding practice challenge at the requested difficulty with sample input/output, hint steps, and starter template in codeSnippet.",
      compare_java_python:
        "Compare how this concept or algorithm is written in Python vs Java cleanly, putting Python code in codeSnippet and equivalent Java code in javaComparison.",
    };

    const prompt = [
      `Tutor Mode: ${mode}`,
      `Student Level: ${difficulty}`,
      `Topic: ${topic}`,
      question ? `Student Request / Question:\n${question}` : "",
      code.trim() ? `Python Code:\n\`\`\`python\n${code}\n\`\`\`` : "",
      errorText ? `Error / Traceback:\n${errorText}` : "",
      `Directive: ${modeDirectives[mode]}`,
    ]
      .filter(Boolean)
      .join("\n\n");

    try {
      const response = await generateContentWithFallback(ai, {
        contents: prompt,
        thinkingLevel: ThinkingLevel.MEDIUM,
        systemInstruction:
          "You are an expert, friendly Python programming tutor inside a Beginner-to-Advanced Learning Hub. Write clean Python 3.11 code, accurate outputs, and simple jargon-free explanations. In coding_hint mode, guide without spoiling the full solution.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            explanation: { type: Type.STRING },
            stepByStepBreakdown: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            codeSnippet: { type: Type.STRING },
            expectedOutput: { type: Type.STRING },
            javaComparison: { type: Type.STRING },
            bestPracticeTip: { type: Type.STRING },
            followUpQuestion: { type: Type.STRING },
          },
          required: [
            "title",
            "explanation",
            "stepByStepBreakdown",
            "codeSnippet",
            "expectedOutput",
            "bestPracticeTip",
            "followUpQuestion",
          ],
        },
      });

      const rawText = (response.text ?? "{}").trim();
      const parsed = safeParseJsonObject<{
        title?: string;
        explanation?: string;
        stepByStepBreakdown?: unknown[];
        codeSnippet?: string;
        expectedOutput?: string;
        javaComparison?: string;
        bestPracticeTip?: string;
        followUpQuestion?: string;
      }>(rawText);

      return res.json({
        mode,
        title: String(parsed.title ?? `Python Tutor · ${topic}`),
        explanation: String(parsed.explanation ?? ""),
        stepByStepBreakdown: Array.isArray(parsed.stepByStepBreakdown)
          ? parsed.stepByStepBreakdown.slice(0, 8).map(String)
          : [],
        codeSnippet: String(parsed.codeSnippet ?? ""),
        expectedOutput: String(parsed.expectedOutput ?? ""),
        javaComparison: parsed.javaComparison ? String(parsed.javaComparison) : undefined,
        bestPracticeTip: String(parsed.bestPracticeTip ?? ""),
        followUpQuestion: String(parsed.followUpQuestion ?? ""),
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      return res
        .status(mapped.status)
        .json({ error: mapped.message, code: mapped.code });
    }
  });

  // POST /api/chat - Multi-turn streaming AI Chatbot powered by @google/genai
  const VALID_CHAT_TRACKS = new Set(["general", "dsa", "java", "python", "placement"]);

  app.post("/api/chat", async (req: Request, res: Response) => {
    if (!applyRateLimit(req, res)) return;

    if (!isPlainObject(req.body)) {
      return res.status(400).json({
        error: "Request body must be a JSON object.",
        code: "VALIDATION_ERROR",
      });
    }

    const message = sanitizeText(req.body.message, 2500);
    if (!message) {
      return res.status(400).json({
        error: "Message cannot be empty.",
        code: "VALIDATION_ERROR",
      });
    }

    const trackRaw = sanitizeText(req.body.track, 24).toLowerCase();
    const track = VALID_CHAT_TRACKS.has(trackRaw) ? trackRaw : "general";
    const thinkingModeRaw = sanitizeText(req.body.thinkingMode, 16).toLowerCase();

    const needsExtraThinking =
      message.length > 220 ||
      /```|Traceback|Exception|Error:|NullPointer|SyntaxError|\b(def |public class|#include)\b|[{};]{2,}/i.test(
        message,
      ) ||
      /\b(debug|fix this|why does|time complexity|space complexity|prove|proof|dynamic programming|dijkstra|bellman|segment tree|red-black|avl|system design|optimize|step[- ]by[- ]step)\b/i.test(
        message,
      );

    const thinkingLevel =
      thinkingModeRaw === "deep"
        ? ThinkingLevel.XHIGH
        : thinkingModeRaw === "balanced"
          ? ThinkingLevel.HIGH
          : thinkingModeRaw === "fast"
            ? ThinkingLevel.LOW
            : needsExtraThinking
              ? ThinkingLevel.MEDIUM
              : ThinkingLevel.LOW;

    const activeContext = sanitizeText(req.body.activeContext, 160);
    const clientDateTime = sanitizeText(req.body.clientDateTime, 120);
    const clientTimeZone = sanitizeText(req.body.clientTimeZone, 80);

    const rawHistory = Array.isArray(req.body.history) ? req.body.history.slice(-10) : [];
    const formattedHistory: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }> = [];
    for (const item of rawHistory) {
      if (!isPlainObject(item)) continue;
      const role = item.role === "model" ? "model" : item.role === "user" ? "user" : null;
      const text = sanitizeText(item.text, 2000);
      if (!role || !text) continue;

      if (formattedHistory.length === 0 && role === "model") {
        continue;
      }
      const prev = formattedHistory[formattedHistory.length - 1];
      if (prev && prev.role === role) {
        prev.parts[0].text = `${prev.parts[0].text}\n\n${text}`.slice(0, 2000);
      } else {
        formattedHistory.push({ role, parts: [{ text }] });
      }
    }

    let effectiveMessage = message;
    if (formattedHistory.length > 0 && formattedHistory[formattedHistory.length - 1].role === "user") {
      const danglingUser = formattedHistory.pop();
      const prevText = danglingUser?.parts[0]?.text?.trim();
      if (prevText && prevText !== message) {
        effectiveMessage = `${prevText}\n\n${message}`.slice(0, 4000);
      }
    }

    const ai = createAiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          "Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets to use the AI Chatbot.",
        code: "MISSING_API_KEY",
      });
    }

    const trackInstructions: Record<string, string> = {
      general:
        "You are a fast, deeply knowledgeable AI assistant inside DSA Learning Hub, an interactive DSA, Java, C++, Python, and JavaScript learning platform. Reason carefully through coding, debugging, math, and computer science questions, catching edge cases and answering clearly.",
      dsa:
        "You are an expert Data Structures & Algorithms mentor. Reason through invariants, edge cases, and time/space complexity clearly, breaking solutions down step by step with clean Java, C++, or Python snippets when helpful.",
      java:
        "You are an expert Java & Spring Boot mentor covering Beginner to Advanced Java (OOP, Collections, Streams, Concurrency, JVM) and Spring Boot 4.2 / Java 25 (IoC, MVC, Data JPA, Security, Testing, Virtual Threads). Provide clean, verified examples and catch subtle pitfalls.",
      python:
        "You are an expert Python 3 programming mentor covering Beginner to Advanced Python (Data types, OOP, Decorators, Asyncio, FastAPI/Django, NumPy/Pandas). Provide clean Python 3.11+ examples and catch edge cases.",
      placement:
        "You are a technical interview & placement coach for product and service companies. Help with optimal DSA patterns, MCQ reasoning, system design basics, edge-case analysis, and crisp interview answers.",
    };

    const developerContext = [
      "Platform Identity & Developer Knowledge:",
      "- This learning platform (DSA Learning Hub) was created and developed by Vishal (@vishal).",
      "- Built-in modules created by Vishal include: DSA Learning Notes, Logic Building Questions (280 challenges), Coding Problems (128 company-tagged problems), Java Full Course & Playground, Python Full Course & Playground, Spring Boot Full Course (20 chapters on Boot 4.2 & Java 25), Multi-Language Code Terminal (Java, C++ 17, Python 3, JavaScript with Blank mode, Save/Load programs, and Shortcut Suggestions across desktop and mobile), Placement Prep MCQs (1,600 questions), AI Study Chatbot, and Private User Feedback.",
      "- Verified contact channels for Vishal: Email vishalkr3r@gmail.com, Instagram @vishalsah__ (https://www.instagram.com/vishalsah__/), and the in-app Contact / Feedback section (which sends private feedback to Vishal / Admins).",
      "- If asked who developed, built, or made this website/app or asked about Vishal, answer warmly and accurately using these facts and share how to contact him. Do NOT invent unverified personal details (such as university, city, age, or employer); if asked for details not listed here, explain that only his developer and contact details are available and suggest reaching out via email, Instagram, or the Contact / Feedback form.",
    ].join(" ");

    const serverNow = new Date();
    const liveTimeContext = [
      "Date & Time Context:",
      clientDateTime
        ? `User's current local date & time${clientTimeZone ? ` (${clientTimeZone})` : ""}: ${clientDateTime}.`
        : "",
      `Server UTC date & time: ${serverNow.toUTCString()}.`,
    ]
      .filter(Boolean)
      .join(" ");

    const systemInstruction = [
      trackInstructions[track],
      developerContext,
      liveTimeContext,
      activeContext ? `The student is currently viewing: ${activeContext}.` : "",
      "Start answering directly without filler intros. Use clean markdown formatting with fenced code blocks (e.g. ```java or ```python) when showing code. Keep explanations crisp, accurate, and easy to scan.",
    ]
      .filter(Boolean)
      .join(" ");

    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders?.();

    let clientClosed = false;
    res.on("close", () => {
      if (!res.writableEnded) {
        clientClosed = true;
      }
    });

    const writeEvent = (payload: Record<string, unknown>) => {
      if (!clientClosed && !res.destroyed && !res.writableEnded) {
        res.write(`data: ${JSON.stringify(payload)}\n\n`);
      }
    };

    writeEvent({ type: "status", thinkingLevel });

    try {
      syncCooldownsWithApiKey();
      const now = Date.now();
      const modelsToTry =
        now < primaryModelCooldownUntil
          ? [FALLBACK_TEXT_MODEL]
          : [PRIMARY_TEXT_MODEL, FALLBACK_TEXT_MODEL];

      let streamedAny = false;
      let finalError: unknown = null;

      for (const model of modelsToTry) {
        if (streamedAny || clientClosed) break;
        try {
          const thinkingConfig = buildThinkingConfigForModel(model, thinkingLevel);
          const chat = ai.chats.create({
            model,
            history: formattedHistory,
            config: {
              ...(thinkingConfig ? { thinkingConfig } : {}),
              systemInstruction,
            },
          });
          const stream = await withRetry(() =>
            chat.sendMessageStream({ message: effectiveMessage }),
          );
          for await (const chunk of stream) {
            if (clientClosed || res.destroyed || res.writableEnded) {
              break;
            }
            const delta = chunk.text ?? "";
            if (delta) {
              streamedAny = true;
              writeEvent({ type: "chunk", text: delta });
            }
          }
          finalError = null;
          break;
        } catch (err) {
          if (clientClosed) break;
          finalError = err;
          if (model === PRIMARY_TEXT_MODEL && isQuotaOrRateError(err)) {
            primaryModelCooldownUntil =
              Date.now() + (isDailyQuotaExhausted(err) ? 10 * 60_000 : 45_000);
            continue;
          }
          const status = (err as { status?: number })?.status;
          if (model === PRIMARY_TEXT_MODEL && status === 503) {
            continue;
          }
          throw err;
        }
      }

      if (!clientClosed && !streamedAny && finalError) {
        throw finalError;
      }

      if (!clientClosed) {
        writeEvent({ type: "done" });
      }
      if (!res.writableEnded) {
        res.end();
      }
    } catch (err) {
      if (!clientClosed) {
        const mapped = mapGeminiError(err);
        writeEvent({ type: "error", error: mapped.message, code: mapped.code });
      }
      if (!res.writableEnded) {
        res.end();
      }
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build artifacts not found. Run npm run build first.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`DSA Visualizer server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
