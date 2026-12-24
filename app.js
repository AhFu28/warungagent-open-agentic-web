// Manual page UI + clearly labeled no-key deterministic demo.
// The BYOK assistant above it is mounted separately by site.js and calls the
// same App.page operations through website_* site actions.
import { App } from "./warung-page.js";

const core = App.core;
const page = App.page;
let lastResult = null;

function el(id) { return document.getElementById(id); }
function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

function renderMenu() {
  const quantities = Object.fromEntries(page.cartItems().map((line) => [line.id, line.quantity]));
  el("menu").innerHTML = core.CATALOG.map((item) => {
    const out = item.stock === 0;
    return '<div class="item"><b>' + esc(item.name) + '</b>' +
      '<span class="price">' + core.formatRupiah(item.price) + '</span> ' +
      '<span class="stock' + (out ? " out" : "") + '">' + (out ? "Habis" : "Stok " + item.stock) + " · " + esc(item.tag) + "</span>" +
      '<div class="qty"><button type="button" class="small secondary" data-dec="' + item.id + '" aria-label="Kurangi ' + esc(item.name) + '">−</button>' +
      "<span>" + (quantities[item.id] || 0) + "</span>" +
      '<button type="button" class="small" data-inc="' + item.id + '"' + (out ? " disabled" : "") + ' aria-label="Tambah ' + esc(item.name) + '">+</button></div></div>';
  }).join("");

  document.querySelectorAll("[data-inc]").forEach((button) => {
    button.addEventListener("click", () => {
      const item = core.byId(button.getAttribute("data-inc"));
      const current = quantities[item.id] || 0;
      page.setQuantities({ items: [{ id: item.id, quantity: Math.min(current + 1, item.stock) }] });
    });
  });
  document.querySelectorAll("[data-dec]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.getAttribute("data-dec");
      page.setQuantities({ items: [{ id, quantity: Math.max(0, (quantities[id] || 0) - 1) }] });
    });
  });
}

function renderQuote(box, items, fulfillment) {
  if (!items.length) {
    box.innerHTML = '<p class="muted">Keranjang kosong. Tambah dari katalog atau tulis pesanan di panel deterministic.</p>';
    return;
  }
  const q = core.quote(items, fulfillment);
  const rows = q.lines.map((line) =>
    "<tr><td>" + line.qty + "× " + esc(line.name) + "</td><td class='r'>" +
    core.formatRupiah(line.price) + "</td><td class='r'>" +
    core.formatRupiah(line.subtotal) + "</td></tr>"
  ).join("");
  box.innerHTML = "<table><tr><th>Menu</th><th class='r'>Harga</th><th class='r'>Subtotal</th></tr>" + rows +
    "<tr><td colspan='2'>Subtotal</td><td class='r'>" + core.formatRupiah(q.subtotal) + "</td></tr>" +
    (fulfillment === "antar" ? "<tr><td colspan='2'>Ongkir</td><td class='r'>" + (q.deliveryFee === 0 ? "gratis" : core.formatRupiah(q.deliveryFee)) + "</td></tr>" : "") +
    "<tr><td colspan='2' class='total'>Total</td><td class='r total'>" + core.formatRupiah(q.total) + "</td></tr></table>" +
    '<p class="muted">Draf saja — belum terkirim, belum final.</p>';
}

function renderCart() {
  renderQuote(el("cartBox"), page.cartItems(), page.fulfillment);
}

function runDeterministicDemo() {
  lastResult = core.runAgentNetwork(el("orderText").value);
  const parsed = lastResult.parsed;
  el("trace").innerHTML = lastResult.trace.map((step) =>
    "<li><b>" + esc(step.agent) + "</b> · " + esc(step.action) + "<br>" + esc(step.detail) + "</li>"
  ).join("");
  const flags = parsed.issues.concat(
    parsed.unknowns.map((unknown) => "Tidak dikenali: \"" + unknown + "\" — agent tidak menebak, manusia perlu cek.")
  );
  el("auditBox").innerHTML = flags.length
    ? '<div class="warn"><b>Audit deterministic — perlu cek manusia:</b><ul>' +
      flags.map((flag) => "<li>" + esc(flag) + "</li>").join("") + "</ul></div>"
    : '<div class="ok"><b>Audit deterministic:</b> tidak ada ambiguitas. Tetap wajib persetujuan manusia sebelum diteruskan.</div>';
  el("summary").textContent = lastResult.whatsappSummary;
  el("boundaries").innerHTML = lastResult.boundaries.map((boundary) => "<li>" + esc(boundary) + "</li>").join("");
  el("applyBtn").disabled = parsed.items.length === 0;
}

el("runBtn").addEventListener("click", runDeterministicDemo);
el("applyBtn").addEventListener("click", () => {
  if (!lastResult) return;
  // Human approval gate for the no-key demo: only this click applies the
  // deterministic draft. Every catalog id is listed so the cart is replaced.
  const quantities = Object.fromEntries(lastResult.parsed.items.map((line) => [line.id, line.qty]));
  const result = page.setQuantities({
    items: core.CATALOG.map((item) => ({ id: item.id, quantity: quantities[item.id] || 0 })),
    fulfillment: lastResult.parsed.fulfillment || undefined,
    expectedVersion: page.version,
  });
  el("copyStatus").textContent = result.ok
    ? "Draf deterministic diterapkan ke keranjang oleh klik manusia. Belum terkirim ke mana pun."
    : "Tidak diterapkan: " + result.reason;
});
document.querySelectorAll("[data-preset]").forEach((button) => {
  button.addEventListener("click", () => {
    el("orderText").value = button.getAttribute("data-preset");
    runDeterministicDemo();
  });
});
el("copyBtn").addEventListener("click", () => {
  const text = el("summary").textContent;
  function done() { el("copyStatus").textContent = "Draf tersalin. Tempel manual ke WhatsApp bila sudah dicek."; }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done, () => {
      el("copyStatus").textContent = "Salin manual dari kotak draf di atas.";
    });
  } else {
    el("copyStatus").textContent = "Salin manual dari kotak draf di atas.";
  }
});
el("externalBtn").addEventListener("click", () => {
  let payload;
  try {
    payload = JSON.parse(el("externalPayload").textContent);
  } catch (error) {
    el("externalResult").textContent = "Payload tidak valid: " + error.message;
    return;
  }
  const result = page.parseOrder(payload.request || "");
  el("externalResult").textContent = JSON.stringify({
    simulator: true,
    network: "warung_agent",
    sent: false,
    final: false,
    needsHumanConfirmation: true,
    result,
  }, null, 2);
});

document.addEventListener("warung-cart-changed", () => {
  renderMenu();
  renderCart();
});

renderMenu();
renderCart();
runDeterministicDemo();
