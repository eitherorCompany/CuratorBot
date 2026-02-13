## CuratorBot — Product Overview

### Purpose

CuratorBot is a **universal AI-powered content curation engine**. It lets you define "workspaces" — each one a self-contained pipeline that **discovers content** from the web using AI, **enriches/transforms** that content with custom AI prompts, and **broadcasts** the results to Telegram channels. 

The core use case: automate the process of finding niche content online, rewriting it for a specific audience (in any language, tone, or format), and publishing it — all from a single dashboard.

---

### Features

**Multi-Workspace System**
- Create unlimited workspaces, each with its own icon, name, sources, prompts, and Telegram channel
- Each workspace is an independent content pipeline (e.g., "Montreal Culture Events", "Rental Scanner", "Tech News Farsi")

**Three-Stage Content Pipeline**
1. **Scan** — AI discovers content based on your custom prompt and preferred sources (with optional URLs). Returns structured items with title, subtitle, URL, and source
2. **Enrich** — AI transforms raw content using a second prompt (e.g., rewrite in Persian with poetic tone, create bilingual real estate ads, summarize for Twitter)
3. **Broadcast** — Sends enriched content to a Telegram channel via Bot API with HTML formatting

**Multi-Provider AI Support**
- Works with any OpenAI-compatible API endpoint via a unified `/chat/completions` interface
- Built-in presets: OpenAI, Google Gemini, DeepSeek, GLM (Zhipu), Kimi (Moonshot), Groq, Mistral, Ollama (local), AgentRouter, or any custom endpoint
- Configurable model, base URL, and API key — switch providers in seconds

**Per-Workspace Telegram Integration**
- Each workspace has its own Telegram Bot Token and Chat ID
- Different workspaces can broadcast to different channels/groups

**Source Management**
- Each source has a name and optional URL
- Sources are injected into the discovery prompt automatically (e.g., "Preferred sources: Kijiji (https://kijiji.ca), MTL Blog")

**Content Management**
- Filter items by status: Raw → Enriched → Approved
- Expand any item to see raw JSON data and enriched output side-by-side
- Enrich or broadcast individual items, or batch process all at once
- Delete individual items or clear entire workspace

**Dark/Light Theme**
- Full dark mode with complete design token swap
- Persisted in localStorage, respects system preference on first visit

**RTL Language Support**
- Vazirmatn font loaded for Persian/Arabic content
- RTL text helper class for enriched content display

---

### Technical Architecture

**Stack**
- React 19 + TypeScript ~5.9
- Vite 7.3 (build + dev server)
- Tailwind CSS v4 with semantic design tokens (no utility color classes — everything goes through `--color-*` variables)
- Lucide React for icons
- Zero backend — fully client-side SPA

**Data Layer**
- All state persisted in `localStorage` (projects, settings, content items)
- `StorageService` provides a CRUD abstraction with automatic data migration (handles old schema formats gracefully)
- Seed data auto-populates two example workspaces on first launch

**AI Service** (`src/services/ai.ts`)
- Single `chatCompletion()` function that calls any OpenAI-compatible endpoint
- `Authorization: Bearer` header pattern works with all major providers
- `discover()` uses a system prompt to enforce JSON array output, then parses into `ContentItem[]`
- `enrich()` passes the enrichment prompt + raw item data as a user message

**Component Architecture**
- `App.tsx` — root state manager (projects, settings, items, modals)
- `Sidebar` — workspace list, theme toggle, settings access
- `FeedView` — pipeline header (scan/enrich/broadcast), filters, content feed
- `ContentCard` — individual item with status badge, actions, expandable detail
- `SettingsModal` — AI provider config (provider, key, URL, model)
- `WorkspaceModal` — two-tab editor (General: name/icon/sources/prompts, Settings: Telegram config)
- `IconPicker` — 16-icon grid with dynamic icon rendering

**Design System**
- Semantic color tokens: `surface-*`, `border-*`, `text-*`, `accent-*`, `interactive-*`
- Light/dark mode via CSS variable swap on `.dark` class
- Plus Jakarta Sans (primary), Vazirmatn (RTL)
- Consistent `rounded-2xl` / `rounded-3xl` card system, `shadow-sm` elevation

**Key Design Decisions**
- Telegram token lives on the **workspace** (not global) — because different channels need different bots
- AI config is **global** — one provider/key serves all workspaces
- Sources are `{ name, url }` objects — the URL is optional but helps guide AI discovery
- All API calls use the OpenAI-compatible format — so switching from GPT-4o to DeepSeek to Gemini is just changing a dropdown, no code changes