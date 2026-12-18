// Central project configuration. Rename the project HERE first.
// NOTE: static JSON manifests cannot import JS; after renaming, also
// search-and-replace the old name in *.json, index.html <title>, README.md.
export const CONFIG = {
  projectName: "FactoryGate",
  projectTagline: "Open Agentic Sourcing for SME Factories",
  projectSlug: "factorygate",
  version: "0.3.0",
  specProfile: "MVP Profile 0.3 (18 November 2026), official build 2026-12-18",
  demoNotice: "Demo / synthetic data only. No real price, certificate, MOQ commitment or lead-time commitment is quoted.",
  defaultMode: "zero-key-demo",
  llmProviders: ["Mozilla Otari", "OpenRouter", "OpenAI-compatible"]
};
