// Registers WarungAgent's deterministic operations with the reference runtime.
// Only names in agent-manifest.json actions.agentTools become website_* tools.
// The same definitions, minus the cart write, are shared read-only through
// bridge/bridge-actions.js for other agent websites.
import { App } from "./warung-page.js";

const itemLinesSchema = {
  type: "array",
  minItems: 1,
  maxItems: App.page.catalogIds().length,
  description: "Catalog lines to use. IDs must come from website_get_warung_state or website_parse_order_text.",
  items: {
    type: "object",
    additionalProperties: false,
    required: ["id", "quantity"],
    properties: {
      id: {
        type: "string",
        enum: App.page.catalogIds(),
        description: "Catalog item id from a site-action result. Never invent an id.",
      },
      quantity: {
        type: "integer",
        minimum: 0,
        maximum: 99,
        description: "Exact quantity. Zero removes the item when setting the cart; stock is checked by the site.",
      },
    },
  },
};

function maybeBridge(definition, bridge) {
  if (!bridge) return definition;
  return {
    ...definition,
    availability: "bridge",
    // These reads return only the public demo catalog, parser output for text
    // the caller supplied, and a draft. No visitor page state is shared.
    callerOrigins: ["*"],
  };
}

export function createActionDefinitions({ bridge = false } = {}) {
  const definitions = [
    maybeBridge({
      name: "get_warung_state",
      description: "Read the public demo catalog with prices and stock, delivery-fee rules, trust boundaries, and—on WarungAgent's own page—the visitor's current draft cart and cartVersion. Call before answering about menu, price, stock, or cart, and again in each turn that needs current state. Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: () => App.page.getState(),
    }, bridge),
    maybeBridge({
      name: "parse_order_text",
      description: "Run the deterministic Indonesian order parser and five-stage audit on the visitor's exact order text. Returns recognized items, removals, fulfillment, name/time if supplied, unknown phrases, issues, catalog-priced quote, WhatsApp-ready draft, trace, and current cartVersion. Sold-out items are refused, quantities are capped at demo stock, and unknowns are flagged rather than guessed. Changes nothing; call this before drafting or applying an order described in natural language.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["request"],
        properties: {
          request: {
            type: "string",
            minLength: 1,
            maxLength: 1000,
            description: "The visitor's order text exactly as supplied, in Indonesian or mixed Indonesian/English.",
          },
        },
      },
      execute: (args) => App.page.parseOrder(args.request),
    }, bridge),
    maybeBridge({
      name: "draft_whatsapp_summary",
      description: "Draft a WhatsApp-ready summary from checked catalog item ids and quantities. Prices and totals are recalculated from the catalog. Returns sent:false and final:false; it never sends a message, takes payment, or places an order. Use only ids and quantities from website_get_warung_state or website_parse_order_text.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["items"],
        properties: {
          items: itemLinesSchema,
          fulfillment: {
            type: "string",
            enum: ["ambil", "antar"],
            description: "ambil for pickup or antar for delivery, only as the visitor chose.",
          },
          customerName: {
            type: "string",
            maxLength: 80,
            description: "Name the visitor supplied. Leave out if not supplied; never invent one.",
          },
          pickupTime: {
            type: "string",
            maxLength: 5,
            description: "Time as HH:MM on a 24-hour clock, only if the visitor supplied it.",
          },
        },
      },
      execute: (args) => App.page.draftSummary(args),
    }, bridge),
  ];

  if (!bridge) {
    definitions.push({
      name: "set_cart_quantities",
      description: "Apply exact quantities to the visible draft cart on WarungAgent's own page, only when the visitor explicitly asks to apply or change the cart. To replace the cart with a parsed order, list every catalog id with its parsed quantity or 0. First call website_get_warung_state or website_parse_order_text in this turn and pass the latest cartVersion as expectedVersion. The browser shows the resulting cart and total and asks the visitor to confirm before anything changes. This updates only a page draft: it does not send WhatsApp, take payment, reserve stock, or place a final order.",
      // Deliberately irreversible in runtime terms: although a draft cart can
      // be edited again, WarungAgent's trust rule is that an agent-proposed
      // cart change always needs an explicit human confirmation dialog.
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["items", "expectedVersion"],
        properties: {
          items: itemLinesSchema,
          fulfillment: {
            type: "string",
            enum: ["ambil", "antar"],
            description: "ambil for pickup or antar for delivery, only as the visitor chose.",
          },
          expectedVersion: {
            type: "integer",
            minimum: 0,
            description: "Latest cartVersion from website_get_warung_state or website_parse_order_text in this turn.",
          },
        },
      },
      execute: (args) => App.page.setQuantities(args),
    });
  }

  return definitions;
}

export function registerActions(actions) {
  for (const definition of createActionDefinitions()) {
    actions.register(definition);
  }
}
