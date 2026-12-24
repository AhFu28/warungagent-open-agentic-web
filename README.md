# WarungAgent — Agentic Ordering for Indonesian Micro Food Stalls

A static **open agentic website** prepared for the
[Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/).
Deadline: **11 January 2027, 08:00 PT / 23:00 WIB**. Judging until
18 January 2027 PT.

> **Honest status:** built locally with the official reference runtime and
> BYOK path. Not published and not submitted. The official conformance
> checker's published-file criteria all PASS locally; its page check could
> not start Chrome's sandbox in this VM, so no local Stage 1 PASS is claimed.
> See [`TEST_LOG.md`](TEST_LOG.md) and [`SPEC_ADAPTER.md`](SPEC_ADAPTER.md).

## Problem

Millions of Indonesian micro food stalls (*warung*, small caterers, home
kitchens) take orders as messy WhatsApp chats:

> "kak pesan tiga rendang, satu mie goreng tanpa sambal, diantar ya, nama Sari"

The owner retypes items, misreads quantities, quotes wrong prices, and finds
out an item is sold out only after confirming. Every error costs food, time,
or a customer.

## What it does

WarungAgent publishes one front agent, `warung_front_agent`, with four
grounded `website_*` tools. The official reference browser runtime runs the
network in the visitor's browser with the visitor's own BYOK key. The default
router is hosted Otari (`https://api.otari.ai/api/v1`) and the template model
is `alibaba/qwen3.8-flash`. WarungAgent does not supply tokens.

Deterministic site actions provide the facts:

1. `website_get_warung_state` — demo catalog, prices, stock, delivery rules,
   current draft cart and version.
2. `website_parse_order_text` — Indonesian order parser plus five-stage
   audit: intake, menu/stock, quote, ambiguity audit, confirmation draft.
3. `website_draft_whatsapp_summary` — copyable draft, always
   `sent:false, final:false`.
4. `website_set_cart_quantities` — applies exact quantities to the visible
   draft cart only on WarungAgent's own page and only after a browser
   confirmation dialog shows the resulting cart and total.

Sold-out items are refused, parser quantities are capped at demo stock,
unknown phrases are flagged instead of guessed, and price/stock/total come
only from deterministic site actions. The model may rephrase; it cannot
override catalog facts. The agent never sends WhatsApp, takes payment,
reserves stock, or places a final order.

Other agent websites can run the `warung_agent` network. Through
`bridge/bridge-actions.js` they receive only the three public read actions
(catalog/state, parser, draft). The cart write is not shared. WarungAgent
itself calls no partner sites, so there is no outbound peer contact or
consent-card flow to fake.

A separate deterministic panel on the page needs no key and sends nothing to
a model provider. It is labeled as a no-key demo, not as the BYOK assistant.

## Demo flow

1. Serve the folder over HTTP/HTTPS and open `index.html`.
2. In **Tanya asisten WarungAgent**, add your own provider key in
   **⚙ AI model settings** or use Connect with Otari/OpenRouter if offered.
   Never paste a key into chat, the repo, or a video.
3. Ask: “Menu apa saja yang tersedia, mana yang habis, dan berapa harga es
   teh?”
4. Ask: “Saya mau 2 nasi ayam geprek dan 2 es teh, diambil jam 12.30, nama
   saya Budi. Tolong rapikan dan hitung totalnya.” Expected grounded total:
   **Rp46.000**.
5. Ask it to apply a parsed order to the draft cart. The browser dialog shows
   the resulting cart, subtotal, delivery fee, and total before anything
   changes. Declining changes nothing.
6. Without a key, use the deterministic presets below the assistant,
   including sold-out + unknown-item audit.
7. Note the boundary: even after confirmation, only the page draft cart
   changes. Nothing is sent, paid, reserved, or final.

After trying your own key locally, delete the saved setup in AI model
settings and close the tab. On localhost/127.0.0.1 the reference runtime may
also copy saved setups, key included, into a local cookie so settings follow
across local ports; use a low-spending-limit key for local tests.

## Design notes

The page is ordered for a five-second read: sticky brand/demo status, a hero
showing a WhatsApp-style chat becoming a checked draft cart, a four-step flow,
then the no-key deterministic workspace before the BYOK assistant. Clickable
Indonesian order examples sit above the editable textarea; catalog cards expose
tag, price, stock, selected state, and large quantity controls; the draft cart
and WhatsApp summary stay in a sticky side panel on desktop and stack on
mobile. Warm ivory, terracotta, and deep green keep the UMKM character without
stock imagery or a generic dashboard look. Typography and icons are system
fonts and inline SVG only—no external font, image, CDN, or package. Focus
rings, contrast, large touch targets, and `prefers-reduced-motion` are handled
in `warung.css`. The English judge summary is intentionally compact and below
the working demo. All runtime mount slots, page IDs, grounded actions, and
human-confirmation boundaries are preserved.

## Architecture and publish file list

Static files only; no backend and no build step at serve time. Publish the
whole folder except local-only notes if desired. Required site files:

