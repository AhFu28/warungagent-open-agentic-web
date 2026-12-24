"use strict";
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const core = require("../app-core.js");

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log("PASS", name);
}

// 1. Happy path Indonesian order with digits, pickup, time, name.
check("parse happy path", () => {
  const p = core.parseOrder("Saya mau 2 nasi ayam geprek dan 2 es teh, diambil jam 12.30, nama saya Budi");
  assert.strictEqual(p.fulfillment, "ambil");
  assert.strictEqual(p.customerName, "Budi");
  assert.strictEqual(p.pickupTime, "12:30");
  const geprek = p.items.find((i) => i.id === "nasi-ayam-geprek");
  const teh = p.items.find((i) => i.id === "es-teh");
  assert.strictEqual(geprek.qty, 2);
  assert.strictEqual(teh.qty, 2);
  const q = core.quote(p.items, p.fulfillment);
  assert.strictEqual(q.subtotal, 2 * 18000 + 2 * 5000);
  assert.strictEqual(q.deliveryFee, 0);
  assert.strictEqual(q.total, 46000);
});

// 2. Number words, negation, delivery fee.
check("number words + negation + delivery", () => {
  const p = core.parseOrder("Pesan tiga rendang, satu mie goreng tanpa sambal, diantar ya, nama Sari");
  assert.strictEqual(p.fulfillment, "antar");
  assert.strictEqual(p.items.find((i) => i.id === "nasi-rendang").qty, 3);
  assert.strictEqual(p.items.find((i) => i.id === "mie-goreng").qty, 1);
  assert.ok(p.removals.includes("sambal"), "sambal removal recorded");
  assert.ok(!p.items.find((i) => i.id === "sambal"), "sambal not added");
  const q = core.quote(p.items, p.fulfillment);
  assert.strictEqual(q.subtotal, 3 * 25000 + 15000);
  assert.strictEqual(q.deliveryFee, 5000);
  assert.strictEqual(q.total, 95000);
});

// 3. Free delivery at/above Rp100.000.
check("free delivery threshold", () => {
  const q = core.quote([{ id: "nasi-rendang", qty: 4 }], "antar");
  assert.strictEqual(q.subtotal, 100000);
  assert.strictEqual(q.deliveryFee, 0);
});

// 4. Sold-out refused, unknown flagged, never guessed.
check("sold out + unknown", () => {
  const r = core.runAgentNetwork("Order 1 pisang goreng, 2 kerupuk dan 1 pizza, nama Dina");
  assert.ok(!r.parsed.items.find((i) => i.id === "pisang-goreng"));
  assert.strictEqual(r.parsed.items.find((i) => i.id === "kerupuk").qty, 2);
  assert.ok(r.parsed.issues.some((s) => s.includes("habis")));
  assert.ok(r.parsed.unknowns.some((s) => s.includes("pizza")));
  assert.strictEqual(r.needsHumanConfirmation, true);
});

// 5. Quantity capped at stock.
check("stock cap", () => {
  const p = core.parseOrder("Pesan 99 mie goreng, diambil, nama Eko");
  assert.strictEqual(p.items.find((i) => i.id === "mie-goreng").qty, 8);
  assert.ok(p.issues.some((s) => s.includes("dibatasi stok")));
});

// 6. Qty after item and x notation.
check("qty after item", () => {
  const p = core.parseOrder("es teh 3, kerupuk x2, diambil, nama Fajar");
  assert.strictEqual(p.items.find((i) => i.id === "es-teh").qty, 3);
  assert.strictEqual(p.items.find((i) => i.id === "kerupuk").qty, 2);
});

// 7. WhatsApp summary is a draft with totals and confirmation ask.
check("whatsapp summary", () => {
  const p = core.parseOrder("Saya mau 2 nasi ayam geprek dan 2 es teh, diambil jam 12.30, nama saya Budi");
  const s = core.whatsappSummary(p);
  assert.ok(s.includes("2x Nasi Ayam Geprek (Rp36.000)"));
  assert.ok(s.includes("Total: Rp46.000"));
  assert.ok(s.includes("Nama: Budi"));
  assert.ok(s.includes("Mohon konfirmasi"));
});

// 8. Agent trace has all five agents and boundaries.
check("agent trace + boundaries", () => {
  const r = core.runAgentNetwork("Pesan 1 es jeruk, diambil, nama Gita");
  assert.deepStrictEqual(
    r.trace.map((t) => t.agent),
    ["intake_agent", "menu_agent", "quote_agent", "audit_agent", "confirmation_agent"]
  );
  assert.ok(r.boundaries.join(" ").includes("tidak mengirim WhatsApp"));
});

