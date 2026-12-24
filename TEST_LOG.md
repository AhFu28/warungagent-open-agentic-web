# Test Log — WarungAgent prototype

Environment: Node v24.22.1, Python 3.12.3 (built-ins only, nothing installed).
Date: 24 Dec 2026.

## Core logic tests

Command:

```bash
node tests/core.test.js
```

Result: **11 tests passed, exit 0.**

```text
PASS parse happy path
PASS number words + negation + delivery
PASS free delivery threshold
PASS sold out + unknown
PASS stock cap
PASS qty after item
PASS whatsapp summary
PASS agent trace + boundaries
PASS empty input
PASS manifest/network consistency
PASS no key or storage usage

11 tests passed
```

Coverage highlights:

- Indonesian parse: digits, number words (tiga/satu), qty after item,
  `x2` notation, negation ("tanpa sambal"), pickup/delivery, name, time.
- Money: subtotal, Rp5.000 delivery fee, free delivery at Rp100.000,
  rupiah formatting (`Rp46.000`).
- Safety: sold-out refused, quantity capped at stock, unknown phrase
  ("pizza") flagged not guessed, empty input fails honestly,
  `needsHumanConfirmation` always true.
- Descriptors: manifest/network/links valid JSON, front agent exists,
  agent names unique, internal references resolve, `sly_data` deny-by-default
  on every agent, peer policy closed with empty allowlist.
- Privacy guard: shipped JS/HTML contains no `localStorage`,
  `sessionStorage`, cookies, or embedded API-key patterns.

## Bugs found by tests during build (fixed)

1. `12.30` parsed as `12:00` — `normalize()` stripped the dot before time
   extraction. Fix: extract time from raw text first.
2. `kerupuk x2` parsed as qty 1 — quantity token regex only stripped a
   trailing `x`. Fix: also strip leading `x` before digits.

## Syntax + local HTTP checks

```bash
for f in app-core.js app.js runtime.js site-actions.js tests/core.test.js; do node --check "$f"; done
python3 -m http.server  # ephemeral local port, fetch each public file
```

Result: syntax OK for all 5 JS files; HTTP 200 for `/index.html`,
`/agent-manifest.json`, `/warung_agent.network.json`, `/links.json`,
`/runtime.js`, `/site-actions.js`, `/app-core.js`, `/app.js`,
`/bridge/action-bridge.html`; all JSON parsed successfully.

## Not tested / not claimed

- No real browser rendering test (no browser automation in this build);
  UI logic is plain DOM over the tested core. Visual check needed after hosting.
- Official spec validator/conformance suite **not run** (external code not
  downloaded/run in this build) — see `SPEC_ADAPTER.md` VERIFY #3.
- No CORS/HTTPS/peer-site test possible until public hosting exists.
- No LLM/BYOK/Otari path tested; default demo needs none.

## Reference-runtime build — 24 Dec 2026 evening

Approval: Ahmad renewed approval after execution-risk warning at 20:39 WIB.
Official source: `cognizant-ai-labs/agentic-web` commit
`287d599e180256b79786e30e5a435ef6de88050e`, already cloned locally.
No installs, signup, publish, submit, API key, or user token.

### Build

```bash
node ../agentic-web-official/skills/agentify-website/scripts/build_network.mjs \
  warung_agent.hocon --manifest agent-manifest.json
node ../agentic-web-official/skills/agentify-website/scripts/build_network.mjs \
  warung_agent.hocon --manifest agent-manifest.json --check
diff -qr ../agentic-web-official/skills/agentify-website/runtime runtime
```

Result: build OK, `--check` OK, no warnings. One agent
`warung_front_agent`, 4,566 instruction chars, four toolbox website actions,
CRUSE `render_cruse` added by runtime, bridge shares
`bridge/bridge-actions.js` reads. Generated:
`warung_agent.network.json`, `agent-mcp.json`,
`.well-known/nsdeploy.json`, `.well-known/nsdeploy-agent.json`,
`bridge/action-bridge.html`, `bridge/agent-manifest.json`.
Runtime copy diff clean (unchanged).

### Local tests

```bash
node tests/core.test.js
node tests/actions.test.mjs
```

Result: **11 core tests passed + 6 action tests passed, exit 0.**
New coverage: manifest/HOCON/network/sample-query/router/model consistency,
generated discovery/bridge files, `.nojekyll`, runtime license present, no
embedded key in WarungAgent code, BYOK mount/privacy/no-key labels, local
action effects, bridge read-only subset with public caller origins, grounded
Rp95.000/Rp46.000 totals, atomic refusals (sold-out, over-stock, unknown,
duplicate, stale version), confirmation-dialog details/refusal, approved
cart write updates shared state once with `sent:false, final:false`.
Syntax check passed for own JS/test files; JSON parse passed for manifest,
network, links, agent-mcp, both discovery files, and bridge manifest.

### Loopback serve + official conformance checker

Server: official `serve_site.mjs`, `http://127.0.0.1:18080/`.
HTTP 200 verified for `/`, manifest, network, links, agent-mcp, both
`.well-known` files, bridge page, `runtime/index.js`, and
`runtime/sandbox-worker.js`. Public JSON/discovery sent
`Access-Control-Allow-Origin: *`; sandbox worker sent
`Content-Security-Policy: default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'`.

Checker command (real-model key unset):

```bash
env -u CONFORMANCE_OTARI_API_KEY node \
  ../agentic-web-official/conformance/check_site.mjs \
  http://127.0.0.1:18080/ --local-site
```

Exact outcome:

- Key line: `CONFORMANCE_OTARI_API_KEY is not set`, real Otari request
  skipped, everything else runs and result can still PASS.
- Published-file criteria **all PASS**: S1; M1, M2, M3, M4, M5; L1;
  N1–N12; F1; R1.
- **WARN S2 site.https** only: HTTP on this computer is fine for testing;
  published site must use HTTPS.
- INFO: visitor supplies own key; one agent accepted by Stage 1 although
  §6 asks for two; network lists site actions by `website_*` name.
- Page check **ERROR / not finished**: Chrome/Chromium sandbox could not
  start in this VM. Attempts with already-installed cached Chrome failed for
  root-without-`--no-sandbox`, AppArmor/user-namespace, and SUID
  `NoNewPrivs=1`/seccomp restrictions. Checker forbids `--no-sandbox`; it
  was not bypassed.
- Final checker line: **Result: FAIL**, exit **2**, because page check did
  not finish. Checker text says files meet Stage 1 criteria and page-check
  error is a check-environment problem, not proof the page fails.

Conclusion: no site-file FAIL to fix locally. Do not claim Stage 1 PASS
until hosted HTTPS rerun completes page check (`page.runs`,
`page.grounded`, `page.partner`, model request skip/pass) in a Chrome whose
sandbox starts. Real-model BYOK behavior also remains untested without
Ahmad's own low-limit key.
