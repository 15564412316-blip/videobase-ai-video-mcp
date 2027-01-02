#!/usr/bin/env node
/**
 * VideoBase AI Video Pricing, Releases & Motion Prompt MCP Server (stdio JSON-RPC 2.0)
 * Zero external dependencies — runs on Node.js >= 18.
 * Fetches live CC BY 4.0 datasets from https://videobase.app/data/ with local offline fallback.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "..", "data");

const PRICING_URL = "https://videobase.app/data/ai-video-pricing-benchmark.json";
const RELEASES_URL = "https://videobase.app/data/ai-video-model-releases.json";
const CACHE_TTL_MS = 10 * 60 * 1000;

const cache = {
  pricing: { data: null, fetchedAt: 0 },
  releases: { data: null, fetchedAt: 0 },
};

function readLocalFallback(filename) {
  const fullPath = path.join(DATA_DIR, filename);
  return JSON.parse(fs.readFileSync(fullPath, "utf8"));
}

async function loadDataset(kind) {
  const now = Date.now();
  const entry = cache[kind];
  if (entry.data && now - entry.fetchedAt < CACHE_TTL_MS) {
    return entry.data;
  }

  const url = kind === "pricing" ? PRICING_URL : RELEASES_URL;
  const fallbackFile =
    kind === "pricing"
      ? "ai-video-pricing-benchmark.json"
      : "ai-video-model-releases.json";

  if (process.env.VIDEOBASE_MCP_OFFLINE !== "1") {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 5000);
      const res = await fetch(url, {
        headers: { accept: "application/json", "user-agent": "videobase-ai-video-mcp/1.0.0" },
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        const json = await res.json();
        entry.data = json;
        entry.fetchedAt = now;
        return json;
      }
    } catch {
      // Fall back to bundled CC BY 4.0 snapshot below.
    }
  }

  const fallback = readLocalFallback(fallbackFile);
  entry.data = fallback;
  entry.fetchedAt = now;
  return fallback;
}

const TOOLS = [
  {
    name: "estimate_ai_video_cost",
    description:
      "Estimate per-clip and per-second USD and credit cost across 270 verified AI video configurations across 14 live engines (Gemini Omni Flash 1.1, Veo 3.1 Lite, Luma Ray 3.2, Kling 4.5, Seedance 2.6 + Flash, PixVerse V6 Max, Wan 3.0 Prime, MiniMax H3 Max Turbo, etc.). Includes realistic retake budget (1x–3x).",
    inputSchema: {
      type: "object",
      properties: {
        model: {
          type: "string",
          description:
            "Optional model slug or partial name (e.g. 'veo-3-1-lite', 'kling-4-0', 'minimax', 'wan', 'happywan', 'seedance').",
        },
        mode: {
          type: "string",
          enum: ["text-to-video", "image-to-video"],
          description: "Optional generation mode filter.",
        },
        resolution: {
          type: "string",
          enum: ["480p", "720p", "1080p"],
          description: "Optional output resolution filter.",
        },
        durationSec: {
          type: "number",
          description: "Optional clip length in seconds (e.g. 4, 5, 6, 8, 10).",
        },
        audio: {
          type: "boolean",
          description: "Optional native audio filter (true = with audio, false = silent).",
        },
        liveOnly: {
          type: "boolean",
          description: "If true (default), only return currently live production engines.",
          default: true,
        },
        clipsCount: {
          type: "number",
          description: "Number of final clips or takes to budget (default 1; use 3 for typical 3x retake budget).",
          default: 1,
        },
        limit: {
          type: "number",
          description: "Max matching configurations to return (default 8, max 25).",
          default: 8,
        },
      },
    },
  },
  {
    name: "compare_ai_video_platforms",
    description:
      "Compare 2026 US public AI video per-second pricing, billing models (monthly subscription vs one-time non-expiring packs vs direct API), and credit expiry rules across major platforms.",
    inputSchema: {
      type: "object",
      properties: {
        billingModel: {
          type: "string",
          description: "Optional filter by billing model substring (e.g. 'subscription', 'one-time', 'api').",
        },
      },
    },
  },
  {
    name: "list_ai_video_model_releases",
    description:
      "Query the verified AI video model release, pricing change, and retirement ledger across 14 live video engines (Gemini Omni Flash 1.1, Veo 3.1 Lite, Luma Ray 3.2, Kling 4.5, Seedance 2.6 + Flash, PixVerse V6 Max, Wan 3.0 Prime, MiniMax H3 Max Turbo, and OpenAI Sora discontinuation milestones).",
    inputSchema: {
      type: "object",
      properties: {
        vendor: {
          type: "string",
          description: "Optional vendor filter (e.g. 'Google', 'Alibaba', 'MiniMax', 'Kuaishou', 'ByteDance', 'OpenAI').",
        },
        status: {
          type: "string",
          description: "Optional model status filter ('live', 'beta_preview', 'retired').",
        },
        limit: {
          type: "number",
          description: "Max changelog entries to return (default 8).",
          default: 8,
        },
      },
    },
  },
  {
    name: "build_camera_physics_prompt",
    description:
      "Structure a clean Image-to-Video or Text-to-Video motion prompt with single-axis camera movement, physical secondary motion, lighting continuity, and aspect-ratio guidance to reduce morphing and retakes.",
    inputSchema: {
      type: "object",
      properties: {
        subject: {
          type: "string",
          description: "Main subject or product to preserve (e.g. 'matte copper wireless headphones on travertine stone').",
        },
        action: {
          type: "string",
          description: "Primary physical motion (e.g. 'soft water ripples expand outward while warm studio reflection glides across the brushed metal').",
        },
        cameraMove: {
          type: "string",
          description: "Single-axis camera move (e.g. 'slow 15-degree clockwise orbit', 'steady macro push-in', 'locked tripod').",
          default: "slow steady macro push-in",
        },
        aspectRatio: {
          type: "string",
          enum: ["16:9", "9:16", "1:1"],
          default: "16:9",
        },
        lighting: {
          type: "string",
          description: "Lighting and texture continuity cue.",
          default: "soft directional studio key light with crisp specular highlights and zero flicker",
        },
      },
      required: ["subject", "action"],
    },
  },
];

async function handleToolCall(name, args = {}) {
  if (name === "estimate_ai_video_cost") {
    const dataset = await loadDataset("pricing");
    const liveOnly = args.liveOnly !== false;
    const clipsCount = Math.max(1, Number(args.clipsCount || 1));
    const limit = Math.min(25, Math.max(1, Number(args.limit || 8)));
    const modelQuery = (args.model || "").trim().toLowerCase();

    let matches = (dataset.videobaseTiers || []).filter((t) => {
      if (liveOnly && t.status !== "live") return false;
      if (modelQuery) {
        const hay = `${t.modelSlug} ${t.modelName} ${t.vendor}`.toLowerCase();
        if (!hay.includes(modelQuery)) return false;
      }
      if (args.mode && t.mode !== args.mode) return false;
      if (args.resolution && t.resolution !== args.resolution) return false;
      if (typeof args.durationSec === "number" && t.durationSec !== args.durationSec) return false;
      if (typeof args.audio === "boolean" && Boolean(t.audio) !== args.audio) return false;
      return true;
    });

    matches.sort((a, b) => a.usdPerSecPro - b.usdPerSecPro || a.credits - b.credits);
    const sliced = matches.slice(0, limit).map((t) => ({
      modelName: t.modelName,
      modelSlug: t.modelSlug,
      vendor: t.vendor,
      status: t.status,
      mode: t.mode,
      resolution: t.resolution,
      durationSec: t.durationSec,
      audio: t.audio,
      supportsLastFrame: t.supportsLastFrame,
      creditsPerClip: t.credits,
      usdStarterPerClip: t.usdStarter,
      usdProPerClip: t.usdPro,
      usdPerSecStarter: t.usdPerSecStarter,
      usdPerSecPro: t.usdPerSecPro,
      totalCreditsForClips: t.credits * clipsCount,
      totalUsdStarter: Number((t.usdStarter * clipsCount).toFixed(2)),
      totalUsdPro: Number((t.usdPro * clipsCount).toFixed(2)),
      modelUrl: t.modelUrl,
    }));

    return {
      asOf: dataset.meta?.asOf,
      license: dataset.meta?.license,
      sourceUrl: "https://videobase.app/ai-video-cost-calculator/",
      clipsCount,
      totalMatchingConfigs: matches.length,
      packs: dataset.packs,
      policies: {
        welcomeCredits: dataset.policies?.welcomeCredits ?? 0,
        failedRenderAutoRefund: dataset.policies?.failedRenderAutoRefund ?? true,
        liveVideoModelCount: dataset.policies?.liveVideoModelCount ?? 14,
      },
      results: sliced,
    };
  }

  if (name === "compare_ai_video_platforms") {
    const dataset = await loadDataset("pricing");
    const q = (args.billingModel || "").trim().toLowerCase();
    const rows = (dataset.competitorBenchmarks || []).filter((c) =>
      q ? `${c.billingModel} ${c.name} ${c.planLabel}`.toLowerCase().includes(q) : true
    );
    return {
      asOf: dataset.meta?.asOf,
      license: dataset.meta?.license,
      sourceUrl: "https://videobase.app/ai-video-cost-calculator/",
      platformsCount: rows.length,
      platforms: rows,
    };
  }

  if (name === "list_ai_video_model_releases") {
    const dataset = await loadDataset("releases");
    const vendorQ = (args.vendor || "").trim().toLowerCase();
    const statusQ = (args.status || "").trim().toLowerCase();
    const limit = Math.min(25, Math.max(1, Number(args.limit || 8)));

    const matrix = (dataset.modelMatrix || []).filter((m) => {
      if (vendorQ && !`${m.vendor} ${m.modelName}`.toLowerCase().includes(vendorQ)) return false;
      if (statusQ && (m.status || "").toLowerCase() !== statusQ) return false;
      return true;
    });

    const entries = (dataset.entries || [])
      .filter((e) => {
        if (vendorQ && !`${e.vendor} ${e.modelName}`.toLowerCase().includes(vendorQ)) return false;
        return true;
      })
      .slice(0, limit);

    return {
      asOf: dataset.meta?.asOf,
      staleAt: dataset.meta?.staleAt,
      license: dataset.meta?.license,
      sourceUrl: "https://videobase.app/ai-video-model-releases/",
      lowestLiveHd: dataset.lowestLiveHd,
      modelMatrix: matrix,
      recentEntries: entries,
    };
  }

  if (name === "build_camera_physics_prompt") {
    const subject = String(args.subject || "").trim();
    const action = String(args.action || "").trim();
    if (!subject || !action) {
      throw new Error("Both 'subject' and 'action' are required.");
    }
    const cameraMove = String(args.cameraMove || "slow steady macro push-in").trim();
    const aspectRatio = String(args.aspectRatio || "16:9").trim();
    const lighting = String(
      args.lighting || "soft directional studio key light with crisp specular highlights and zero flicker"
    ).trim();

    const prompt = [
      `Preserve exact geometry, label typography, and proportions of ${subject}.`,
      `Motion: ${action}.`,
      `Camera: ${cameraMove} framed for ${aspectRatio}, smooth 24fps optical motion blur, no sudden cuts or zoom-pan conflict.`,
      `Lighting & Physics: ${lighting}; physically grounded reflections and shadows with stable background depth.`,
    ].join(" ");

    return {
      prompt,
      aspectRatio,
      recommendedWorkflow:
        aspectRatio === "9:16"
          ? "Generate a native 9:16 FLUX keyframe (5 cr) first, then run Image-to-Video on Veo 3.1 Lite (55 cr / 4s 720p) or Kling 4.0 / Wan 3.0 Prime to lock vertical framing."
          : "Lock a crisp first frame (or start+end keyframes for controlled transitions) before running Image-to-Video; use Veo 3.1 Lite (55 cr) for fast lighting tests before higher-tier final passes.",
      guideUrl: "https://videobase.app/image-to-video-prompt-guide/",
      costCalculatorUrl: "https://videobase.app/ai-video-cost-calculator/",
    };
  }

  throw new Error(`Unknown tool: ${name}`);
}

// Stdio transport supporting both Content-Length framed messages (LSP/MCP standard) and newline-delimited JSON.
let buffer = Buffer.alloc(0);
let useContentLengthFraming = false;

function sendMessage(payload) {
  const json = JSON.stringify(payload);
  if (useContentLengthFraming) {
    const byteLen = Buffer.byteLength(json, "utf8");
    process.stdout.write(`Content-Length: ${byteLen}\r\n\r\n${json}`);
  } else {
    process.stdout.write(`${json}\n`);
  }
}

async function processRequest(msg) {
  if (!msg || typeof msg !== "object") return;
  const { id, method, params } = msg;

  // Notifications have no id and expect no response.
  if (method === "notifications/initialized" || method === "initialized") {
    return;
  }

  try {
    if (method === "initialize") {
      sendMessage({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: params?.protocolVersion || "2024-11-05",
          capabilities: { tools: {} },
          serverInfo: {
            name: "videobase-ai-video-mcp",
            version: "1.0.0",
          },
        },
      });
      return;
    }

    if (method === "ping") {
      sendMessage({ jsonrpc: "2.0", id, result: {} });
      return;
    }

    if (method === "tools/list") {
      sendMessage({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
      return;
    }

    if (method === "tools/call") {
      const toolName = params?.name;
      const toolArgs = params?.arguments || {};
      const result = await handleToolCall(toolName, toolArgs);
      sendMessage({
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        },
      });
      return;
    }

    if (id !== undefined) {
      sendMessage({
        jsonrpc: "2.0",
        id,
        error: { code: -32601, message: `Method not found: ${method}` },
      });
    }
  } catch (err) {
    if (id !== undefined) {
      sendMessage({
        jsonrpc: "2.0",
        id,
        error: { code: -32000, message: err instanceof Error ? err.message : String(err) },
      });
    }
  }
}

let requestQueue = Promise.resolve();

function enqueueRequest(msg) {
  requestQueue = requestQueue.then(() => processRequest(msg)).catch(() => {});
}

function drainBuffer() {
  while (buffer.length > 0) {
    const strPreview = buffer.slice(0, Math.min(buffer.length, 64)).toString("utf8");
    if (/^Content-Length:/i.test(strPreview)) {
      useContentLengthFraming = true;
      const headerEnd = buffer.indexOf("\r\n\r\n");
      if (headerEnd === -1) return;
      const headerText = buffer.slice(0, headerEnd).toString("utf8");
      const m = headerText.match(/Content-Length:\s*(\d+)/i);
      if (!m) {
        buffer = buffer.slice(headerEnd + 4);
        continue;
      }
      const len = Number(m[1]);
      const bodyStart = headerEnd + 4;
      if (buffer.length < bodyStart + len) return;
      const body = buffer.slice(bodyStart, bodyStart + len).toString("utf8");
      buffer = buffer.slice(bodyStart + len);
      try {
        enqueueRequest(JSON.parse(body));
      } catch {
        // Ignore malformed frame.
      }
    } else {
      const nl = buffer.indexOf("\n");
      if (nl === -1) return;
      const line = buffer.slice(0, nl).toString("utf8").trim();
      buffer = buffer.slice(nl + 1);
      if (!line) continue;
      try {
        enqueueRequest(JSON.parse(line));
      } catch {
        // Ignore malformed line.
      }
    }
  }
}

process.stdin.on("data", (chunk) => {
  buffer = Buffer.concat([buffer, chunk]);
  drainBuffer();
});

process.stdin.on("end", () => {
  requestQueue.finally(() => process.exit(0));
});

process.stdin.resume();
