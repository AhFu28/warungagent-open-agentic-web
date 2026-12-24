// Shared page state and operations for WarungAgent.
// The manual UI, the BYOK assistant's website_* tools, and the read-only
// bridge all call these methods, so catalog facts and cart rules live once.
import "./app-core.js";

const core = globalThis.WarungCore;

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

class WarungPage {
  constructor() {
    this.cart = {}; // catalog id -> quantity; draft only, page memory only
    this.version = 0;
    this.fulfillment = null;
  }

  catalogIds() {
    return core.CATALOG.map((item) => item.id);
  }

  cartItems() {
    return Object.keys(this.cart)
      .filter((id) => this.cart[id] > 0)
      .map((id) => {
        const item = core.byId(id);
        return {
          id,
          name: item.name,
          quantity: this.cart[id],
          qty: this.cart[id],
          price: item.price,
          priceFormatted: core.formatRupiah(item.price),
          subtotal: item.price * this.cart[id],
          subtotalFormatted: core.formatRupiah(item.price * this.cart[id]),
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  getState() {
    const cart = this.cartItems();
    const quote = core.quote(cart, this.fulfillment);
    return {
      ok: true,
      demo: true,
      currency: "IDR",
      catalog: core.CATALOG.map((item) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        priceFormatted: core.formatRupiah(item.price),
        stock: item.stock,
        available: item.stock > 0,
        tag: item.tag,
        aliases: [...item.aliases],
      })),
      cart,
      cartVersion: this.version,
      fulfillment: this.fulfillment,
      quote: {
        ...quote,
        subtotalFormatted: core.formatRupiah(quote.subtotal),
        deliveryFeeFormatted: core.formatRupiah(quote.deliveryFee),
        totalFormatted: core.formatRupiah(quote.total),
      },
      rules: {
        deliveryFee: 5000,
        deliveryFeeFormatted: core.formatRupiah(5000),
        freeDeliverySubtotal: 100000,
        freeDeliverySubtotalFormatted: core.formatRupiah(100000),
        soldOutItemsRefused: true,
        quantitiesCappedAtStockInParser: true,
        agentCartChangesNeedHumanConfirmation: true,
        sendsWhatsApp: false,
        takesPayment: false,
        changesRealStock: false,
      },
      boundaries: [
        "Demo catalog and stock only; the stall owner must confirm before food is made.",
        "The assistant drafts only. It never sends WhatsApp, takes payment, or changes real stock.",
        "Prices, stock, and totals come from deterministic site actions, never from the model.",
      ],
    };
  }

  parseOrder(request) {
    const result = core.runAgentNetwork(String(request || ""));
    return {
      ok: result.ok,
      needsHumanConfirmation: true,
      sent: false,
      final: false,
      parsed: clone(result.parsed),
      quote: {
        ...result.quote,
        subtotalFormatted: core.formatRupiah(result.quote.subtotal),
        deliveryFeeFormatted: core.formatRupiah(result.quote.deliveryFee),
        totalFormatted: core.formatRupiah(result.quote.total),
      },
      whatsappSummaryDraft: result.whatsappSummary,
      deterministicTrace: clone(result.trace),
      boundaries: [...result.boundaries],
      cartVersion: this.version,
    };
  }

  validateItems(items, { allowEmpty = false } = {}) {
    if (!Array.isArray(items) || (!allowEmpty && items.length === 0)) {
      return { ok: false, reason: "Items must be a non-empty list.", field: "items" };
    }
    if (items.length > core.CATALOG.length) {
      return { ok: false, reason: "Too many item lines.", field: "items" };
    }
    const seen = new Set();
    const normalized = [];
    for (const line of items) {
      const id = line && line.id;
      const quantity = line && (line.quantity ?? line.qty);
      const item = core.byId(id);
      if (!item) {
        return { ok: false, reason: `Unknown catalog id: ${String(id)}`, field: "items" };
      }
      if (seen.has(id)) {
        return { ok: false, reason: `Duplicate catalog id: ${id}`, field: "items" };
      }
      seen.add(id);
      if (!Number.isInteger(quantity) || quantity < 0 || quantity > 99) {
        return {
          ok: false,
          reason: `Quantity for ${item.name} must be a whole number from 0 to 99.`,
          field: "items",
        };
      }
      if (quantity > item.stock) {
        return {
          ok: false,
          reason: item.stock === 0
            ? `${item.name} is sold out in this demo catalog.`
            : `${item.name} has only ${item.stock} in demo stock; requested ${quantity}.`,
          field: "items",
        };
      }
      normalized.push({ id, quantity });
    }
    return { ok: true, items: normalized };
  }

  checkSetQuantities(args = {}) {
    if (args.expectedVersion !== undefined && args.expectedVersion !== this.version) {
      return {
        ok: false,
        reason: `Cart changed since it was read (expected version ${args.expectedVersion}, current ${this.version}). Read the state again.`,
        field: "expectedVersion",
      };
    }
    const checked = this.validateItems(args.items);
    if (!checked.ok) return checked;

    const nextCart = { ...this.cart };
    for (const line of checked.items) {
      if (line.quantity === 0) delete nextCart[line.id];
      else nextCart[line.id] = line.quantity;
    }
    const nextItems = Object.keys(nextCart).map((id) => {
      const item = core.byId(id);
      return { id, name: item.name, quantity: nextCart[id], qty: nextCart[id], price: item.price };
    });
    const fulfillment = args.fulfillment ?? this.fulfillment;
    if (fulfillment !== null && fulfillment !== undefined && !["ambil", "antar"].includes(fulfillment)) {
      return { ok: false, reason: "Fulfillment must be ambil or antar.", field: "fulfillment" };
    }
    const quote = core.quote(nextItems, fulfillment);
    return {
      ok: true,
      items: checked.items,
      fulfillment: fulfillment || null,
      resultingCart: nextItems,
      quote: {
        ...quote,
        subtotalFormatted: core.formatRupiah(quote.subtotal),
        deliveryFeeFormatted: core.formatRupiah(quote.deliveryFee),
        totalFormatted: core.formatRupiah(quote.total),
      },
      cartVersion: this.version,
      sent: false,
      final: false,
    };
  }

  setQuantities(args = {}) {
    const checked = this.checkSetQuantities(args);
    if (!checked.ok) return checked;
    for (const line of checked.items) {
      if (line.quantity === 0) delete this.cart[line.id];
      else this.cart[line.id] = line.quantity;
    }
    if (args.fulfillment !== undefined) this.fulfillment = args.fulfillment;
    this.version += 1;
    if (typeof document !== "undefined") {
      document.dispatchEvent(new CustomEvent("warung-cart-changed", { detail: { version: this.version } }));
    }
    return {
      ok: true,
      cart: this.cartItems(),
      cartVersion: this.version,
      fulfillment: this.fulfillment,
      quote: this.getState().quote,
      sent: false,
      final: false,
      needsHumanConfirmationBeforeSending: true,
      message: "Draft cart updated after human confirmation. Nothing was sent, paid, or ordered.",
    };
  }

  draftSummary(args = {}) {
    const checked = this.validateItems(args.items);
    if (!checked.ok) return checked;
    const items = checked.items
      .filter((line) => line.quantity > 0)
      .map((line) => ({ id: line.id, qty: line.quantity }));
    if (items.length === 0) {
      return { ok: false, reason: "Draft summary needs at least one item with quantity above 0.", field: "items" };
    }
    if (args.fulfillment !== undefined && !["ambil", "antar"].includes(args.fulfillment)) {
      return { ok: false, reason: "Fulfillment must be ambil or antar.", field: "fulfillment" };
    }
    if (args.pickupTime !== undefined && !/^([01]\d|2[0-3]):[0-5]\d$/.test(args.pickupTime)) {
      return { ok: false, reason: "Pickup time must use HH:MM, for example 12:30.", field: "pickupTime" };
    }
    const order = {
      items,
      fulfillment: args.fulfillment || null,
      customerName: args.customerName ? String(args.customerName).trim().slice(0, 80) : null,
      pickupTime: args.pickupTime || null,
    };
    const quote = core.quote(items, order.fulfillment);
    return {
      ok: true,
      sent: false,
      final: false,
      needsHumanConfirmation: true,
      summary: core.whatsappSummary(order),
      quote: {
        ...quote,
        subtotalFormatted: core.formatRupiah(quote.subtotal),
        deliveryFeeFormatted: core.formatRupiah(quote.deliveryFee),
        totalFormatted: core.formatRupiah(quote.total),
      },
    };
  }
}

export class App {
  static page = new WarungPage();
  static core = core;
}