// 9. Empty / unrecognized input fails honestly.
check("empty input", () => {
  const r = core.runAgentNetwork("");
  assert.strictEqual(r.ok, false);
  assert.ok(r.parsed.issues.length > 0);
});

// 10. Published descriptors are valid JSON and cross-consistent.
check("manifest/network consistency", () => {
  const root = path.join(__dirname, "..");
  const manifest = JSON.parse(fs.readFileSync(path.join(root, "agent-manifest.json"), "utf8"));
  const network = JSON.parse(fs.readFileSync(path.join(root, "warung_agent.network.json"), "utf8"));
  const links = JSON.parse(fs.readFileSync(path.join(root, "links.json"), "utf8"));
  const agentMcp = JSON.parse(fs.readFileSync(path.join(root, "agent-mcp.json"), "utf8"));
  const discovery = JSON.parse(fs.readFileSync(path.join(root, ".well-known/nsdeploy.json"), "utf8"));
  const discoveryAgent = JSON.parse(fs.readFileSync(path.join(root, ".well-known/nsdeploy-agent.json"), "utf8"));
  const bridgeManifest = JSON.parse(fs.readFileSync(path.join(root, "bridge/agent-manifest.json"), "utf8"));
  assert.strictEqual(manifest.networks[0].name, "warung_agent");
  assert.strictEqual(manifest.networks[0].hocon, "./warung_agent.network.json");
  assert.deepStrictEqual(manifest.networks[0].sample_queries, network.metadata.sample_queries);
  assert.strictEqual(manifest.llm_router.base_url, "https://api.otari.ai/api/v1");
  assert.strictEqual(manifest.llm_router.byok_router, "https://api.otari.ai/api/v1");
  assert.strictEqual(manifest.llm_router.mock, false);
  assert.strictEqual(network.llm_config.model_name, "alibaba/qwen3.8-flash");
  const names = network.tools.map((t) => t.name);
  assert.ok(names.includes(manifest.networks[0].front_man));
  assert.strictEqual(new Set(names).size, names.length, "agent/toolbox names unique");
  const front = network.tools.find((t) => t.name === manifest.networks[0].front_man);
  assert.deepStrictEqual(
    front.tools,
    manifest.actions.agentTools.map((name) => "website_" + name)
  );
  for (const action of manifest.actions.agentTools) {
    const toolbox = network.tools.find((t) => t.name === "website_" + action);
    assert.ok(toolbox, action + " toolbox exists");
    assert.strictEqual(toolbox.toolbox, "website_" + action);
  }
  assert.deepStrictEqual(links, { version: 1, networks: { warung_agent: {} } });
  assert.deepStrictEqual(agentMcp, manifest.agent_mcp);
  assert.deepStrictEqual(discovery, manifest.linking);
  assert.deepStrictEqual(discoveryAgent, manifest.agent_mcp);
  assert.strictEqual(bridgeManifest.actions.module, "./bridge-actions.js");
  assert.strictEqual(manifest.peer_policy.mode, "closed");
  assert.deepStrictEqual(manifest.allowed_peers, []);
  assert.ok(fs.existsSync(path.join(root, "warung_agent.hocon")));
  assert.ok(fs.existsSync(path.join(root, "runtime/LICENSE.txt")));
  assert.ok(fs.existsSync(path.join(root, ".nojekyll")));
});

// 11. Own shipped code embeds no key. The copied reference runtime is
// third-party Apache-2.0 code and intentionally handles visitor BYOK storage;
// it is excluded here and covered by the official conformance checker.
check("no embedded key in WarungAgent code", () => {
  const root = path.join(__dirname, "..");
  for (const f of ["app-core.js", "app.js", "warung-page.js", "site.js", "site-actions.js", "bridge/bridge-actions.js", "index.html", "agent-manifest.json", "warung_agent.hocon"]) {
    const src = fs.readFileSync(path.join(root, f), "utf8");
    assert.ok(!/sk-[A-Za-z0-9]{10,}|otk_[A-Za-z0-9_-]{10,}|api[_-]?key\s*[:=]\s*["'][^"']+["']/i.test(src), f + " must not embed a key");
  }
  const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.ok(index.includes('data-ns-slot="settings"'), "BYOK settings slot mounted");
  assert.ok(index.includes("provider LLM yang Anda pilih"), "privacy copy names visitor-chosen provider");
  assert.ok(index.includes("Demo deterministic tanpa key"), "no-key demo labeled");
});

console.log("\n" + passed + " tests passed");
