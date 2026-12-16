# FORGE: Plan, build, and understand your PC

**FORGE** is a PC planning and hardware discovery demo. It combines a premium static 3D-rendered homepage hero, a fictional component catalog, a compatibility-checked PC Builder, budget-based plan generation, illustrative games & software profiles, and a global FORGE AI Agent that works from live page and build context.

> **Demo data notice:** All product names, maker labels, specifications, prices, and images/artwork in the catalog are fictional demo data — not real products or live retail offers. Games & software profiles are illustrative planning targets, not published system requirements. FORGE checks only the attributes present in the demo data; see [Compatibility checks](#compatibility-checks) for what is and is not verified.

## Tech stack

- **Frontend:** React 19, Vite 8, React Router 7, React Three Fiber, Three.js, drei, Lucide icons, custom CSS design system, Oxlint
- **Domain engine:** plain ESM module in `shared/buildEngine.js` used by both client and server
- **Backend:** zero-dependency Node.js HTTP server (`server/`) with OpenAI-compatible AI integration when configured
- **Tests:** Node's built-in test runner (`node --test`)

## Quick start

Requirements: Node.js **20.12+** (developed on Node 24). No root or server npm dependencies are needed; the client dependencies live in `client/package.json`.

```bash
# development: starts API server on :3001 and Vite client on :5173
npm run dev

# or run them separately
npm run dev:server
npm run dev:client

# production build + serve the built SPA and API from one server
npm run build
npm start

# quality checks
npm run lint
npm test
```

Open http://127.0.0.1:5173 in development (Vite proxies `/api` to `http://127.0.0.1:3001`).
In production after `npm run build`, `npm start` serves the built client and API from http://127.0.0.1:3001.

Other scripts: `npm run preview` runs the Vite preview server for `client/dist`.

## Environment configuration

Copy `.env.example` to `.env` in the project root (the server loads it if present) or pass variables through your shell/process manager. `.env` is ignored by git.

| Variable | Purpose |
| --- | --- |
| `PORT` | API server port, default `3001` |
| `HOST` | API bind address, default `127.0.0.1` |
| `CORS_ORIGIN` | Optional comma-separated origins allowed to call the API directly; otherwise dev localhost origins are allowed |
| `AI_API_KEY` | Optional **server-side only** key for an OpenAI-compatible chat endpoint. Leave empty for local guide mode |
| `AI_BASE_URL` | Optional base URL, default `https://api.openai.com/v1` |
| `AI_MODEL` | Optional model name, default `gpt-4o-mini` |
| `AI_TIMEOUT_MS` | Optional AI request timeout, default `25000` |
| `VITE_AGENT_API_URL` | Optional client build-time override for the API base URL; normally leave empty so `/api` is same-origin/proxied |

**AI security:** `AI_API_KEY` is read only in `server/src/services/agentService.js`. It is never included in API responses, logs, prompts sent to the client, or frontend code. `/api/agent/status` reports only the mode and model name.

### AI modes (honest behavior)

- **`local` (default, no credentials required):** The agent answers from the FORGE demo catalog, the build engine, and the live page/build context via `server/src/services/localAgent.js`. Replies are deterministic and clearly labeled as local guide output. The widget shows a `Local guide` badge.
- **`ai` (requires `AI_API_KEY` on the server):** `/api/agent/chat` calls `${AI_BASE_URL}/chat/completions` with a server-built system prompt containing the current page context, saved build summary, demo catalog, and illustrative profiles. The model is instructed to return JSON with `reply`, safe internal `actions`, and `suggestions`. The widget shows an `AI provider` badge.
- **Provider failure:** If the AI request fails, times out, or returns an unusable response, the server falls back to the local guide reply and appends a note explaining that the configured AI provider was unavailable. The response reports `mode: "local"` so the UI badge is updated honestly.

No external AI call is made from the browser.

## API

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Server status, uptime, timestamp |
| `GET` | `/api/agent/status` | Agent mode (`local` / `ai`), configured flag, model name, disclaimer |
| `POST` | `/api/agent/chat` | Body: `{ messages: [{ role, content }], context: { page, build } }`. Returns `{ reply, mode, actions, suggestions }` |

`POST /api/agent/chat` validates the payload (non-empty message list ending in a user message, 16-message / 4000-char limits, 64 KB body limit), sanitizes actions to internal `/` paths, and returns JSON errors with `error.code` / `error.message`.

## Routes

| Route | Page |
| --- | --- |
| `/` | Home with static PC hero visual, entry paths, featured components, use cases, budget strip, sample builds, games preview, how-it-works, trust |
| `/products` | Component catalog with category strip, search, manufacturer/price filters, sort, states |
| `/products/category/:categorySlug` | Catalog filtered to one of 8 categories |
| `/products/part/:partId` | Component detail with demo specs, build compatibility, related parts |
| `/builder` | PC Builder with 8 slots, picker modal, live compatibility panel, quick-start demo plan, auto-save |
| `/budget` | Budget finder with preset budgets, four use cases, three strategies, dynamic minimum budget |
| `/games` | Games & software profiles with search, kind filter, sort, suitability comparison |
| `/games/:profileId` | Profile detail with demo targets vs saved build and a matching budget plan |
| `/builds` | Five sample builds generated from the demo engine |
| `*` | Not-found page |

## Project structure

```
client/                  React + Vite frontend
  src/assets/            Local 3D hardware GLBs for the intro, static hero WebPs, existing brand artwork, and FORGE Agent mascot images
  src/components/        Shared UI: header, footer, cards, cart drawer, picker modal, compatibility panel, AI widget
  src/features/hero/     Static homepage PC visual and responsive hardware labels
  src/features/intro/    One-time cinematic intro scene
  src/pages/             Home, Builder, Budget, Games, GameDetail, ComponentDetail, SampleBuilds, NotFound
  src/context/           BuildContext (auto-saved build), CartContext (local cart + drawer UI), and AgentContext (global chat/history/page context)
  src/data/              Fictional demo catalog (80 parts) and illustrative profiles (8)
  src/services/          Catalog loader (static JSON imports) and agent HTTP client
  src/lib/               Category metadata and shared sample build scenarios
  src/styles/            Shared UI primitives (ui.css)
server/                  Zero-dependency Node HTTP API + static production serving
  src/services/          AI provider integration + deterministic local agent
  src/controllers/       Request validation and handlers
  src/routes/            API route table
  src/middleware/        JSON body/error/CORS helpers
shared/buildEngine.js    Compatibility rules, budget generator, suitability, related parts
scripts/dev.mjs          Runs API server and Vite together
tests/                   Engine, local agent, AI service, and HTTP server tests
```

## Compatibility checks

FORGE reports only what can be verified from the demo specs:

- **CPU ↔ motherboard socket** must match (`AM5` or LGA-family matching).
- **CPU cooler** must list mounting support for the CPU socket.
- **Motherboard form factor ↔ case** must fit (`E-ATX → ATX → Micro-ATX → Mini-ITX` support hierarchy).
- **Memory generation ↔ motherboard** must match (AM5 demo boards are treated as DDR5; unlisted board memory type produces a warning).
- **Radiator clearance warning** when a liquid cooler lists a radiator size and the case does not list radiator support.
- **Completeness:** all 8 required slots must be filled.

Not calculated because the demo data does not list them: GPU length, air-cooler height, case fan support, and component power draw vs PSU wattage. These limits are disclosed in the Builder, component detail pages, and agent replies.

## Budget engine and suitability

- **Budget plans:** starts from the cheapest compatible 8-part base (`$562` in the demo catalog), then allocates remaining budget across value, balanced, and future-room strategies using use-case weights. Plans are deduplicated, sorted, complete, and checked.
- **Suitability:** compares four demo metrics (CPU cores, GPU VRAM, RAM, storage) against minimum/recommended targets in the 8 illustrative profiles. Overall statuses: `no-build`, `incomplete`, `below-minimum`, `meets-minimum`, `meets-recommended`.
- **Local storage keys:** saved build `forge.build.v1`, cart `forge.cart.v1`, agent history `forge.agent.history.v1`, region preference `forge.country.v1`, cinematic intro completion `forge_intro_completed`.

## Homepage hero visual

The homepage hero renders a pre-rendered, high-resolution 3D PC build as a static responsive `<picture>` element using three transparent WebP assets: `hero-pc-fallback.webp` (desktop), `hero-pc-fallback-tall.webp` (tablet/portrait), and `hero-pc-fallback-mobile.webp` (mobile). No WebGL scene, canvas, or 3D model is loaded or rendered in the hero. The cinematic intro remains the only place that loads Three.js, React Three Fiber, drei, and the GLB models.

The visual keeps the dark blue-violet case lighting, glass reflections, depth, floor shadow, and subtle reveal animation from the original render. Four floating labels (GPU, CPU, RAM, COOLING) are positioned over the image using a responsive anchor profile and contained-image aspect calculation, so they stay aligned across desktop, tablet, and mobile sizes without overflow. The reveal and label animations respect `prefers-reduced-motion`.

## Navigation, region picker, and cart drawer

The header keeps the FORGE brand, an icon-only globe region trigger, the cart trigger, and the IRIS menu orb. The IRIS menu contains the six site destinations and intentionally does not include Cart. The globe button opens the existing country picker dialog and exposes selected-region state through its accessible label and title.

The cart is a right-side slide-in drawer opened only by clicking the header cart button or an explicit "View cart" control. Adding a single component or complete build updates the cart count and local storage silently without opening the drawer. The drawer shows added items with visuals, names, specifications, unit and line prices, quantity controls, removal, subtotal, demo checkout, clear-cart confirmation, and an empty state. It closes from its close button, backdrop click, or Escape, restores focus, locks background scrolling, and preserves the cart across route changes and reloads. The demo checkout flow simulates an order, records a local confirmation snapshot, and clears the cart without processing payment. The legacy `/cart` URL redirects to `/`.

## Cinematic intro (development reset)

On the first visit to `/` (when `forge_intro_completed` is not set in localStorage), FORGE plays the one-time cinematic 3D intro and waits for the visitor to press **EXPLORE FORGE** before persisting `forge_intro_completed = true` and revealing the homepage. Visiting any other route, reloading after completion, or navigating back to Home does not replay it. With `prefers-reduced-motion` or unavailable WebGL/model loading, a simplified static intro with the same CTA is shown.

To replay the intro during development, clear the flag in the browser console (there is intentionally no visitor-facing reset button):

```js
localStorage.removeItem('forge_intro_completed')
```

Then reload the page on `/`. The 3D hardware uses the GLB files in `client/src/assets/models/` (`desktop-processor.glb`, `graphics-card.glb`, `motherboard.glb`, `nvme-ssd.glb`, `pc-case.glb`, `power-supply.glb`, `ram-kit.glb`); the black hole is procedurally built with Three.js shaders, geometry, and point particles.

## FORGE Agent widget

The widget is mounted once in `App.jsx` and is available on every page. It keeps conversation history across route navigation (persisted in localStorage), sends current page context plus the saved build summary with each request, shows typing/error/retry states, renders assistant action links, and uses the existing custom mascot files at `client/src/assets/agent-image.png` (launcher/avatar) and `client/src/assets/agent-full-body-image.png` (welcome panel).

## External requirements / not included

- Real hardware data, retail pricing, or stock APIs are **not** integrated; the catalog and profiles are fictional demo data.
- AI mode requires your own OpenAI-compatible provider credentials (`AI_API_KEY`, optionally `AI_BASE_URL` and `AI_MODEL`) configured on the server.
- User accounts, cloud sync, and persistent shareable builds are not implemented; the build and chat history are stored locally in the browser.
- No database is used.
