---
name: yarovision-reels
description: >-
  Control and automate YAROVISION Reels (YV Reels) video editing via MCP,
  built-in AI chat, headless CLI, or UI workflows. Use when an agent needs to
  create or open projects, import media, edit timelines, animate keyframes,
  apply effects/color/audio, build Motion Creator or 3D scenes, or export video.
---

# YAROVISION Reels — Agent Control Skill

YAROVISION Reels (`YV Reels`) is a client-side video, audio, and motion-graphics editor (browser & Electron desktop). Agents control it through a unified tool layer across three interfaces:

1. **Desktop MCP Server** (external clients: Claude Code, Claude Desktop, Cursor, Cline, direct HTTP on `127.0.0.1` + bearer token).
2. **Built-in Web / Desktop Chat (BYOK)** (`Settings → AI`, OpenAI / Anthropic / OpenAI-compatible endpoints).
3. **Headless CLI** (`@openreel/agent-runner` / `openreel-agent` for batch or automated edits on saved `.openreel` / `.oreel` projects).

---

## 1. Connecting & Setup

### Desktop MCP
- Open **Settings → MCP** in the desktop app to copy the pre-configured client snippet, view the live tool count, and manage the bearer token.
- The desktop app writes `~/.openreel/mcp-endpoint.json` (override with `OPENREEL_MCP_ENDPOINT_FILE`, pin port with `OPENREEL_MCP_PORT`).
- **Allowed folders:** By default agents can only read/write inside `Movies`, `Music`, `Pictures`, `Documents`, `Downloads`, `Desktop`, and the open project folder (configurable in **Settings → MCP → Allowed folders**). Paths outside these fail with `OUTSIDE_ALLOWED_ROOTS`.
- **Confirmation gate:** Destructive/expensive tools (delete, remove, export, AI jobs) run without prompting when **Allow agents to delete and export without asking** is enabled; otherwise they return `CONFIRMATION_REQUIRED`.

### Headless CLI
```bash
openreel-agent \
  --project ./reel.json \
  --prompt "Add a title that says Welcome for the first 3 seconds" \
  --provider anthropic --model claude-sonnet-5-5 \
  --out ./reel.edited.json
```
Reads `OPENREEL_API_KEY` (or `ANTHROPIC_API_KEY` / `OPENAI_API_KEY`). Use `--dry-run` to preview planned tool calls without modifying the file.

---

## 2. Core Operating Rules

1. **Inspect before editing:**
   - Call `get_app_state` first to verify whether a project is open and which folders are allowed.
   - If no project is open, call `create_project` or `open_project_file`.
   - Call `get_editor_state`, `list_clips`, `get_clip`, and `get_capabilities` to ground edits in real IDs, valid enums, and parameter ranges before writing.
2. **Time & IDs:**
   - All times are in **seconds (float)**.
   - Reference clips by `clipId` (from `list_clips` / `get_clip`), or pass `clipIndex` / `atSec` when supported.
3. **Prefer typed tools:**
   - Use dedicated domain tools (`trim_clip`, `split_clip`, `set_clip_transform`, `add_video_effect`, etc.) instead of `execute_action` / `batch_actions`, reserving generic actions for capabilities without a dedicated tool.
4. **Main Timeline vs. Motion Creator:**
   - For clips already on the main editor timeline, use clip transform, keyframe, speed, effect, audio, and transition tools.
   - Use Motion Creator (`create_motion_composition`, `create_creation_3d_scene`, `create_product_cinematic_scene`) **only** for After Effects-style motion-graphics compositions or editable 3D scenes. Do **not** call `insert_motion_into_editor` unless the user explicitly asks to place the motion on the main timeline or export a video file.
5. **Visual verification for Motion / 3D:**
   - After building or editing Motion/3D compositions, call `render_motion_frame` or `render_creation_preview` to visually inspect the output and iterate on layout, z-order, colors, or framing.
