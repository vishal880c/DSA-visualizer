import "dotenv/config";
import express, { type Request, type Response } from "express";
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

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient =
        status === 429 ||
        status === 503 ||
        /RESOURCE_EXHAUSTED|UNAVAILABLE|503/i.test(msg);
      if (!isTransient || attempt === maxRetries) {
        throw err;
      }
      const delayMs = 600 * Math.pow(2, attempt);
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  throw lastError;
}

function mapGeminiError(err: unknown): { status: number; message: string; code: string } {
  const status = (err as { status?: number })?.status;
  const rawMessage = err instanceof Error ? err.message : String(err);

  if (status === 429 || /RESOURCE_EXHAUSTED|quota|rate/i.test(rawMessage)) {
    return {
      status: 429,
      code: "RATE_LIMIT",
      message:
        "Gemini API rate limit or quota reached. Please wait a few seconds and try again, or verify your API key quota in Settings > Secrets.",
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
  return {
    status: 500,
    code: "GEMINI_ERROR",
    message: "Unable to generate AI response right now. Please try again shortly.",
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

async function startServer() {
  const app = express();
  app.set("trust proxy", true);
  app.use(express.json({ limit: "256kb" }));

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
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: `Task Mode: ${mode}\nInstruction: ${modeInstructions[mode]}\n\nContext:\n${contextBlock}`,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            systemInstruction:
              "You are a friendly, accurate computer science tutor inside a 3D DSA Visualizer. Use beginner-friendly, jargon-free English while staying technically exact. When mode is 'hint', NEVER reveal the direct final answer—only give a helpful nudge. Keep each section concise (2-4 sentences).",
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
          },
        }),
      );

      const rawText = (response.text ?? "{}").trim();
      const parsed = JSON.parse(rawText);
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
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: prompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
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
          },
        }),
      );

      const rawText = (response.text ?? "{}").trim();
      const parsed = JSON.parse(rawText);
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
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: prompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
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
          },
        }),
      );

      const rawText = (response.text ?? "{}").trim();
      const parsed = JSON.parse(rawText);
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

      const compilerErr = (data.compiler_error || "").trim();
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
    if (!applyRateLimit(req, res)) return;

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
          { cwd: tempDir, shell: false, windowsHide: true, stdio: ["pipe", "pipe", "pipe"] },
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
        binary: "python",
        version: pyVersion,
      };
      cachedPythonRuntime = { checkedAt: Date.now(), info };
      return info;
    }
    const info: PythonRuntimeInfo = {
      supported: false,
      binary: null,
      version: null,
      reason:
        "Live Python execution is unavailable because python3 is not installed on this host container.",
    };
    cachedPythonRuntime = { checkedAt: Date.now(), info };
    return info;
  }

  app.get("/api/python/status", async (_req: Request, res: Response) => {
    const status = await detectPythonRuntime();
    return res.json(status);
  });

  app.post("/api/python/run", async (req: Request, res: Response) => {
    if (!applyRateLimit(req, res)) return;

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

    const runtime = await detectPythonRuntime();
    if (!runtime.supported || !runtime.binary) {
      return res.status(200).json({
        supported: false,
        exitCode: null,
        stdout: "",
        stderr: "",
        reason: runtime.reason,
      });
    }

    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "py-run-"));
    const mainFile = path.join(tempDir, "main.py");
    const MAX_OUT_BYTES = 32_768;

    try {
      fs.writeFileSync(mainFile, code, { encoding: "utf8" });

      const execResult = await new Promise<{
        exitCode: number | null;
        stdout: string;
        stderr: string;
        timedOut: boolean;
      }>((resolve) => {
        const child = spawn(
          runtime.binary as string,
          ["-I", "-B", mainFile],
          {
            cwd: tempDir,
            shell: false,
            windowsHide: true,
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
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: prompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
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
          },
        }),
      );

      const rawText = (response.text ?? "{}").trim();
      const parsed = JSON.parse(rawText);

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
    const activeContext = sanitizeText(req.body.activeContext, 160);

    const rawHistory = Array.isArray(req.body.history) ? req.body.history.slice(-16) : [];
    const formattedHistory: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }> = [];
    for (const item of rawHistory) {
      if (!isPlainObject(item)) continue;
      const role = item.role === "model" ? "model" : item.role === "user" ? "user" : null;
      const text = sanitizeText(item.text, 2000);
      if (role && text) {
        formattedHistory.push({ role, parts: [{ text }] });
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
        "You are a helpful, clear AI assistant inside a DSA, Java, and Python Learning Hub. Answer programming, computer science, debugging, and general learning questions accurately and concisely.",
      dsa:
        "You are an expert Data Structures & Algorithms mentor. Break down problems step by step, explain time/space complexity clearly, and show clean Java and Python snippets when helpful.",
      java:
        "You are an expert Java programming mentor covering Beginner to Advanced Java (OOP, Collections, Streams, Concurrency, JVM, Spring Boot). Provide clean runnable Java 17+ examples.",
      python:
        "You are an expert Python 3 programming mentor covering Beginner to Advanced Python (Data types, OOP, Decorators, Asyncio, FastAPI/Django, NumPy/Pandas). Provide clean Python 3.11 examples.",
      placement:
        "You are a technical interview & placement coach for product and service companies. Help with DSA patterns, MCQ reasoning, system design basics, and crisp interview answers.",
    };

    const systemInstruction = [
      trackInstructions[track],
      activeContext ? `The student is currently viewing: ${activeContext}.` : "",
      "Use clean markdown formatting with fenced code blocks (e.g. ```java or ```python) when showing code. Keep explanations beginner-friendly, structured, and accurate.",
    ]
      .filter(Boolean)
      .join(" ");

    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();

    const writeEvent = (payload: Record<string, unknown>) => {
      if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify(payload)}\n\n`);
      }
    };

    try {
      const chat = ai.chats.create({
        model: "gemini-4-hydrogen",
        history: formattedHistory,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction,
        },
      });

      const stream = await withRetry(() => chat.sendMessageStream({ message }));
      for await (const chunk of stream) {
        const delta = chunk.text ?? "";
        if (delta) {
          writeEvent({ type: "chunk", text: delta });
        }
      }
      writeEvent({ type: "done" });
      if (!res.writableEnded) {
        res.end();
      }
    } catch (err) {
      const mapped = mapGeminiError(err);
      writeEvent({ type: "error", error: mapped.message, code: mapped.code });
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
