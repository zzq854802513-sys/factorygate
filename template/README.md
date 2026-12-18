# Agentify-Your-Factory template (seed)

Goal: any SME factory publishes its own agent network by editing data, not code.

1. Copy `catalog.example.json`, replace the demo factories with your own
   categories. Keep the honesty rules: **no invented price, certificate,
   MOQ or lead-time commitment** — anything unconfirmed stays
   "to be confirmed by the factory".
2. Copy a peer folder (`../peers/peer-towel/`) as your site root: it already
   contains `agent-manifest.json` (brand, networks, llm_router, peer_policy)
   and `<name>.network.json` (front agent + instructions). Rename the
   network, set `front_man`, and rewrite the agent instructions for your
   products.
3. Serve the folder over HTTPS with CORS enabled on the public JSON files
   (any static host). Other agentic sites can then reference your network
   as `https://your-host/<network_name>` after visitor consent.
4. Visitors bring their own LLM key (BYOK); you do not pay for model calls.

Status: seed only (2026-12-17). A JSON Schema for the catalog and a
one-page deployment guide are still TODO. All example data is synthetic.
