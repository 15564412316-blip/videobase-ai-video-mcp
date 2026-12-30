# VideoBase AI Video Pricing & Model Releases MCP Server + Agent Skill

An open-source, zero-dependency **Model Context Protocol (MCP) server** and **Agent Skill** for budgeting 2026 AI video generation across 128 model configurations, comparing US per-second pricing across 6 platforms, querying verified 2026 model release/retirement dates, and structuring stable Image-to-Video camera-physics prompts.

Powered by [VideoBase](https://videobase.app/)'s live **CC BY 4.0** public datasets:
- Interactive Cost Calculator: https://videobase.app/ai-video-cost-calculator/
- Live 2026 Model Release & Pricing Tracker: https://videobase.app/ai-video-model-releases/
- Image-to-Video Camera-Physics Prompt Guide: https://videobase.app/image-to-video-prompt-guide/
- Raw JSON / CSV Feeds:
  - `https://videobase.app/data/ai-video-pricing-benchmark.json` / `.csv`
  - `https://videobase.app/data/ai-video-model-releases.json` / `.csv`

## Tools Included

| Tool | What It Does |
|---|---|
| `estimate_ai_video_cost` | Filters 128 verified 2026 configurations across live engines (`Veo 3.1 Lite`, `MiniMax H3 Max Turbo`, `Wan 3.0 Prime`, `HappyWan`, `Kling 4.0`, `Seedance 2.0 Mini`) + upcoming Beta specs, returning per-clip credits, Starter/Pro USD, per-second USD, and retake-adjusted totals (`clipsCount`). |
| `compare_ai_video_platforms` | Compares 2026 US public pricing, normalized USD/second, and credit expiry rules across major AI video platforms (`VideoBase`, `Runway`, `Higgsfield AI`, `Pollo AI`, `fal.ai`, etc.). |
| `list_ai_video_model_releases` | Queries verified 2026 release, pricing, and retirement milestones (including OpenAI Sora web/app April 26, 2026 & API September 24, 2026 sunsets). |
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

Set `VIDEOBASE_MCP_OFFLINE=1` to run purely against the bundled CC BY 4.0 JSON snapshot in `./data/`.

## Install as an Agent Skill (`skills.sh`)

```bash
npx skills add 15564412316-blip/videobase-ai-video-mcp
```

## Billing Transparency Note

This server and skill are 100% free, read-only, and MIT-licensed (datasets CC BY 4.0). On [VideoBase](https://videobase.app/pricing/), video generation runs on transparent one-time non-expiring credit packs (`$9.99 / 1,000 cr`, `$24.99 / 2,800 cr`, `$59.99 / 7,500 cr`, no monthly subscription, `0` signup bonus credits, 100% automatic credit refund on confirmed failures), with 6 live video engines starting at 55 credits (`~$0.44` Pro for Veo 3.1 Lite 4s 720p silent) and FLUX keyframes at 5 credits, alongside free browser-local creator tools.

## License

- Code: MIT License (`LICENSE`)
- Bundled & live benchmark datasets: CC BY 4.0 (`https://videobase.app/ai-video-cost-calculator/`)
