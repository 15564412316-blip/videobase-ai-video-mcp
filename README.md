# VideoBase AI Video Pricing & Model Releases MCP Server + Agent Skill

An open-source, zero-dependency **Model Context Protocol (MCP) server** and **Agent Skill** for budgeting AI video generation across **14 live video engines** and **270 verified configurations**, comparing US per-second pricing across major platforms, querying verified model release/retirement dates, and structuring stable Image-to-Video camera-physics prompts.

Powered by [VideoBase](https://videobase.app/)'s live **CC BY 4.0** public datasets:
- Interactive Cost Calculator: https://videobase.app/ai-video-cost-calculator
- Live Model Release & Pricing Tracker: https://videobase.app/ai-video-model-releases
- Free Browser-Local AI Storyboard Generator: https://videobase.app/tools/ai-storyboard-generator
- Kling Motion Control & Dance Transfer: https://videobase.app/ai-dance-generator
- Image-to-Video Camera-Physics Prompt Guide: https://videobase.app/image-to-video-prompt-guide
- Raw JSON / CSV Feeds:
  - `https://videobase.app/data/ai-video-pricing-benchmark.json` / `.csv`
  - `https://videobase.app/data/ai-video-model-releases.json` / `.csv`

## Tools Included

| Tool | What It Does |
|---|---|
| `estimate_ai_video_cost` | Filters 270 verified configurations across 14 live AI video engines (`Gemini Omni Flash 1.1`, `Veo 3.1 Lite`, `Luma Ray 3.2`, `Kling 4.5`, `Seedance 2.6` + Flash, `PixVerse V6 Max`, `Wan 3.0 Prime`, `MiniMax H3 Max Turbo`, etc.), returning per-clip credits, Starter/Pro USD, per-second USD, and retake-adjusted totals (`clipsCount`). |
| `compare_ai_video_platforms` | Compares public US pricing, normalized USD/second, and credit expiry rules across major AI video platforms (`VideoBase`, `Runway`, `Higgsfield AI`, `Pollo AI`, `fal.ai`, etc.). |
| `list_ai_video_model_releases` | Queries verified release, pricing, and retirement milestones (including OpenAI Sora web/app April 26, 2026 & API September 24, 2026 sunsets). |
| `build_camera_physics_prompt` | Generates a structured single-axis camera-physics motion prompt with subject lock, aspect-ratio guidance (`16:9` / `9:16` / `1:1`), and lighting continuity cues. |

## Quick Start (MCP Server)

Requires Node.js `>= 18` (zero third-party runtime dependencies).

```bash
git clone https://github.com/15564412316-blip/videobase-ai-video-mcp.git
cd videobase-ai-video-mcp
npm test
node src/index.mjs
```

### Claude Code / Cursor / Antigravity MCP Config

```json
{
  "mcpServers": {
    "videobase-ai-video": {
      "command": "node",
      "args": ["/absolute/path/to/videobase-ai-video-mcp/src/index.mjs"]
    }
  }
}
```

Set `VIDEOBASE_MCP_OFFLINE=1` to run purely against the bundled CC BY 4.0 JSON snapshot in `./data/`. A minimal `Dockerfile` is included for containerized stdio MCP runners.

## Install as an Agent Skill (`skills.sh`)

```bash
npx skills add 15564412316-blip/videobase-ai-video-mcp
```

## Billing Transparency Note

This server and skill are 100% free, read-only, and MIT-licensed (datasets CC BY 4.0). On [VideoBase](https://videobase.app/pricing), new accounts receive **10 free credits after email verification** (enough for 2 FLUX keyframes), plus an optional one-time **`$1.99 / 200 cr` Trial Pack** and non-expiring packs (`$9.99 / 1,000 cr`, `$24.99 / 2,800 cr`, `$59.99 / 7,500 cr`) via Card/Wallet (Waffo) & PayPal—zero monthly subscription and 100% automatic credit refund on failed generations. Live video engines start at 40 credits (`Gemini Omni Flash 1.1`), 55 credits (`Veo 3.1 Lite`), and 70 credits (`Luma Ray 3.2`), alongside 5 live image/control engines (`Seedream 5.5` + `FLUX`), 4-image Ref2V, Kling Motion Control (`/ai-dance-generator`), and free browser-local tools (`/tools/ai-storyboard-generator`, `/tools/extract-video-frames`).

## License

- Code: MIT License (`LICENSE`)
- Bundled & live benchmark datasets: CC BY 4.0 (`https://videobase.app/ai-video-cost-calculator`)
