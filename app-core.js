/* WarungAgent deterministic core. No network, no API key, no storage.
   Works in browser (window.WarungCore) and Node (module.exports) for tests. */
(function (global) {
  "use strict";

  var CATALOG = [
    { id: "nasi-ayam-geprek", name: "Nasi Ayam Geprek", price: 18000, stock: 20, aliases: ["nasi ayam geprek", "ayam geprek", "geprek"], tag: "Pedas" },
    { id: "nasi-rendang", name: "Nasi Rendang Sapi", price: 25000, stock: 12, aliases: ["nasi rendang sapi", "nasi rendang", "rendang"], tag: "Favorit" },
    { id: "ayam-goreng", name: "Ayam Goreng Rempah", price: 16000, stock: 15, aliases: ["ayam goreng rempah", "ayam goreng"], tag: "Lauk" },
    { id: "mie-goreng", name: "Mie Goreng Warung", price: 15000, stock: 8, aliases: ["mie goreng warung", "mie goreng", "mi goreng"], tag: "Pedas" },
    { id: "telur-balado", name: "Telur Balado", price: 8000, stock: 18, aliases: ["telur balado", "telor balado"], tag: "Lauk" },
    { id: "pisang-goreng", name: "Pisang Goreng", price: 10000, stock: 0, aliases: ["pisang goreng"], tag: "Camilan" },
    { id: "es-teh", name: "Es Teh Manis", price: 5000, stock: 50, aliases: ["es teh manis", "es teh", "esteh"], tag: "Minuman" },
    { id: "es-jeruk", name: "Es Jeruk", price: 7000, stock: 30, aliases: ["es jeruk"], tag: "Minuman" },
    { id: "kerupuk", name: "Kerupuk Udang", price: 3000, stock: 40, aliases: ["kerupuk udang", "kerupuk", "krupuk"], tag: "Pelengkap" },
    { id: "sambal", name: "Sambal Ekstra", price: 2000, stock: 25, aliases: ["sambal ekstra", "sambal extra", "sambal"], tag: "Pelengkap" }
  ];

  var NUMBER_WORDS = {
    satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5,
    enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10,
    sebelas: 11, selusin: 12
  };

  function byId(id) {
    for (var i = 0; i < CATALOG.length; i++) if (CATALOG[i].id === id) return CATALOG[i];
    return null;
  }

  function formatRupiah(n) {
    return "Rp" + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  function normalize(text) {
    return String(text || "").toLowerCase().replace(/[.!?;]+/g, " ").replace(/\s+/g, " ").trim();
  }

  function qtyNear(clause, aliasStart, aliasEnd) {
    var before = clause.slice(0, aliasStart).trim().split(" ").filter(Boolean);
    var after = clause.slice(aliasEnd).trim().split(" ").filter(Boolean);
    function val(tok) {
      if (!tok) return null;
      tok = tok.replace(/^x(?=\d)/, "").replace(/x$/, "");
      if (/^\d+$/.test(tok)) return parseInt(tok, 10);
      if (NUMBER_WORDS[tok]) return NUMBER_WORDS[tok];
      return null;
    }
    // "2x es teh", "dua es teh", "es teh 2", "es teh x2"
    var b = val(before[before.length - 1]);
    if (b) return b;
    if (before[before.length - 1] === "x") { var b2 = val(before[before.length - 2]); if (b2) return b2; }
    var a = val(after[0]);
    if (a) return a;
    if (after[0] === "x") { var a2 = val(after[1]); if (a2) return a2; }
    return 1;
  }

  /* Deterministic natural-language order parser (Indonesian-first).
     Returns items, removals, fulfillment, name, time, unknowns, issues. */
  function parseOrder(text) {
    var raw = String(text || "");
    var norm = normalize(raw);
    var result = {
      items: [], removals: [], fulfillment: null, customerName: null,
      pickupTime: null, unknowns: [], issues: []
    };
    if (!norm) { result.issues.push("Pesanan kosong."); return result; }

    if (/\b(antar|diantar|delivery|kirim ke|dikirim)\b/.test(norm)) result.fulfillment = "antar";
    else if (/\b(ambil|diambil|pickup|bungkus)\b/.test(norm)) result.fulfillment = "ambil";

    var nameMatch = raw.match(/nama(?:\s+saya)?\s+([A-Za-z][A-Za-z ]{1,30}?)(?:,|\.| jam| pukul| untuk| diantar| diambil|$)/i);
    if (nameMatch) result.customerName = nameMatch[1].trim().replace(/\s+/g, " ");

    // Extract time from raw text: normalize() strips "." so "12.30" would lose minutes.
    var rawLower = raw.toLowerCase();
    var timeMatch = rawLower.match(/\b(?:jam|pukul)\s*(\d{1,2})[.:](\d{2})\b/) || rawLower.match(/\b(?:jam|pukul)\s*(\d{1,2})\b/);
    if (timeMatch) {
      var hh = String(timeMatch[1]).padStart(2, "0");
      var mm = timeMatch[2] ? String(timeMatch[2]).padStart(2, "0") : "00";
      result.pickupTime = hh + ":" + mm;
    }

    // Longest aliases first so "nasi ayam geprek" wins over "geprek".
    var aliasList = [];
    CATALOG.forEach(function (item) {
      item.aliases.forEach(function (a) { aliasList.push({ alias: a, item: item }); });
    });
    aliasList.sort(function (x, y) { return y.alias.length - x.alias.length; });

    var clauses = norm.split(/,|\bdan\b|\bsama\b|\bplus\b/).map(function (c) { return c.trim(); }).filter(Boolean);
    var found = {};
    clauses.forEach(function (clause) {
      var consumed = clause;
      var matchedAny = false;
      aliasList.forEach(function (entry) {
        var idx = consumed.indexOf(entry.alias);
        while (idx !== -1) {
          matchedAny = true;
          var beforeText = consumed.slice(Math.max(0, idx - 14), idx);
          var negated = /\b(tanpa|jangan|tidak pakai|nggak pakai|gak pakai|no)\s*$/.test(beforeText.trim() + " ") ||
                        /\b(tanpa|jangan)\b[^,]*$/.test(beforeText);
          var qty = qtyNear(consumed, idx, idx + entry.alias.length);
          if (negated) {
            if (result.removals.indexOf(entry.item.id) === -1) result.removals.push(entry.item.id);
          } else {
            found[entry.item.id] = (found[entry.item.id] || 0) + qty;
          }
          consumed = consumed.slice(0, idx) + " ".repeat(entry.alias.length) + consumed.slice(idx + entry.alias.length);
          idx = consumed.indexOf(entry.alias);
        }
      });
      if (!matchedAny) {
        var cleaned = clause
          .replace(/\b(saya|aku|mau|pesan|order|tolong|tambah|tambahkan|untuk|nama|jam|pukul|diantar|diambil|antar|ambil|bungkus|ya|dong|kak|bang|bu|pak)\b/g, " ")
          .replace(/\b\d{1,2}[.:]\d{2}\b/g, " ").replace(/\b\d+\b/g, " ")
          .replace(/\s+/g, " ").trim();
        if (cleaned.length > 2 && !/^(saya|nama)/.test(cleaned)) result.unknowns.push(cleaned);
      }
    });

    Object.keys(found).forEach(function (id) {
      var item = byId(id);
      var qty = found[id];
      if (item.stock === 0) {
        result.issues.push(item.name + " sedang habis (stok 0), tidak dimasukkan.");
      } else if (qty > item.stock) {
        result.issues.push(item.name + " hanya tersedia " + item.stock + ", permintaan " + qty + " dibatasi stok.");
        result.items.push({ id: id, name: item.name, qty: item.stock, price: item.price });
      } else {
        result.items.push({ id: id, name: item.name, qty: qty, price: item.price });
      }
    });
    result.items.sort(function (a, b) { return a.name.localeCompare(b.name); });
    if (result.items.length === 0 && result.removals.length === 0) {
      result.issues.push("Tidak ada menu yang dikenali. Coba sebut nama menu dari katalog.");
    }
    if (!result.fulfillment) result.issues.push("Cara terima belum jelas: ambil sendiri atau diantar?");
    if (!result.customerName) result.issues.push("Nama pemesan belum disebut.");
    return result;
  }

  function quote(items, fulfillment) {
    var lines = (items || []).map(function (it) {
      var item = byId(it.id);
      var price = item ? item.price : it.price;
      return { id: it.id, name: item ? item.name : it.name, qty: it.qty, price: price, subtotal: price * it.qty };
    });
    var subtotal = lines.reduce(function (s, l) { return s + l.subtotal; }, 0);
    var deliveryFee = fulfillment === "antar" ? (subtotal >= 100000 || subtotal === 0 ? 0 : 5000) : 0;
    return { lines: lines, subtotal: subtotal, deliveryFee: deliveryFee, total: subtotal + deliveryFee, fulfillment: fulfillment || null };
  }

  function whatsappSummary(order) {
    var q = quote(order.items, order.fulfillment);
    var out = ["Halo WarungAgent, saya mau pesan:"];
    q.lines.forEach(function (l) {
      out.push("- " + l.qty + "x " + l.name + " (" + formatRupiah(l.subtotal) + ")");
    });
    out.push("Subtotal: " + formatRupiah(q.subtotal));
    if (order.fulfillment === "antar") out.push("Ongkir: " + (q.deliveryFee === 0 ? "gratis" : formatRupiah(q.deliveryFee)));
    out.push("Total: " + formatRupiah(q.total));
    out.push("Terima: " + (order.fulfillment === "antar" ? "diantar" : order.fulfillment === "ambil" ? "ambil sendiri" : "belum ditentukan"));
    if (order.customerName) out.push("Nama: " + order.customerName);
    if (order.pickupTime) out.push("Waktu: " + order.pickupTime + " WIB");
    out.push("Mohon konfirmasi ketersediaan sebelum dibuat. Terima kasih.");
    return out.join("\n");
  }

  /* Deterministic multi-agent run: intake -> menu/stock -> quote -> audit -> confirmation.
     This is the local runtime brain; an optional BYOK LLM may rephrase, never override facts. */
  function runAgentNetwork(requestText) {
    var trace = [];
    var parsed = parseOrder(requestText);
    trace.push({ agent: "intake_agent", action: "parse_order", detail: parsed.items.length + " menu dikenali, " + parsed.removals.length + " penghapusan, " + parsed.unknowns.length + " frasa tak dikenal." });
    trace.push({ agent: "menu_agent", action: "check_stock_price", detail: "Harga dan stok hanya dari katalog lokal; item habis ditolak, qty dibatasi stok." });
    var q = quote(parsed.items, parsed.fulfillment);
    trace.push({ agent: "quote_agent", action: "calculate_quote", detail: "Subtotal " + formatRupiah(q.subtotal) + ", ongkir " + formatRupiah(q.deliveryFee) + ", total " + formatRupiah(q.total) + "." });
    var needsHuman = parsed.issues.length > 0 || parsed.unknowns.length > 0;
    trace.push({ agent: "audit_agent", action: "flag_ambiguity", detail: needsHuman ? parsed.issues.concat(parsed.unknowns.map(function (u) { return "Tidak dikenali: \"" + u + "\""; })).join(" ") : "Tidak ada ambiguitas. Tetap butuh persetujuan manusia sebelum pesanan diteruskan." });
    var summary = whatsappSummary(parsed);
    trace.push({ agent: "confirmation_agent", action: "draft_summary", detail: "Ringkasan WhatsApp-ready dibuat sebagai draf. Tidak ada pesan terkirim, tidak ada pembayaran, tidak ada pesanan final tanpa klik manusia." });
    return {
      ok: parsed.items.length > 0,
      needsHumanConfirmation: true,
      parsed: parsed,
      quote: q,
      whatsappSummary: summary,
      trace: trace,
      boundaries: [
        "Agent hanya membaca katalog lokal dan menyusun draf.",
        "Agent tidak mengirim WhatsApp, tidak menerima pembayaran, tidak mengubah stok asli.",
        "Harga/stok demo; pemilik warung wajib konfirmasi sebelum makanan dibuat."
      ]
    };
  }

  var api = {
    CATALOG: CATALOG, byId: byId, formatRupiah: formatRupiah,
    parseOrder: parseOrder, quote: quote, whatsappSummary: whatsappSummary,
    runAgentNetwork: runAgentNetwork
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.WarungCore = api;
})(typeof window !== "undefined" ? window : globalThis);
