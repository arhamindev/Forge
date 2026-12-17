# FORGE: Plan, build, and understand your PC

**FORGE** is a PC planning and hardware discovery web app. It combines a homepage hero with an animated gradient backdrop and a desktop PC visual, a component catalog with responsive cards, a compatibility-checked PC Builder, budget-based plan generation, games & software planning profiles, account-backed checkout with saved delivery details, and a global FORGE AI Agent that works from live page and build context.

> **Data notice:** Catalog prices and specifications are planning estimates, not live retail offers. Games & software profiles are planning targets, not published system requirements. FORGE checks only the attributes present in the part specifications; see [Compatibility checks](#compatibility-checks) for what is and is not verified.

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
| `FORGE_DATA_DIR` | Optional directory for the file-backed account/order store, default `server/data` |
| `FORGE_COOKIE_SECURE` | Set to `true` to force the `Secure` flag on the session cookie (also enabled automatically when `x-forwarded-proto: https`) |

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
| `POST` | `/api/auth/register` | Creates an account (full name, email, phone, country, city, area code, delivery address, password). Sets the `forge_session` HttpOnly cookie |
| `POST` | `/api/auth/login` | Signs in with email and password. Sets the session cookie |
| `POST` | `/api/auth/logout` | Clears the session cookie |
| `GET` | `/api/auth/me` | Returns `{ user }` for the current session, or `{ user: null }` |
| `PUT` | `/api/auth/profile` | Updates the signed-in user's saved delivery details |
| `POST` | `/api/auth/forgot-password` | Validates the email and returns `501 password_reset_unavailable` until an email provider is configured |
| `GET` | `/api/orders` | Lists the signed-in user's orders, newest first |
| `POST` | `/api/orders` | Places an order for the signed-in user. Recomputes prices from the catalog, validates complete compatible builds, stores a delivery snapshot, and only updates the saved profile when `saveToProfile: true` |

`POST /api/agent/chat` validates the payload (non-empty message list ending in a user message, 16-message / 4000-char limits, 64 KB body limit), sanitizes actions to internal `/` paths, and returns JSON errors with `error.code` / `error.message`. Auth and order endpoints return field-level validation errors in `error.fields`.

**Account security:** passwords are hashed with `scrypt` and a per-user random salt; session tokens are random 32-byte values stored only as SHA-256 hashes with a 30-day expiry. API responses never include password hashes or salts. User and order records persist in `forge-db.json` inside `FORGE_DATA_DIR` (ignored by git; no disk write happens until the first account or order is created).

## Routes

| Route | Page |
| --- | --- |
| `/` | Home with hero (desktop PC visual and animated glow), entry paths, responsive featured components, use cases, budget strip, sample builds, games preview, how-it-works, and confidence sections |
| `/products` | Component catalog with category strip, search, manufacturer/price filters, sort, states |
| `/products/category/:categorySlug` | Catalog filtered to one of 8 categories |
| `/products/part/:partId` | Component detail with specs, build compatibility, related parts |
| `/builder` | PC Builder with 8 slots, picker modal, live compatibility panel, quick-start plan, auto-save |
| `/budget` | Budget finder with preset budgets, use cases, three strategies, dynamic minimum budget |
| `/games` | Games & software profiles with search, kind filter, sort, suitability comparison |
| `/games/:profileId` | Profile detail with planning targets vs saved build and a matching budget plan |
| `/builds` | Sample builds generated from the engine |
| `/checkout` | Cart review, login/sign-up gate, delivery and gift details, order placement and confirmation |
| `*` | Not-found page |

## Project structure

```
client/                  React + Vite frontend
  src/assets/            Local 3D hardware GLBs for the intro, brand artwork, use-case imagery, and FORGE Agent mascot images
  src/components/        Shared UI: header, footer, responsive part cards, cart drawer, picker modal, compatibility panel, account modal, auth panel, address fields, AI widget, mobile tab bar
  src/features/intro/    One-time cinematic intro scene
  src/pages/             Home, Builder, Budget, Games, GameDetail, ComponentDetail, SampleBuilds, Checkout, NotFound
  src/context/           BuildContext (auto-saved build), AuthContext (session + account dialog), CartContext (local cart + drawer UI), and AgentContext (global chat/history/page context)
  src/data/              Catalog (80 parts), profiles (10), and sample prebuilts
  src/services/          Catalog loader, auth/order HTTP client, and agent HTTP client
  src/lib/               Category metadata, delivery/auth validation helpers, and shared sample build scenarios
  src/styles/            Shared UI primitives (ui.css)
server/                  Zero-dependency Node HTTP API + static production serving
  src/services/          AI provider integration, deterministic local agent, auth validation + password/session helpers
  src/controllers/       Request validation and handlers for agent, auth, and orders
  src/routes/            API route table
  src/middleware/        JSON body/error/CORS/cookie helpers
  src/store/             File-backed user, session, and order store
shared/buildEngine.js    Compatibility rules, budget generator, suitability, related parts
scripts/dev.mjs          Runs API server and Vite together
tests/                   Engine, local agent, AI service, auth/order, and HTTP server tests
```

## Compatibility checks

FORGE reports only what can be verified from the part specifications:

- **CPU ↔ motherboard socket** must match (`AM5` or LGA-family matching).
- **CPU cooler** must list mounting support for the CPU socket.
- **Motherboard form factor ↔ case** must fit (`E-ATX → ATX → Micro-ATX → Mini-ITX` support hierarchy).
- **Memory generation ↔ motherboard** must match (AM5 boards are treated as DDR5; unlisted board memory type produces a warning).
- **Radiator clearance warning** when a liquid cooler lists a radiator size and the case does not list radiator support.
- **Completeness:** all 8 required slots must be filled.

Not calculated because the catalog does not list them: GPU length, air-cooler height, case fan support, and component power draw vs PSU wattage. These limits are disclosed in the Builder, component detail pages, and agent replies.

## Budget engine and suitability

- **Budget plans:** starts from the cheapest compatible 8-part base (`$562` in the catalog), then allocates remaining budget across value, balanced, and future-room strategies using use-case weights. Plans are deduplicated, sorted, complete, and checked.
- **Suitability:** compares four metrics (CPU cores, GPU VRAM, RAM, storage) against minimum/recommended targets in the 10 profiles. Overall statuses: `no-build`, `incomplete`, `below-minimum`, `meets-minimum`, `meets-recommended`.
- **Local storage keys:** saved build `forge.build.v1`, cart `forge.cart.v1`, agent history `forge.agent.history.v1`, cinematic intro completion `forge_intro_completed`. The account session lives in the HttpOnly `forge_session` cookie, not in localStorage.

## Homepage hero

The homepage hero shows the eyebrow, headline, supporting copy, primary "Start your build" CTA, and secondary links over a deep black/charcoal base with two soft electric-blue radial glow layers that drift and breathe slowly using only `transform` and `opacity`. On desktop (>1024px) the hero also shows a larger static WebP PC image on the right, with a soft floor glow and a subtle reveal animation; the image is mounted only when `(min-width: 1025px)` matches and is not loaded or rendered on tablets and phones. On tablets (≤1024px) the glow is smaller, dimmer, and slower; on phones (≤680px) it becomes a single static glow tucked into the top-right corner and the animation is disabled. All hero animation stops under `prefers-reduced-motion`. The hero uses no canvas, WebGL scene, or 3D model. The cinematic intro remains the only place that loads Three.js, React Three Fiber, drei, and the GLB models.

At tablet and phone widths (≤900px) the use-case slider disables autoplay and becomes a native horizontal scroll-snap carousel with compact cards, hidden scrollbars, and dots only; between 901–1024px the marquee keeps running but the Play/Pause button is hidden and the dots are left-aligned; above 1024px it keeps the automatic marquee with its Play/Pause control. Component cards (homepage featured, catalog, and related parts) adapt to the viewport: on desktop (>1024px) they are detailed cards with category/manufacturer meta, name, specifications, price, and Add to cart / Add to build actions; on tablets (621–1024px) they show artwork, meta, name, a two-line specification summary, price, and a View Details link without actions; on phones (≤620px) they keep the compact layout with category icon artwork, component name, and View Details. The catalog grid uses wider columns on desktop for the detailed cards, three columns on tablets, and two columns on phones.

## Navigation, account, cart, and checkout

The desktop header keeps the FORGE brand, an Account pill, the cart trigger, and the IRIS menu orb. The IRIS menu contains five site destinations (Components, PC Builder, Budget finder, Games & software, Sample builds) and intentionally does not include Cart or How it works. At ≤900px the orb and overlay menu are hidden because the fixed bottom tab bar (Home, Components, Builder, Cart, Account) handles navigation. Browsing, building, compatibility checks, and the budget finder never require an account.

Clicking **Account** opens a dialog with Log in, Sign up, and Forgot password views in the FORGE visual language. Registration collects full name, email, phone, country, city, city/area code, complete delivery address, password, and password confirmation with inline validation. When signed in, the same dialog shows saved delivery details that can be edited and saved, plus Sign out. Password reset by email is not configured on the server yet; the forgot-password form reports that honestly instead of simulating a reset.

The cart is a right-side slide-in drawer opened only by clicking the header cart button or an explicit "View cart" control. Adding a single component or complete build updates the cart count and local storage silently without opening the drawer. The drawer shows added items with visuals, names, specifications, unit and line prices, quantity controls, removal, subtotal, a clear-cart confirmation, and an empty state. It closes from its close button, backdrop click, or Escape, restores focus, locks background scrolling, and preserves the cart across route changes and reloads.

**Proceed to checkout** navigates to `/checkout`. If the visitor is not signed in, the checkout page shows the login/sign-up panel beside the order summary; the cart stays in localStorage, so after authenticating the visitor lands back on checkout with the same items and configuration. Signed-in visitors review the order, see their saved delivery details pre-filled, and can edit them for that order. Gift orders keep a separate recipient name, phone, and address: editing delivery does not overwrite the saved profile unless the **"Also save this recipient and address to my account"** checkbox is selected. Each order stores its own delivery snapshot. Orders are recorded by the server with catalog-recomputed prices and compatibility validation; payment is collected on delivery (`pay_on_delivery`) and no card details are collected. The legacy `/cart` URL redirects to `/`.

## Cinematic intro (development reset)

On the first visit to `/` (when `forge_intro_completed` is not set in localStorage), FORGE plays the one-time cinematic 3D intro and waits for the visitor to press **EXPLORE FORGE** before persisting `forge_intro_completed = true` and revealing the homepage. Visiting any other route, reloading after completion, or navigating back to Home does not replay it. With `prefers-reduced-motion` or unavailable WebGL/model loading, a simplified static intro with the same CTA is shown.

To replay the intro during development, clear the flag in the browser console (there is intentionally no visitor-facing reset button):

```js
localStorage.removeItem('forge_intro_completed')
```

Then reload the page on `/`. The 3D hardware uses the GLB files in `client/src/assets/models/` (`desktop-processor.glb`, `graphics-card.glb`, `motherboard.glb`, `nvme-ssd.glb`, `pc-case.glb`, `power-supply.glb`); the motherboard model already includes the RAM modules, so no standalone memory model is used. The black hole is procedurally built with Three.js shaders, geometry, and point particles.

## FORGE Agent widget

The widget is mounted once in `App.jsx` and is available on every page. It keeps conversation history across route navigation (persisted in localStorage), sends current page context plus the saved build summary with each request, shows typing/error/retry states, renders assistant action links, and uses the existing custom mascot files at `client/src/assets/agent-image.png` (launcher/avatar) and `client/src/assets/agent-full-body-image.png` (welcome panel).

## External requirements / not included

- Real hardware feeds, retail pricing, or stock APIs are **not** integrated; catalog prices are planning estimates.
- AI mode requires your own OpenAI-compatible provider credentials (`AI_API_KEY`, optionally `AI_BASE_URL` and `AI_MODEL`) configured on the server.
- Online payment processing is not integrated; orders are recorded with payment collected on delivery.
- Password reset by email requires an email provider and reset-token flow, which is not implemented yet (`/api/auth/forgot-password` returns 501).
- Storage is a JSON file (`forge-db.json` in `FORGE_DATA_DIR`), not a relational database. Configure a shared database and HTTPS-only cookies before running multiple server instances in production.