| File | Role |
|---|---|
| `index.html`, `warung.css`, `assistant.css` | Indonesian UI, English judge summary, BYOK assistant mount, deterministic no-key panel; `warung.css` is the local visual system, `assistant.css` keeps the reference-runtime variables and layout fixes |
| `app.js`, `app-core.js`, `warung-page.js` | Manual UI, deterministic catalog/parser/quote core, shared page state and operations |
| `site.js` | Boots the reference runtime; greeting and human confirmation dialog/review details |
| `site-actions.js` | Four grounded action definitions; cart write is confirmation-gated |
| `bridge/bridge-actions.js` | Shares only the three public read actions with other agent sites |
| `bridge/action-bridge.html`, `bridge/agent-manifest.json` | Generated by official build; do not edit by hand |
| `agent-manifest.json` | Network index, Otari BYOK router (`mock:false`), closed outbound peer policy, actions |
| `warung_agent.hocon` | Network source of truth |
| `warung_agent.network.json` | Generated resolved network; do not edit by hand |
| `links.json`, `agent-mcp.json` | Link map and generated MCP discovery metadata (`available:false`, static bundle) |
| `.well-known/nsdeploy.json`, `.well-known/nsdeploy-agent.json` | Generated discovery copies; useful mainly at a domain root |
| `.nojekyll` | Keeps dot-directory discovery files on GitHub Pages |
| `runtime/` | Official reference runtime copied unchanged, Apache-2.0; see `NOTICE.md` |
| `LICENSE`, `NOTICE.md` | MIT for WarungAgent's own code; third-party attribution |
| `tests/core.test.js`, `tests/actions.test.mjs` | Local tests; optional in public repo, harmless to publish |

Submission-support files, not required by the site runtime:
`README.md`, `SPEC_ADAPTER.md`, `SUBMIT_CHECKLIST.md`, `TEST_LOG.md`,
`VIDEO_SCRIPT.md`.

Network URL after hosting is the folder URL plus the network name, for
example `https://example.com/warungagent/warung_agent`. Other sites calling
it get the read-only bridge actions above; applying a cart points back to
this page.

## Privacy and trust

- BYOK chat: visitor messages and page data the assistant reads go to the
  LLM provider the visitor chooses. The page says this before the settings.
- Deterministic panel: local rule-based audit, no model provider, no key.
- No publisher-funded proxy and no embedded key. Visitors/judges bring their
  own key or Connect account.
- Outbound peer policy is closed and `allowed_peers` is empty. Inbound
  bridge reads return only public demo data, parser output for caller text,
  and drafts; no visitor cart or personal record is shared.
- Demo prices/stock are in `app-core.js`. A real stall must replace them with
  its own confirmed catalog/feed before real use.

## Run and test locally

Serve with the official skill server so public JSON files get CORS headers
and the sandbox worker gets its CSP:

```bash
# From ~/workspace/hackathon, with the official repo beside this folder:
node agentic-web-official/skills/agentify-website/scripts/serve_site.mjs \
  open-agentic-web-warungagent --host 127.0.0.1 --port 18080
# Open http://127.0.0.1:18080/
```

Rebuild generated network/discovery/bridge files after changing HOCON or
manifest:

```bash
cd open-agentic-web-warungagent
node ../agentic-web-official/skills/agentify-website/scripts/build_network.mjs \
  warung_agent.hocon --manifest agent-manifest.json
node ../agentic-web-official/skills/agentify-website/scripts/build_network.mjs \
  warung_agent.hocon --manifest agent-manifest.json --check
```

Tests and conformance:

```bash
node tests/core.test.js
node tests/actions.test.mjs
# Official checker, no real-model key:
env -u CONFORMANCE_OTARI_API_KEY node \
  ../agentic-web-official/conformance/check_site.mjs \
  http://127.0.0.1:18080/ --local-site
```

The checker needs a Chrome/Chromium whose sandbox can start. In this VM it
could not, for environment reasons recorded in `TEST_LOG.md`; rerun it on the
hosted HTTPS URL and, if needed, a normal desktop Chrome before submission.

## Hosting headers

Serve these with `Access-Control-Allow-Origin: *`:
`agent-manifest.json`, `warung_agent.network.json`, `links.json`,
`agent-mcp.json`, `.well-known/nsdeploy.json`,
`.well-known/nsdeploy-agent.json`.

Serve `runtime/sandbox-worker.js` with:

```text
Content-Security-Policy: default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'
```

Do not send `X-Frame-Options` or `frame-ancestors` for `bridge/`; other
agent sites load the bridge in a hidden frame. Use HTTPS in production.
GitHub Pages is the planned first host; verify CORS live after publish and
fall back to Cloudflare Pages `_headers` if GitHub does not send the header.

## Limitations

- Parser is intentionally narrow: catalog aliases, Indonesian number words
  1–12, digits, `x2`, simple negations, pickup/delivery, name, and time.
  Anything else is flagged as unknown.
- One front agent, not a multi-agent delegation graph. The five stages are
  deterministic audit stages inside the parser tool. Stage 1 accepts one
  agent; the checker notes §6 asks for two.
- No real inventory, payment, WhatsApp sending, accounts, delivery, or order
  tracking.
- Real-model tool-call reliability with a visitor key still needs a live
  BYOK test by Ahmad; the no-key checker run skips the real model request.
- Hosted HTTPS/CORS and page check still need verification after publish.

## AI assistance and third-party disclosure

This project was built with AI assistance (Muse) under Ahmad Fuadi's
direction and explicit approval to copy/run the official reference runtime
and checker after an execution-risk warning. The submission video must be
narrated by Ahmad personally. `runtime/` is copied unchanged from
`cognizant-ai-labs/agentic-web` commit
`287d599e180256b79786e30e5a435ef6de88050e` under Apache-2.0;
`site.js`/`assistant.css` are adapted from its templates. See `NOTICE.md`.
No endorsement by the sponsors, Otari, or nsdeploy is claimed.
