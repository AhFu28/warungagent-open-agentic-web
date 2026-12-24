# Submit Checklist — Open Agentic Web Challenge (WarungAgent)

Deadline: **11 Jan 2027 08:00 PT = 11 Jan 2027 23:00 WIB**.
Judging: 11–18 Jan 2027 PT — site must stay live, free, unrestricted.
Status today: **local prototype only. Nothing registered, published, or submitted.**

## Muse can prepare (no account needed)

- [x] Static site + deterministic demo (`index.html`, `app.js`, `app-core.js`)
- [x] `agent-manifest.json`, `warung_agent.network.json`, `links.json`
- [x] `runtime.js` adapter + `site-actions.js` registered actions
- [x] Core tests passing (`node tests/core.test.js`, see `TEST_LOG.md`)
- [x] English README + judge summary, human video script + shot list
- [ ] Devpost description draft (English): problem, demo flow, architecture,
      trust boundary, AI-assistance disclosure, limitations
- [ ] Screenshot list + alt text (take after hosting): hero, clean order,
      audit warning, external simulator, manifest JSON
- [ ] Run official validator/conformance check in a reviewed step
      (see `SPEC_ADAPTER.md` VERIFY #3) and fix findings
- [ ] Add MIT `LICENSE`, final repo file list, remove prototype placeholders
      that fail verification (bridge / `.well-known` if wrong)

## Ahmad's clicks (manual — held until he opens them)

1. **Devpost account + Join Hackathon**
   https://cognizant-agenticweb.devpost.com/ — register/join so updates and
   submission form are available. Confirm eligibility answers personally
   (age of majority, Indonesia not in exclusion list; sponsor confirmation
   is theirs, not ours to claim).
2. **Choose + approve public hosting** (e.g. GitHub Pages repo publish).
   Muse prepares files; publishing under Ahmad's account is his click.
   Verify HTTPS + CORS on manifest/network/links after deploy.
3. **Optional Otari account/credits** — only if we decide to claim them;
   demo must keep working without credits or any API key.
4. **Record video** — own voice, <2 minutes, browser footage, per
   `VIDEO_SCRIPT.md`. No AI narration, no copyrighted music.
5. **Upload video public to YouTube** and copy the link.
6. **Submit on Devpost** before 11 Jan 2027 23:00 WIB:
   public site URL, English text description, YouTube link, screenshots.
   Double-check the site loads logged-out / incognito.
7. **Keep site live through 18 Jan 2027 PT**; no behavior changes that break
   the demo during judging.
8. **If winner:** affidavit/tax forms within 10 business days (possible
   W-8BEN), identity/payout details, wire/FX/tax are winner's responsibility.

## Pre-submit gates (all must pass)

- [ ] Spec version + validator: `SPEC_ADAPTER.md` VERIFY #1–#3 cleared
- [ ] Hosted URL loads in a current browser, logged out, no key required
- [ ] Manifest/network/links fetchable cross-origin (CORS) over HTTPS
- [ ] Three preset demos produce the same results as local tests
- [ ] External-call story honest: real peer with consent, or simulator labeled as such
- [ ] Video <2:00, entrant narration, public YouTube, no third-party music/trademarks
- [ ] Description in English, AI assistance disclosed, no eligibility/conformance overclaim
- [ ] Screenshots match the live site
- [ ] Submit at least 24 hours before deadline; keep confirmation screenshot

## Do not do

- Do not claim "conforming", "eligible", or "submitted" before each is true.
- Do not put any API key in the repo, manifest, video, or Devpost text.
- Do not make the demo depend on Otari credits, a paid model, or a backend.
- Do not send real WhatsApp messages or use a real stall's number/data
  without that owner's explicit consent.

## Verification update — 24 Dec 2026 evening

Supersedes conflicting lines above. Full evidence in `SPEC_ADAPTER.md`
"Verification update".

- Spec version resolved: MVP Profile 0.2 or 0.3, same apart from links/typos
  (official repo FAQ). Build to 0.3.
- **Critical gap:** deterministic no-LLM page alone is expected to FAIL
  Stage 1 `page.runs`. Site must also run the network on a real model via
  BYOK (visitor/judge key, default router hosted Otari) while deterministic
  code stays as grounded `website_*` site actions + labeled no-key demo.
- Official validator: `conformance/check_site.mjs` (judges run the same
  script), Node 22+ + Chrome 120+, no npm packages, real-model key optional
  via `CONFORMANCE_OTARI_API_KEY` low-limit env var. Downloading/running
  official repo code and copying the reference runtime need Ahmad's
  explicit approval first; read before run.
- `.well-known/nsdeploy.json` current content is a guess: remove before
  publish (subpath hosting) or regenerate exact
  `nsdeploy.json` + `nsdeploy-agent.json` copies at a domain root.
  Add `.nojekyll` on GitHub Pages.
- Bridge placeholder: generate real `bridge/` via build or drop the bridge
  claim; do not publish a fake bridge. No `actions.json` in current bundle.
- Peer call optional for Stage 1 (`page.partner` warns only); consent card
  mandatory before any real peer contact. Simulator must stay labeled.
- Hosting: GitHub Pages primary (existing AhFu28 account, public repo,
  free, ≤1 GB, soft 100 GB/month; CORS header observed not guaranteed —
  verify M2/N2 live, fallback Cloudflare Pages with `_headers` CORS, free
  500 builds/month, 20k files, 25 MiB/file; new account is Ahmad's click,
  stop if card demanded).
- Keep site live through 18 Jan 2027 17:00 PT; winners may be asked longer.
- Otari free credits: first 100, reported run out 24 Nov; do not depend on
  them. Judges bring/pay for their own model key.

### Ahmad's exact clicks, in order (when he opens manual)

1. Approve (chat) downloading/copying the official reference runtime and
   running `conformance/check_site.mjs` + `build_network.mjs` after Muse
   reads them. No approval = own-runtime build path.
2. Devpost: create/login account at https://cognizant-agenticweb.devpost.com/
   and Join Hackathon; confirm eligibility answers personally.
3. Hosting publish: create public GitHub repo under AhFu28, push prepared
   files (Muse prepares; publish click is Ahmad's), Settings → Pages →
   Deploy from branch `main` / root; confirm HTTPS URL loads logged-out.
   Fallback only if CORS fails: Cloudflare account + Pages drag-and-drop,
   stop if a card is required.
4. Optional own BYOK test key: Otari/OpenRouter account + low-limit key,
   entered only in the site's settings panel / local env var, never in
   chat, repo, manifest, or video. Skip if unwilling; checker real-model
   request can be skipped, but an untested model path is a judging risk.
5. Record <2:00 video in own voice over browser footage per
   `VIDEO_SCRIPT.md`; upload public to YouTube; copy link.
6. Submit on Devpost ≥24h before 11 Jan 2027 23:00 WIB: public site URL,
   English description with AI-assistance disclosure, YouTube link,
   screenshots. Keep confirmation screenshot.
7. Keep site live and behavior-frozen through 18 Jan 2027 17:00 PT.
8. If winner: affidavit/tax (possible W-8BEN) within 10 business days.

## Execution-risk blocker — 24 Dec 2026 20:38 WIB

- [x] Ahmad approved copying official reference runtime + running checker.
- [x] Official repo cloned to `~/workspace/hackathon/agentic-web-official/`
      at `287d599e180256b79786e30e5a435ef6de88050e`; license/runtime/template/
      conformance docs audited as plain text (Apache-2.0; Otari template
      router `https://api.otari.ai/api/v1`, `mock: false`; model
      `alibaba/qwen3.8-flash`).
- [ ] **Renewed Ahmad approval after execution-risk warning.** The clone
      triggered a system security notice: external content failed an
      execution-risk check and processing/copying/running it can run code.
      Until Ahmad agrees again after that plain warning, do not copy runtime,
      run `build_network.mjs`, run `check_site.mjs`, publish, or claim any
      checker PASS/FAIL.
- [ ] After renewed approval: copy runtime unchanged with attribution,
      author `warung_agent.hocon`, generate network/agent-mcp/bridge,
      remove or regenerate `.well-known`, add `.nojekyll`, adapt manifest
      BYOK/Otari, run local tests, serve loopback, run checker
      `--local-site` without API key, fix FAILs, update TEST_LOG.

## Execution update — 24 Dec 2026 20:39 WIB approval

Supersedes the execution-risk blocker above.

- [x] Ahmad renewed approval after plain execution-risk warning:
  “Tetap lanjut copy runtime + run checker tanpa API key.”
- [x] Official reference `runtime/` copied unchanged with Apache-2.0
  license/README; attribution in `NOTICE.md`; own-code MIT `LICENSE` added.
- [x] BYOK assistant mounted (`site.js`, `assistant.css`), default router
  Otari `https://api.otari.ai/api/v1`, `mock:false`, model
  `alibaba/qwen3.8-flash`; deterministic no-key panel retained and labeled.
- [x] `warung_agent.hocon` authored; official build + `--check` OK, no
  warnings. Generated network, agent-mcp, `.well-known` pair, real bridge
  page/manifest. `.nojekyll` added. Old `runtime.js` adapter, inert BYOK
  fields, guessed discovery content, and bridge placeholder removed.
- [x] Grounded actions: three public reads shared through bridge; cart
  write own-page only and confirmation-gated with resulting cart/total.
- [x] Local tests: 11 core + 6 action tests PASS. Syntax/JSON PASS.
- [x] Official checker loopback, no key: all published-file criteria PASS;
  WARN S2 HTTPS local-only; page check ERROR because Chrome sandbox cannot
  start in this VM; final FAIL exit 2 for unfinished page check only.
  Do not claim Stage 1 PASS yet.
- [ ] Publish HTTPS hosting (Ahmad click) and rerun official checker on
  hosted URL where Chrome sandbox starts; verify CORS/bridge/logged-out.
- [ ] Ahmad BYOK real-model test with own low-limit key in site settings
  only; delete saved setup and close tab afterwards.
- [ ] Devpost join/eligibility, screenshots, own-voice video, YouTube
  upload, submit ≥24h before deadline, keep live through judging.

### Publish file list

Publish folder contents: `index.html`, `assistant.css`, `app.js`,
`app-core.js`, `warung-page.js`, `site.js`, `site-actions.js`,
`agent-manifest.json`, `warung_agent.hocon`, `warung_agent.network.json`,
`links.json`, `agent-mcp.json`, `.well-known/`, `.nojekyll`, `bridge/`,
`runtime/`, `LICENSE`, `NOTICE.md`, `README.md`, `tests/`.
Support docs `SPEC_ADAPTER.md`, `SUBMIT_CHECKLIST.md`, `TEST_LOG.md`, and
`VIDEO_SCRIPT.md` may stay in repo or be excluded from the deployed site;
they are not runtime requirements. Never publish any API key.