6. **Atomic turns & error recovery:**
   - Edits in a turn are undoable as a single history step.
   - Handle `isError: true` responses using `code` and `hint`:
     - `NO_PROJECT` → `create_project` or `open_project_file`
     - `OUTSIDE_ALLOWED_ROOTS` → move/use files inside allowed folders
     - `UNSUPPORTED` / `INVALID_PARAMS` → check `get_capabilities` and retry with valid values
     - `TIMEOUT` → long-running renders continue in the background; poll `get_render_status` or `list_export_jobs`

---

## 3. Typical End-to-End Workflows

### A. Standard Video / Reels Edit (9:16, 16:9, 1:1)
1. `get_app_state` → `create_project` (e.g. `1080×1920` for Reels/TikTok/Shorts, `1920×1080` for horizontal, `1080×1080` for square).
2. `import_media_from_path` with absolute paths to video, audio, or image files.
3. Place and edit clips on the timeline:
   - Cut/trim: `trim_clip`, `split_clip`, ripple delete.
   - Transform & motion: `set_clip_transform`, `add_keyframe` / `set_clip_keyframes`.
   - Speed: `set_clip_speed`, `set_speed_ramp` (0.25x–4x with pitch preservation).
   - Effects & color: `add_video_effect` (blur, sharpen, vignette, chroma key, blend modes), color wheels (Lift/Gamma/Gain), HSL, RGB curves, 3D LUTs.
   - Transitions: `add_transition` (crossfade, dip to black/white, wipe, slide).
   - Audio: multi-track mixing, EQ, compressor, reverb, delay, beat markers, audio ducking, 3-pass noise reduction.
   - Text & captions: styled text with 20+ animations, karaoke word-highlight captions, or import `SRT`/`WebVTT`/`SBV`/`TTML`/`SCC`/`MCC`/`EBU-STL`.
4. `get_export_options` → `export_video` with `outputPath` (MP4 H.264/H.265, WebM VP8/VP9/AV1, ProRes, audio-only WAV/BWF/AC3/EC3, or image sequences).
5. Poll `get_render_status` / `list_export_jobs` until complete.

### B. Static Image to Video Clip
1. Create project matching the image aspect ratio (`9:16` `1080×1920`, `16:9` `1920×1080`, or `1:1` `1080×1080`).
2. Import PNG/JPG and insert onto the video track (default duration is **5 seconds**).
3. Adjust duration via trim or speed/duration; optionally align with voiceover/music on an audio track.
4. Export via `export_video` (or **File → Quick export → MP4 Standard** in UI).

### C. Smooth Camera Pan & Zoom on a Static Image (Ken Burns / Keyframes)
1. Add keyframes at `0.0s` for `Scale X`, `Scale Y` (`1.0`) and `Position X`, `Position Y` (center).
2. At target focus time (e.g. `2.0s`), zoom `Scale X/Y` equally (e.g. `2.0`–`2.5`) and shift `Position X/Y` to frame the detail.
3. Add a **hold/drift pause** (e.g. `2.0s → 5.0s`): keep coordinates or gently increase scale by `+0.08–0.15` so motion stays alive.
4. Move to the next detail (`5.0s → 7.0s`), then optionally return to `1.0` at the end.
5. Set keyframe easing to **`Ease In Out`** (or use the **Ken Burns** accent animation preset).

### D. Interchange & Collaboration
- **Timeline export/import:** Final Cut Pro 7 XML (`xmeml v5`), `FCPXML 1.10`, `EDL` (CMX3600), `OTIO` (OpenTimelineIO), `AAF`, and `.prproj` import.
- **UI quick search:** `Cmd+K` / `Ctrl+K` opens the command palette for any menu action, tool, or effect.

---

## 4. Reference Documentation in Repo

For exhaustive schemas, enum values, and UI menus, consult:
- [docs/AGENT-GUIDE.md](../../docs/AGENT-GUIDE.md) — BYOK chat, MCP, and Headless CLI guide
- [docs/MCP-SETUP.md](../../docs/MCP-SETUP.md) — MCP client configs, security, and error codes
- [docs/AGENT-CAPABILITIES.md](../../docs/AGENT-CAPABILITIES.md) — full generated tool capability reference
- [docs/menu-reference.md](../../docs/menu-reference.md) — complete UI menu & shortcut reference
- [docs/help-recipes.md](../../docs/help-recipes.md) — step-by-step editing recipes
