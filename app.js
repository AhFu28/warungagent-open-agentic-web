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

const ITEM_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16a8 8 0 0 1-16 0Z"/><path d="M8 8c0-1.7 1.3-2.3 1.3-4M13 8c0-1.7 1.3-2.3 1.3-4"/><path d="M7 20h10"/></svg>';
const CHECK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

function renderMenu() {
  const quantities = Object.fromEntries(page.cartItems().map((line) => [line.id, line.quantity]));
  el("menu").innerHTML = core.CATALOG.map((item) => {
    const out = item.stock === 0;
    const qty = quantities[item.id] || 0;
    return '<article class="item' + (out ? " is-out" : "") + (qty > 0 ? " is-selected" : "") + '">' +
      '<div class="item-top"><span class="item-icon">' + ITEM_ICON + '</span>' +
      '<span class="tag-pill">' + esc(item.tag) + "</span></div>" +
      '<h4 class="item-name">' + esc(item.name) + "</h4>" +
      '<div class="item-price-row"><span class="price">' + core.formatRupiah(item.price) + '</span>' +
      '<span class="stock' + (out ? " out" : "") + '">' + (out ? "Habis" : "Stok " + item.stock) + "</span></div>" +
      '<div class="qty"><span class="qty-label">' + (qty > 0 ? "Di keranjang" : "Jumlah") + '</span>' +
      '<span class="qty-controls"><button type="button" class="qty-dec" data-dec="' + item.id + '"' + (qty === 0 ? " disabled" : "") + ' aria-label="Kurangi ' + esc(item.name) + '">−</button>' +
      '<span class="qty-value" aria-label="Jumlah ' + esc(item.name) + '">' + qty + "</span>" +
      '<button type="button" class="qty-inc" data-inc="' + item.id + '"' + (out || qty >= item.stock ? " disabled" : "") + ' aria-label="Tambah ' + esc(item.name) + '">+</button></span></div></article>';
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
    box.innerHTML = '<div class="empty-cart">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10h16l-1.2 8.2A2 2 0 0 1 16.8 20H7.2a2 2 0 0 1-2-1.8L4 10Z"/><path d="M4 10c0-2.2 1.8-4 4-4h8c2.2 0 4 1.8 4 4"/><path d="M9 14h6"/></svg>' +
      '<p><b>Keranjang masih kosong</b></p><p>Klik contoh pesanan atau tambah menu dari katalog.</p></div>';
    return;
  }
  const q = core.quote(items, fulfillment);
  const rows = q.lines.map((line) =>
    "<tr><td><span class='line-name'>" + line.qty + "× " + esc(line.name) + "</span>" +
    "<span class='line-unit'>" + core.formatRupiah(line.price) + " / item</span></td><td class='r'>" +
    core.formatRupiah(line.price) + "</td><td class='r'>" +
    core.formatRupiah(line.subtotal) + "</td></tr>"
  ).join("");
  box.innerHTML = "<table class='quote-table'><thead><tr><th>Menu</th><th class='r'>Harga</th><th class='r'>Subtotal</th></tr></thead><tbody>" + rows +
    "<tr class='subtotal-row'><td colspan='2'>Subtotal</td><td class='r'>" + core.formatRupiah(q.subtotal) + "</td></tr>" +
    (fulfillment === "antar" ? "<tr class='subtotal-row'><td colspan='2'>Ongkir</td><td class='r'>" + (q.deliveryFee === 0 ? "gratis" : core.formatRupiah(q.deliveryFee)) + "</td></tr>" : "") +
    "<tr class='total-row'><td colspan='2'>Total draf</td><td class='r'>" + core.formatRupiah(q.total) + "</td></tr></tbody></table>" +
    '<div class="draft-note"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg><span>Draf saja — belum terkirim, belum dibayar, belum final.</span></div>';
}

function renderCart() {
  renderQuote(el("cartBox"), page.cartItems(), page.fulfillment);
}

function runDeterministicDemo() {
  lastResult = core.runAgentNetwork(el("orderText").value);
  const parsed = lastResult.parsed;
  el("trace").innerHTML = lastResult.trace.map((step) =>
    "<li><b>" + esc(step.agent) + "</b> <span class='trace-action'>· " + esc(step.action) +
    "</span><span class='trace-detail'>" + esc(step.detail) + "</span></li>"
  ).join("");
  const flags = parsed.issues.concat(
    parsed.unknowns.map((unknown) => "Tidak dikenali: \"" + unknown + "\" — agent tidak menebak, manusia perlu cek.")
  );
  el("auditBox").innerHTML = flags.length
    ? '<div class="warn"><b>Audit deterministic — perlu cek manusia:</b><ul>' +
      flags.map((flag) => "<li>" + esc(flag) + "</li>").join("") + "</ul></div>"
    : '<div class="ok"><b>Audit deterministic:</b> tidak ada ambiguitas. Tetap wajib persetujuan manusia sebelum diteruskan.</div>';
  el("summary").textContent = lastResult.whatsappSummary;
  el("boundaries").innerHTML = lastResult.boundaries.map((boundary) =>
    "<li>" + CHECK_ICON + "<span>" + esc(boundary) + "</span></li>"
  ).join("");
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
