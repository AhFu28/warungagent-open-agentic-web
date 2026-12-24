// Read-only actions shared with other agent websites through the bridge.
// They expose only the public demo catalog, deterministic parsing of text the
// caller supplied, and draft generation. The cart write is intentionally not
// shared: applying a cart happens on WarungAgent's own page after the visitor
// confirms there. No visitor page state, key, or personal record is shared.
import { createActionDefinitions } from "../site-actions.js";

export function registerActions(actions) {
  for (const definition of createActionDefinitions({ bridge: true })) {
    actions.register(definition);
  }
}
