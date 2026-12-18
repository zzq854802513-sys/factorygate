// Site actions for the official browser runtime (shape per official
// agentify-website references/site_actions.md, read 2026-12-17).
// Each agentTools entry in agent-manifest.json becomes a website_<name> tool.
// Refusals return {ok:false, reason, field} and change nothing.
import { page } from "./app.js";

export function registerActions(actions) {
  actions.register({
    name: "get_catalog_state",
    description:
      "Read the demo catalog, current structured spec, peer comparison and RFQ state. " +
      "Demo/synthetic data only; contains no price or certificate. Call before answering " +
      "any question about what the demo factories offer or what is still unconfirmed.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    effect: "read",
    execute: () => page.getCatalogState(),
  });
  actions.register({
    name: "build_rfq_pack",
    description:
      "Build the structured RFQ pack (JSON) from the current spec and peer comparison for " +
      "human confirmation. It never sends, orders or pays. Refuses until a spec exists, " +
      "peer comparison has run, and the visitor ticked human confirmation on the page.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    effect: "write",
    execute: () => page.buildRfqPack(),
  });
}
