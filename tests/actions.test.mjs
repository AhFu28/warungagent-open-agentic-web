import assert from "node:assert/strict";
import { App } from "../warung-page.js";
import { createActionDefinitions } from "../site-actions.js";
import { registerActions as registerBridgeActions } from "../bridge/bridge-actions.js";
import { AssistantMount } from "../site.js";

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log("PASS", name);
}

check("local action definitions and effects", () => {
  const definitions = createActionDefinitions();
  assert.deepEqual(
    definitions.map((d) => [d.name, d.effect]),
    [
      ["get_warung_state", "read"],
      ["parse_order_text", "read"],
      ["draft_whatsapp_summary", "read"],
      ["set_cart_quantities", "irreversible"],
    ]
  );
  for (const definition of definitions) {
    assert.equal(definition.inputSchema.additionalProperties, false, definition.name);
    assert.ok(definition.description.length > 80, definition.name + " description guides model");
  }
});

check("bridge shares reads only, public caller origins", () => {
  const registered = [];
  registerBridgeActions({ register: (definition) => registered.push(definition) });
  assert.deepEqual(
    registered.map((d) => d.name),
    ["get_warung_state", "parse_order_text", "draft_whatsapp_summary"]
  );
  for (const definition of registered) {
    assert.equal(definition.effect, "read");
    assert.equal(definition.availability, "bridge");
    assert.deepEqual(definition.callerOrigins, ["*"]);
  }
});

check("grounded parse and draft totals", () => {
  const parsed = App.page.parseOrder("Pesan tiga rendang, satu mie goreng tanpa sambal, diantar ya, nama Sari");
  assert.equal(parsed.quote.total, 95000);
  assert.equal(parsed.quote.totalFormatted, "Rp95.000");
  assert.equal(parsed.sent, false);
  assert.equal(parsed.final, false);
  const draft = App.page.draftSummary({
    items: [
      { id: "nasi-ayam-geprek", quantity: 2 },
      { id: "es-teh", quantity: 2 },
    ],
    fulfillment: "ambil",
    customerName: "Budi",
    pickupTime: "12:30",
  });
  assert.equal(draft.ok, true);
  assert.equal(draft.quote.total, 46000);
  assert.match(draft.summary, /Total: Rp46\.000/);
  assert.equal(draft.sent, false);
});

check("cart check refuses sold-out, over-stock, unknown, duplicate, stale", () => {
  const version = App.page.version;
  assert.equal(App.page.checkSetQuantities({
    items: [{ id: "pisang-goreng", quantity: 1 }],
    expectedVersion: version,
  }).ok, false);
  assert.match(App.page.checkSetQuantities({
    items: [{ id: "mie-goreng", quantity: 99 }],
    expectedVersion: version,
  }).reason, /only 8/);
  assert.equal(App.page.checkSetQuantities({
    items: [{ id: "pizza", quantity: 1 }],
    expectedVersion: version,
  }).ok, false);
  assert.equal(App.page.checkSetQuantities({
    items: [
      { id: "es-teh", quantity: 1 },
      { id: "es-teh", quantity: 2 },
    ],
    expectedVersion: version,
  }).ok, false);
  assert.match(App.page.checkSetQuantities({
    items: [{ id: "es-teh", quantity: 1 }],
    expectedVersion: version + 1,
  }).reason, /Cart changed/);
  assert.equal(App.page.version, version, "refusals change nothing");
});

check("confirmation dialog details match resulting cart and total", () => {
  const args = {
    items: App.page.catalogIds().map((id) => ({
      id,
      quantity: id === "nasi-rendang" ? 3 : id === "mie-goreng" ? 1 : 0,
    })),
    fulfillment: "antar",
    expectedVersion: App.page.version,
  };
  const details = AssistantMount.reviewDetails("set_cart_quantities", args);
  assert.equal(details.refusal, undefined);
  assert.match(details["Keranjang hasil"], /3× Nasi Rendang Sapi/);
  assert.match(details["Keranjang hasil"], /1× Mie Goreng Warung/);
  assert.equal(details["Subtotal"], "Rp90.000");
  assert.equal(details["Ongkir"], "Rp5.000");
  assert.equal(details["Total draf"], "Rp95.000");
  assert.match(details["Status"], /belum terkirim/);

  const refused = AssistantMount.reviewDetails("set_cart_quantities", {
    items: [{ id: "pisang-goreng", quantity: 1 }],
    expectedVersion: App.page.version,
  });
  assert.match(refused.refusal, /sold out/);
});

check("approved cart write updates shared state once", () => {
  const before = App.page.version;
  const result = App.page.setQuantities({
    items: [
      { id: "nasi-ayam-geprek", quantity: 2 },
      { id: "es-teh", quantity: 2 },
    ],
    fulfillment: "ambil",
    expectedVersion: before,
  });
  assert.equal(result.ok, true);
  assert.equal(result.cartVersion, before + 1);
  assert.equal(result.quote.total, 46000);
  assert.equal(result.sent, false);
  assert.equal(result.final, false);
  assert.equal(App.page.getState().cart.length, 2);
});

console.log("\n" + passed + " action tests passed");
