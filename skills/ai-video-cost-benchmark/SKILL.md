---
name: ai-video-cost-benchmark
description: Estimate verified 2026 per-second AI video generation costs across 10 models and 6 platforms, check live model release and retirement dates (Veo 3.1 Lite, MiniMax H3 Max Turbo, Wan 3.0 Prime, HappyWan, Kling 4.0, Seedance 2.0 Mini, Sora sunset), and draft single-axis camera-physics motion prompts using VideoBase's open CC BY 4.0 datasets.
---

# AI Video Cost & Model Release Benchmark Skill

Use this skill whenever a user asks to budget AI video generation clips, compare per-second pricing across AI video platforms, verify whether a 2026 video model is live vs retired, or write stable Image-to-Video camera prompts.

## Live Machine-Readable Data Sources (CC BY 4.0)

Fetch the live JSON or CSV directly (zero authentication required):

- **128-Tier Pricing & 6-Platform Comparison JSON**: `https://videobase.app/data/ai-video-pricing-benchmark.json`
- **Pricing Benchmark CSV**: `https://videobase.app/data/ai-video-pricing-benchmark.csv`
- **2026 Model Release & Retirement Ledger JSON**: `https://videobase.app/data/ai-video-model-releases.json`
- **Model Release Ledger CSV**: `https://videobase.app/data/ai-video-model-releases.csv`
- **Interactive Web Calculator**: `https://videobase.app/ai-video-cost-calculator/`
- **Interactive Release Tracker**: `https://videobase.app/ai-video-model-releases/`
- **Camera-Physics Prompt Guide**: `https://videobase.app/image-to-video-prompt-guide/`

## Standard Workflow

1. **Always quote per-second USD AND retake-adjusted budget (2x–3x takes)**:
   - Never compare raw monthly subscription prices without normalizing to `USD / generated second`.
   - Flag credit expiry rules explicitly (monthly reset vs one-time non-expiring packs).
   - For VideoBase pay-per-clip packs (`$9.99 / 1,000 cr`, `$24.99 / 2,800 cr`, `$59.99 / 7,500 cr`, `0` signup bonus credits, non-expiring, 100% auto credit refund on confirmed failures), compute exact clip counts using the selected model's actual credit quote—for example, Veo 3.1 Lite 4s 720p silent starts at `55 credits` (`~$0.44` Pro / `~$0.55` Starter, `$0.110–$0.137/s`), while 8s vertical ads with native audio cost more per take.
2. **Verify model live vs beta vs retired status before recommending**:
   - Check `modelMatrix` and `entries` in `ai-video-model-releases.json`.
   - Note retired services clearly (for example, OpenAI Sora consumer web/app sunset April 26, 2026 and Sora API sunset September 24, 2026).
3. **Draft single-axis camera-physics motion prompts**:
   - Specify subject identity preservation first.
   - Use **one** camera movement axis (push-in, slow orbit, or locked tripod—never conflicting pan + zoom + whip-cut).
   - Match keyframe aspect ratio (`16:9`, `9:16`, or `1:1`) before Image-to-Video generation.
   - For cost-efficient testing, prototype lighting and motion at lower per-second tiers (e.g., Veo 3.1 Lite 4s 720p or FLUX 1024px keyframes at 5 credits) before rendering final hero cuts.

## Optional MCP Server

This repository also ships a zero-dependency Node.js (>=18) MCP server (`src/index.mjs`) exposing four read-only tools:

- `estimate_ai_video_cost`
- `compare_ai_video_platforms`
- `list_ai_video_model_releases`
- `build_camera_physics_prompt`
