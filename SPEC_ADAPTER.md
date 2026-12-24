# Spec Adapter & Conformance VERIFY List — WarungAgent

Purpose: map this prototype to the Open Agentic Web requirements **without
overclaiming**. Anything marked VERIFY must be checked against the official
rules/spec/reference runtime (with the entrant's Devpost account where needed)
before the words "conforming" or "submitted" are used anywhere.

## Sources read (24 Dec 2026)

- Official rules: https://cognizant-agenticweb.devpost.com/rules
  - Submission period 11 Nov 2026 20:00 PT – **11 Jan 2027 08:00 PT**
    (= 11 Jan 2027 23:00 WIB). Judging 11–18 Jan PT. Winners ~19 Jan PT.
  - Project: working open agentic website, standard open web tech,
    conforming to the spec at https://github.com/cognizant-ai-labs/agentic-web
    **as of the start of the Submission Period**.
  - Public URL must contain: conforming `.json` describing agent network +
    capabilities; a `runtime` file that runs the network in the browser; an
    interface for users/agents; optional LLM/key configuration interface;
    network should interact with the website, optionally other agentic
    websites, and/or be callable by other agentic websites.
  - Publicly accessible, runs consistently in a current browser, free and
    unrestricted for judging until judging ends.
  - Text description; demo video **< 2 minutes**, browser footage, **entrant
    explaining the project**, public on YouTube; screenshots.
  - All submission materials in English or with English translation.
  - Original work; third-party SDK/API/data only if authorized.
- Spec: `docs/worldwide_agentic_web_mvp_spec.md`, **MVP Profile 0.3,
  18 Nov 2026** (repo main, read 24 Dec 2026).
- Reference example: `examples/marrow_point_pizza_agentified/`
  (`agent-manifest.json`, `little_oven_pizza.hocon`, site actions, bridge).

## How this prototype maps

| Requirement (rules/spec) | WarungAgent artifact | Status |
|---|---|---|
| Public `.json` describing network + capabilities | `agent-manifest.json` (networks: name/front_man/hocon, peer policy, actions) + `warung_agent.network.json` (metadata, llm_config, max_steps, commondefs, tools[] agents with function/instructions/tools, deny-by-default `sly_data`) | Built to observed shape; VERIFY version |
| Runtime file runs network in browser | `runtime.js` adapter + `app-core.js` deterministic engine; loads/validates published descriptors when hosted, embedded fallback on `file://` | Built; VERIFY vs reference nsDeploy runtime expectations |
| Interface for users/agents | `index.html` order panel + trace + draft; external-agent simulator calling `handleExternalRequest` | Built locally; needs public hosting |
| Optional LLM/key config interface | BYOK panel in UI (inert, stores nothing) + manifest `llm_router` deterministic-local note | Adapter surface only; VERIFY Otari/BYOK expectations |
| Interact with website | Site actions `get_warung_state`, `parse_order_text`, `set_cart_quantities`, `draft_whatsapp_summary` with read/write effect classes; human click gates cart write | Built locally |
| Callable by other agentic websites | Published manifest/network + `links.json` + `linking.exports`; simulator proves request/response shape (`sent:false, final:false`) | Shape built; VERIFY peer loading, CORS, consent card, bridge |
| Consent before third-party contact | Peer policy closed, `allowed_peers: []`, no peer bound; UI copy states consent requirement | Policy declared; no peer call implemented |
| Private context deny-by-default | Every agent `allow.to_downstream.sly_data: []`, `to_upstream: []`; tested | Built + tested |
| Bounded execution | `max_steps: 8`; deterministic single pass; no loops, no remote calls | Built |
| Observable execution | Agent trace panel (agent, action, detail); runtime descriptor source + validation problems shown | Built |
| English materials | README + judge summary in English; UI Indonesian-first with English summary | Built; Devpost description still to write |
| Video <2 min, entrant explains | `VIDEO_SCRIPT.md` human narration script + shot list | Script ready; recording is Ahmad's click |
| Screenshots | Not taken yet | TODO after hosting |

## VERIFY before submit (blockers, in order)

1. **Spec version.** Rules say conform to the spec *as of the start of the
   Submission Period* (11 Nov 2026). The spec file on main is MVP Profile
   0.3 dated 18 Nov 2026 and the repo says it evolves frequently. Confirm
   which version judges apply (office-hour summary says Stage 1 is pass/fail
   against the minimum viable spec in the submission requirements) and diff
   manifest/network fields against that version + the repo conformance tests.
2. **Reference runtime vs own runtime.** Office-hour Q&A says the provided
   runtime is one example and own runtimes are allowed if spec-compliant.
   Confirm a deterministic no-LLM runtime passes Stage 1, or whether judges
   expect the nsDeploy runtime / a model-backed path (BYOK/Otari). If a model
   path is required, add it as enhancement only; catalog facts stay local.
3. **Validator.** Repo skills include a validation script
   (`skills/agentify-website/scripts`, e.g. build/check network). It was
   **not** downloaded or run here (no external install/run in this build).
   Run it in a reviewed step before submission and fix every error.
4. **Hosting + CORS.** Choose static host (e.g. GitHub Pages). Verify
   `agent-manifest.json`, `warung_agent.network.json`, `links.json` are
   public GET with CORS headers other origins can fetch; HTTPS required
   outside local development. Keep the site live and unchanged in behavior
   through judging (18 Jan 2027 PT).
5. **Peer call proof.** Decide whether to wire one real peer (consent card:
   origin, purpose, ≤140-char request preview; key never sent to peer) or
   rely on "callable by others" via published descriptors + simulator.
   Rules say "should", office hours highlight consent pop-up as a signal.
6. **Actions bridge.** `bridge/action-bridge.html` is a placeholder. Verify
   whether the applicable spec expects a working bridge/action transport for
   cross-site actions, or whether same-site actions suffice for MVP.
7. **`.well-known` layout.** `.well-known/nsdeploy.json` here is a guess at
   optional discovery metadata. Verify exact expected paths/fields or remove
   it; wrong discovery files are worse than none.
8. **BYOK/Otari.** Optional per rules. If claiming Otari credits, that needs
   Devpost registration + Otari account (Ahmad's clicks) and feedback email.
   Do not make the demo depend on credits.
9. **Eligibility/payout.** Indonesia is not in the rules' exclusion list;
   entrant must be age of majority. Winner affidavit/tax forms (possible
   W-8BEN), wire/FX fees, and prize delivery are Ahmad's paperwork if won.
   Nothing here claims eligibility is confirmed by the sponsor.
10. **Originality/IP.** Confirm no copied code/assets; add MIT `LICENSE` for
    own code before publishing; keep AI-assistance disclosure in Devpost
    description and README.

## Adapter decisions (deliberate)

- **Deterministic first.** Price/stock/total are facts; a rule engine is the
  correct inference for them and makes judging reproducible without keys.
  An LLM, if added, rephrases and clarifies — it never overrides the catalog.
- **Draft-only writes.** The strongest trust story for UMKM: the agent cannot
  send, charge, or cook. Every external effect needs a human click.
- **Closed peer policy by default.** Interoperability is published
  (manifest/network/links) without silently contacting anyone.

## Verification update — 24 Dec 2026 evening (read-only, official sources)

Sources: Devpost rules + office-hour Q&A summary 24 Nov 2026
(https://cognizant-agenticweb.devpost.com/updates/47965-office-hour-nov-24-9am-pt-q-a-summary),
official repo README, spec, `conformance/README.md`, and
`skills/agentify-website/references/bundle_and_hosting.md` at
https://github.com/cognizant-ai-labs/agentic-web (main, read 24 Dec 2026).
Nothing was downloaded, installed, run, published, or registered in this step.

### Resolved blockers

1. **Spec version — RESOLVED.** Rules pin the spec "as of the start of the
   Submission Period" (11 Nov 2026). Repo FAQ now answers directly:
   "MVP Profile 0.2 or 0.3. They are the same apart from fixed links and
   typos." Building to the current 0.3 text is therefore the judged target;
   no separate 0.2 diff is needed.
2. **Validator — IDENTIFIED, not yet run.** The official Stage 1 checker is
   `conformance/check_site.mjs` in the official repo; judges run the same
   script on every submission after close. It needs Node.js 22+ and
   Chrome/Chromium 120+, no npm packages. Commands (from repo root):
   - Hosted: `node conformance/check_site.mjs https://your-site.example/`
   - Local pre-publish: serve the folder on loopback, then
     `node conformance/check_site.mjs http://localhost:8080/ --local-site`
   - `--files-only` always reports FAIL by design and is not for judging.
   - The one real model request is optional: without a
     `CONFORMANCE_<PROVIDER>_API_KEY` env var (e.g.
     `CONFORMANCE_OTARI_API_KEY`) it is skipped and the result can still
     PASS, with the skip stated. Use a low-spending-limit key made for this,
     never an everyday key; the page never receives it.
   Running it requires obtaining the official repo code first. That download
   + run is a separate reviewed step needing Ahmad's approval (external code
   rule); read the script before executing. Community validators (e.g.
   Agent Atlas) are not official; never paste a key into one.
   `skills/agentify-website/scripts/build_network.mjs --check` additionally
   validates/builds published files from a `<network>.hocon` source; we do
   not have a `.hocon` yet, only the resolved `.network.json`.
   `check_partner.mjs` checks a live site as another site's browser sees it
   (CORS, parse/validation, action bridge loads).
3. **Own runtime allowed; deterministic no-LLM alone — EXPECTED STAGE 1
   FAIL.** Office hour: the provided runtime is one example; own runtimes
   are allowed if spec-compliant. But the conformance page check
   `P1 page.runs` passes only when the page sends a model request carrying
   a published agent's instructions to a router off the visitor's computer
   and uses the check's scripted answer. `M4 manifest.router` needs a path
   that runs the network on a model: https `base_url`, or a usable
   `byok_router`. Our current manifest (`base_url: null`, `mock: true`, no
   `byok_router`) is REVIEW settled by `page.runs`, and our page sends no
   model request, so as-is it is expected to FAIL Stage 1. This is a
   prediction from the published check logic, not a run result.
   Spec §3.1/§4/§6 agree: browser runtime runs the graph on a default
   router/model or visitor BYOK; local/browser inference may satisfy the
   interface, but the checker states it cannot tell in-browser inference
   from a script, so such a page passes only when a visitor key runs the
   network through a router the checker can see.
   **Fix (recommended):** adopt the reference runtime
   (`skills/agentify-website/runtime/`, copied unchanged; Apache-2.0 repo)
   with BYOK default router hosted Otari `https://api.otari.ai/api/v1`,
   `mock: false`, and a matching model in the network `llm_config`
   (template default `alibaba/qwen3.8-flash`; VERIFY availability at build
   time). Visitors/judges bring their own key or Connect with
   Otari/OpenRouter; office hour Q17: judges pay for their own LLM tokens,
   sites should not supply tokens. Keep the deterministic engine as the
   grounded site actions (`website_*` tools) and as a clearly labeled
   no-key demo panel; catalog price/stock/total still never come from the
   model. Alternative: write our own OpenAI-compatible model loop + BYOK
   panel + consent UI (allowed, "a big job", higher conformance risk).
   Publisher-funded proxy (e.g. Cloudflare Worker holding a key) is not
   recommended: public URL abuse, spending cap, account/card risk.
   Copying reference runtime code into the site is external code adoption:
   needs Ahmad's explicit approval before download/copy.
4. **Otari credits — do not depend on them.** Office hour 24 Nov: credits
   went to the first 100 participants and have run out; a new round may be
   announced. README still describes claiming; treat credits as unavailable
   unless Devpost announces otherwise. Demo must work with visitor BYOK and
   the deterministic no-key panel.
5. **`.well-known` layout — our file is a guess; REMOVE or REGENERATE
   before publish (not deleted in this step).** Spec §3.3: discovery
   metadata is optional, not required for conformance or peer execution,
   and spec text puts it under `.well-known/nsdeploy/`. The reference build
   instead writes two files: `.well-known/nsdeploy.json` (a copy of the
   manifest's `linking`) and `.well-known/nsdeploy-agent.json` (a copy of
   `agent_mcp`), plus root `agent-mcp.json`; the bundle doc acknowledges
   the spec discrepancy and says keep those names. The browser runtime does
   not read them; nsdeploy's linker reads the first and falls back to
   `agent-manifest.json`. Tools look at the domain root, so on a project
   subpath (e.g. `ahfu28.github.io/<repo>/`) they help nobody. Our current
   `.well-known/nsdeploy.json` custom content matches neither copy.
   Decision: delete it before publish, or regenerate the exact pair if the
   site is ever served at a domain root. Add `.nojekyll` on GitHub Pages or
   Jekyll strips dot-directories.
6. **Bridge — placeholder must be replaced if we claim callable actions.**
   Reference bundle: `bridge/action-bridge.html` and
   `bridge/agent-manifest.json` written by the build, optional
   `bridge/bridge-actions.js` (shared reads/writes) and
   `bridge/write-window.js`. Cross-site action transport is an extension,
   not required for MVP conformance (spec §3.2/§3.3); the conformance
   checker does not fail a site for the bridge, but `check_partner.mjs`
   verifies it loads. Our placeholder bridge must not be published as if
   functional: either generate the real bridge via the skill build, or
   remove the `actions.bridge` claim and state same-site actions only.
   Note: current bundle layout has no `actions.json`; actions are
   `site-actions.js` + manifest `actions.agentTools` (office-hour Q10
   mentioning `actions.json` is superseded by the current repo layout).
   Our network already names `website_*` tools and the manifest lists
   `actions.agentTools`, which is the form `network.grounded` accepts.
7. **Peer call / consent evidence — optional for Stage 1, strong for
   Stage 2.** Rules: network "should" interact with the website,
   "optionally" other agentic websites, "and/or" be callable by others.
   Conformance `P5 page.partner` only warns. Spec §3.2: if we do contact a
   peer, consent is MUST before contact (origin + purpose, approval each
   time unless user explicitly relaxes), key never sent to peer, peer runs
   in caller's browser on caller's router. Spec §6 interoperability demo
   includes loading a second origin's network, so one real peer with a
   visible consent card is credible Stage 2 evidence, but not a Stage 1
   gate. Honest options: (a) reference runtime + one stable official/
   community peer in `allowed_peers` + agent `tools` URL, tested live;
   (b) no peer, closed policy, simulator labeled as simulator. Never fake
   a peer call. VERIFY peer stability/CORS before choosing (a); a dead peer
   in judging is worse than none.
8. **Hosting — recommendation: GitHub Pages primary, Cloudflare Pages
   fallback.** Spec/bundle: any static host; serve `agent-manifest.json`,
   `<network>.network.json`, `links.json`, `agent-mcp.json`, and the two
   `.well-known` files with `Access-Control-Allow-Origin: *`; HTTPS in
   production; no `X-Frame-Options`/`frame-ancestors` on `bridge/`.
   - GitHub Pages (recommended): Ahmad already has GitHub AhFu28, no new
     signup. Free for public repos; published site ≤1 GB, soft bandwidth
     100 GB/month, soft 10 builds/hour (official GitHub docs). Project site
     URL is a subpath; runtime resolves files relative to the manifest
     folder, and conformance accepts folder/network/page URLs. CORS:
     GitHub documents no custom-header mechanism on github.com Pages;
     `Access-Control-Allow-Origin: *` on Pages responses is widely observed
     (including by other entrants) but not an official guarantee — VERIFY
     live after publish via `check_site.mjs` M2/N2 and a cross-origin fetch;
     if it fails, move to Cloudflare. Add `.nojekyll`. Note Pages terms:
     not a free host for an online business/e-commerce; WarungAgent is a
     mock demo with no real transactions, keep it that way on Pages.
   - Cloudflare Pages (fallback): root `*.pages.dev` HTTPS, explicit CORS
     via `_headers` (`/*` + `Access-Control-Allow-Origin: *`) and docs say
     static assets already default to `Access-Control-Allow-Origin: *`.
     Free plan limits (official docs): 500 builds/month, 1 concurrent,
     20,000 files/site, 25 MiB/file, 100 header rules; direct upload drag &
     drop ≤1,000 files. Needs a new Cloudflare account (Ahmad's click);
     VERIFY no card is required at signup and stop if one is demanded.
   - Either host: site live, free, unrestricted, logged-out, no key needed
     to load, through **18 Jan 2027 17:00 PT** (office hour; winners may be
     asked to keep it up a little longer). Freeze behavior after submit;
     submission editable until deadline 11 Jan 2027 08:00 PT.

### Still VERIFY (in order)

- V1. Ahmad approval to download/copy reference runtime + run official
  conformance/build scripts after reading them (external code). Without it,
  own-runtime path must be built and page-check discovery
  (`data-agent-check="input"` marks on custom chat) handled manually.
- V2. Author `warung_agent.hocon` source of truth; generate
  `.network.json`, `agent-mcp.json`, `.well-known` pair (or omit), and
  bridge via `build_network.mjs`; fix manifest `llm_router`
  (`base_url` Otari https, `mock: false`), network `llm_config` model
  matching router; VERIFY model id availability and tool-call reliability
  on a small model.
- V3. Run `check_site.mjs` on loopback (`--local-site`), fix every FAIL;
  then hosted URL, fix M2/N2 CORS if GitHub Pages header absent.
- V4. Real model path test with Ahmad's own low-limit BYOK key (his
  account, key never in chat/repo/video): agent calls `website_*` grounded
  actions, irreversible/write confirmation shown, key only to router.
- V5. Peer decision (real peer + consent vs labeled simulator) and, if
  real, live `check_partner.mjs` against that peer.
- V6. Eligibility/payout paperwork remains Ahmad's; Indonesia not in
  exclusion list is not sponsor confirmation.

## Execution attempt — 24 Dec 2026 20:38 WIB (blocked before copy/run)

Ahmad explicitly approved copying the official reference runtime and running
the official checker. The official repo
`https://github.com/cognizant-ai-labs/agentic-web` was cloned shallowly to
`~/workspace/hackathon/agentic-web-official/` at commit
`287d599e180256b79786e30e5a435ef6de88050e` (2026-12-23). Plain-text audit
confirmed: repo and runtime `LICENSE.txt` are Apache License 2.0; runtime
README says copy `skills/agentify-website/runtime/` unchanged into the site;
template manifest uses `base_url` and `byok_router`
`https://api.otari.ai/api/v1` with `mock: false`; template network model is
`alibaba/qwen3.8-flash`; conformance README says checker needs Node 22+ and
Chrome/Chromium 120+, no npm packages, real-model key optional and skipped
when unset.

However, the clone result triggered a system execution-risk security notice:
the external content must not be copied, run, built, tested, imported, or
otherwise processed as code until Ahmad is told in plain words that it failed
the execution-risk check and processing it can run code, and he agrees to go
ahead after that warning. Therefore **no runtime files were copied, no
`build_network.mjs` or `check_site.mjs` was run, no local tests were rerun in
this step, and no PASS/FAIL checker result exists yet**. Next step is Ahmad's
renewed explicit approval after the risk warning; only then copy runtime with
Apache-2.0 attribution, author/build HOCON outputs, adapt BYOK/Otari, serve
loopback, and run checker without `CONFORMANCE_OTARI_API_KEY`.

## Execution update — 24 Dec 2026 20:39 WIB approval

Ahmad renewed approval after the plain execution-risk warning: “Tetap lanjut
copy runtime + run checker tanpa API key.” The official repo commit
`287d599e180256b79786e30e5a435ef6de88050e` was already cloned at
`~/workspace/hackathon/agentic-web-official/`. Scripts were read/audited
before running: build writes only generated network/discovery/bridge files;
serve binds loopback and sets CORS/CSP; checker reads the site, spawns
headless Chrome behind its guard proxy, reads `CONFORMANCE_*` keys only for
the optional real-model request, and was run with those variables unset.
No package install, signup, publish, Devpost join, video upload, API key, or
user token was used.

Implemented:

- `runtime/` copied unchanged from
  `skills/agentify-website/runtime/` (39 files, Apache-2.0 license/README
  included; `diff -qr` against official copy is clean). Attribution in
  `NOTICE.md`; WarungAgent own code MIT in `LICENSE`.
- BYOK assistant mounted near the top of `index.html` via adapted official
  `site.js` + `assistant.css`. Privacy copy states visitor messages and page
  data read by the assistant go to the visitor-chosen LLM provider.
  Deterministic panel remains below, explicitly labeled no-key/local.
- Manifest router is hosted Otari for both `base_url` and `byok_router`,
  `mock:false`. Network model is template `alibaba/qwen3.8-flash`.
- `warung_agent.hocon` is source of truth: one front agent,
  `warung_front_agent`, max_steps 12, CRUSE on, no partner tools, closed
  outbound peer policy. Official build generated
  `warung_agent.network.json`, `agent-mcp.json`,
  `.well-known/nsdeploy.json`, `.well-known/nsdeploy-agent.json`,
  `bridge/action-bridge.html`, and `bridge/agent-manifest.json`.
  Build and `--check` both OK with no warnings after instruction trimming
  (4,566 instruction chars).
- Grounded tools: `website_get_warung_state`,
  `website_parse_order_text`, `website_draft_whatsapp_summary` (reads), and
  `website_set_cart_quantities`. The cart write is deliberately effect
  `irreversible` in runtime terms so the browser always opens Ahmad's human
  confirmation dialog with resulting cart/subtotal/fee/total, even though a
  draft cart can be edited again. Refusals are atomic: unknown/duplicate id,
  sold-out, over-stock, bad quantity/fulfillment/time, and stale
  `expectedVersion` change nothing.
- Bridge is real, not placeholder: generated bridge page/manifest plus
  `bridge/bridge-actions.js` sharing only the three public reads with
  `callerOrigins:["*"]`. They return public demo catalog, parser output for
  caller-supplied text, and drafts. Cart write and visitor page state are
  not shared. No outbound peer is bound; simulator is labeled local.
- `.well-known` guess replaced by generated exact pair. `.nojekyll` added.
  Old deterministic `runtime.js` adapter and inert BYOK fields removed.

Checker result, exact:

- Served loopback with official `serve_site.mjs` on
  `http://127.0.0.1:18080/`. Public JSON/discovery files returned 200 with
  `Access-Control-Allow-Origin: *`; sandbox worker returned the expected CSP.
- Official `conformance/check_site.mjs --local-site` run with
  `CONFORMANCE_OTARI_API_KEY` unset (and, in later attempts, all
  `CONFORMANCE_*` unset): checker printed that the real Otari model request
  was skipped and the result could still PASS.
- Published-file criteria: **all PASS** — S1, M1–M5, L1, N1–N12, F1, R1.
  Only WARN was S2 HTTPS because loopback HTTP is for local testing; hosted
  site must be HTTPS. INFO notes: visitor supplies own key; one agent is
  accepted by Stage 1 although §6 asks for two; site actions are named
  `website_*` in the network.
- Page check: **ERROR / did not finish in this VM**, final checker result
  **FAIL exit 2** for that reason only. Chrome/Chromium sandbox could not
  start: root execution is refused without `--no-sandbox` (checker forbids
  that flag), cached Chrome as `nobody` hit AppArmor/user-namespace and
  SUID restrictions, and this VM process has `NoNewPrivs=1` plus seccomp so
  the SUID helper cannot gain root. The checker itself says this is a
  problem in the check environment, not proof the page fails. We did not
  weaken the checker with `--no-sandbox` or a wrapper.
- Therefore: **do not claim local Stage 1 PASS yet.** Remaining proof is
  rerun checker on hosted HTTPS URL in an environment where Chrome sandbox
  starts, plus Ahmad's optional low-limit BYOK real-model test.

Remaining VERIFY, superseding V1–V3 above:

1. Publish HTTPS hosting (Ahmad click), verify logged-out load, CORS M2/N2,
   bridge framing, and rerun official checker hosted. Fix any page-check
   FAILs that then appear.
2. Ahmad BYOK test with own low-limit key entered only in site settings:
   menu question, Indonesian order, draft, cart confirmation accept/decline,
   decline-payment/WhatsApp sample. Delete saved setup and close tab after.
3. Optional peer evidence remains optional. Current honest story is inbound
   callable network + read-only bridge, no outbound partner. Do not add a
   peer unless stable and consent-tested live.
4. Devpost join, eligibility confirmation, video narration/upload, submit,
   screenshots, and winner paperwork remain Ahmad's clicks.
