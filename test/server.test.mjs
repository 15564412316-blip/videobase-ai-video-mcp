import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SERVER_PATH = path.resolve(__dirname, "..", "src", "index.mjs");

function runRpcSequence(messages) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [SERVER_PATH], {
      env: { ...process.env, VIDEOBASE_MCP_OFFLINE: "1" },
      stdio: ["pipe", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => (stdout += d.toString("utf8")));
    child.stderr.on("data", (d) => (stderr += d.toString("utf8")));
    child.on("error", reject);
    child.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(`Server exited with ${code}: ${stderr}`));
        return;
      }
      const parsed = stdout
        .trim()
        .split("\n")
        .filter(Boolean)
        .map((line) => JSON.parse(line));
      resolve(parsed);
    });

    for (const msg of messages) {
      child.stdin.write(`${JSON.stringify(msg)}\n`);
    }
    child.stdin.end();
  });
}

test("MCP initialize, tools/list, and all 4 tool calls work cleanly", async () => {
  const responses = await runRpcSequence([
    { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2024-11-05" } },
    { jsonrpc: "2.0", id: 2, method: "tools/list", params: {} },
    {
      jsonrpc: "2.0",
      id: 3,
      method: "tools/call",
      params: {
        name: "estimate_ai_video_cost",
        arguments: { resolution: "720p", durationSec: 4, audio: false, clipsCount: 3, limit: 3 },
      },
    },
    {
      jsonrpc: "2.0",
      id: 4,
      method: "tools/call",
      params: { name: "compare_ai_video_platforms", arguments: {} },
    },
    {
      jsonrpc: "2.0",
      id: 5,
      method: "tools/call",
      params: { name: "list_ai_video_model_releases", arguments: { vendor: "Google", limit: 3 } },
    },
    {
      jsonrpc: "2.0",
      id: 6,
      method: "tools/call",
      params: {
        name: "build_camera_physics_prompt",
        arguments: {
          subject: "amber glass cold-brew bottle on wet slate",
          action: "condensation bead rolls slowly down the glass while steam drifts behind",
          cameraMove: "slow 10-degree orbital pan",
          aspectRatio: "9:16",
        },
      },
    },
  ]);

  assert.equal(responses.length, 6);
  assert.equal(responses[0].result.serverInfo.name, "videobase-ai-video-mcp");
  assert.equal(responses[1].result.tools.length, 4);

  const cost = JSON.parse(responses[2].result.content[0].text);
  assert.equal(cost.policies.welcomeCredits, 0);
  assert.ok(cost.results.length > 0);
  assert.equal(cost.results[0].modelSlug, "veo-3-1-lite");
  assert.equal(cost.results[0].creditsPerClip, 55);
  assert.equal(cost.results[0].totalCreditsForClips, 165);

  const platforms = JSON.parse(responses[3].result.content[0].text);
  assert.ok(platforms.platformsCount >= 5);

  const releases = JSON.parse(responses[4].result.content[0].text);
  assert.ok(releases.modelMatrix.length >= 1);

  const promptRes = JSON.parse(responses[5].result.content[0].text);
  assert.match(promptRes.prompt, /9:16/);
  assert.match(promptRes.guideUrl, /videobase\.app\/image-to-video-prompt-guide/);
});
