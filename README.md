# FactoryGate — Open Agentic Sourcing for SME Factories

> **Status: v0.3.0, built with the official agentify-website build chain and
> official browser runtime (cognizant-ai-labs/agentic-web), deployed on GitHub
> Pages. Not submitted to Devpost yet.**
> Project name **FactoryGate** is final (approved 2026-12-18 Beijing).
> Competition: Cognizant Open Agentic Web Challenge (Devpost), deadline
> **2027-01-11 16:00 UTC = 2027-01-12 00:00 Beijing**. Internal deadline in
> the plan: submit by the evening of 2027-01-10 (Beijing).
> Plan source: `../devpost-cognizant-plan.md`.

A buyer agent turns a sourcing request (EN, with AR/RU/KO examples) into a
structured spec, asks demo factory peer networks **only after consent**,
checks that nothing was invented, and builds an RFQ pack (JSON) for human
confirmation. Nothing is sent, ordered, or paid. **All data is demo /
synthetic. No real price or certificate is quoted anywhere** — price,
certificates, payment terms, FOB port, sample policy and final lead time
are always “to be confirmed by the factory”.

## Run locally

ES modules + `fetch()` need HTTP (opening `index.html` via `file://` will
fail to load the manifest/network/catalog):

```bash
cd ~/workspace/task-earning/factorygate
python3 -m http.server 8000
# open http://localhost:8000/
```

Then: pick a preset → **Normalize spec** → **Review consent & ask 3 demo
peers** → consent → tick human confirmation → **Build RFQ pack** →
download/print. No API key is needed (Zero-Key Demo Mode).

## Structure

```
factorygate/
├── index.html                  # interactive interface (chat-style flow + panels)
├── config.js                   # CENTRAL config — rename project here first
├── app.js                      # demo flow: normalize → consent → compare → RFQ
├── styles.css
├── agent-manifest.json         # official shape: brand, networks[hocon], llm_router, peer_policy, actions
├── factorygate.hocon           # network source (JSON-subset HOCON)
├── factorygate.network.json    # resolved agent-network .json (official build output, do not hand-edit)
├── links.json                  # peer-network link map (spec §3.3)
├── site-actions.js             # registerActions(): get_catalog_state (read), build_rfq_pack (write)
├── tools/validate.mjs          # local pre-check: node tools/validate.mjs
├── runtime/                    # official browser runtime, copied unmodified
├── site.js                     # mounts the assistant (official template, adapted)
├── data/catalog.json           # synthetic demo catalog (3 demo factories)
├── peers/                      # 3 simulated independent factory peer sites
│   ├── peer-towel/             #   each: agent-manifest.json + <peer>.network.json
│   ├── peer-workwear/
│   └── peer-textile/
├── .well-known/agent-manifest.json   # discovery copy of the manifest
├── bridge/index.html           # bridge/discovery page (placeholder)
├── template/catalog.example.json     # seed for “Agentify-Your-Factory” template pack
├── .nojekyll                   # keeps .well-known/ alive on GitHub Pages
└── LICENSE                     # MIT
```

Agents in the network: `front_man`, `spec_normalizer`,
`factory_towel_demo`, `factory_workwear_demo`, `factory_textile_demo`,
`compliance_checker`, `rfq_composer`. Each tool entry carries
`name`, `function.description`, `instructions`, and `callable_tools`.
Site actions: `get_catalog_state` (read), `build_rfq_pack` (write, human
confirmation). No irreversible action is enabled.

## Renaming (name not yet approved)

1. Edit `projectName` / `projectTagline` / `projectSlug` in **`config.js`**
   (the UI, title, and runtime hook follow it automatically).
2. Static JSON/HTML cannot import JS, so also search-and-replace the old
   name in `*.json`, `index.html` (`<title>`), `bridge/index.html`, and
   this README; rename `factorygate.network.json` if the slug changes and
   update its references in `agent-manifest.json`, `runtime/runtime.js`,
   `index.html`, and `bridge/index.html`.
3. Before final naming: trademark/name check (plan §2.1, §7).

## Official-spec checklist (from plan §1 & §3.1)

Legend: ✅ in this skeleton · 🟡 placeholder/partial · ⬜ not yet (TODO)

| # | Requirement (plan) | Status |
|---|---|---|
| 1 | Public HTTPS website URL, homepage = full experience | ⬜ local only; deploy (GitHub Pages preferred) later, not in this task |
| 2 | Public conforming `.json` describing agent network + capabilities | 🟡 manifest/network hand-aligned to MVP Profile 0.3 template shape (hocon field, llm_router, peer_policy.mode, sample_queries, llm_config, tools[]); **official build/check still pending** |
| 3 | `runtime` file that runs the network in the browser | 🟡 `runtime/runtime.js` working zero-key placeholder; **replace with unmodified official `skills/agentify-website/runtime/`** |
| 4 | Interactive interface for user/agent ↔ network | ✅ `index.html` + `app.js` full demo flow |
| 5 | Cross-site: call other agentic sites; be callable by them | 🟡 3 peer sites in official manifest shape + `links.json` + consent card; peers co-bundled same-origin (spec §3.4), real cross-origin fetch + CORS test after deploy |
| 6 | LLM config interface (rules: optional; plan: we do it, BYOK) | 🟡 UI present (Otari/OpenRouter/OpenAI-compatible), key tab-memory only, no call made; wire real BYOK calls + test with Otari free credits |
| 7 | Zero-Key Demo Mode (plan requirement, judge-proofing) | ✅ deterministic rule engine, default mode, labelled in UI |
| 8 | HOCON → official `build_network.mjs` (Node 22+) generating `.network.json`, `agent-mcp.json`, `.well-known/`, `bridge/` | 🟡 `factorygate.hocon` authored; official repo cloned 2026-12-17 but an execution-risk check blocked running/copying its code — **needs user approval** before build/runtime swap/conformance check |
| 9 | `.nojekyll` so GitHub Pages serves `.well-known/` | ✅ present (verify after deploy) |
| 10 | Spec version check (MVP Profile 0.2/0.3; repo evolves) | ✅ verified 2026-12-17: MVP Profile 0.3 (18 Nov 2026), repo commit 295c757; re-verify before submission |
| 11 | English materials (site, description, video/subtitles) | ✅ site/README English; ⬜ Devpost description + video |
| 12 | Text description of features for Devpost | ⬜ draft EN + Chinese对照 for user approval |
| 13 | Video < 2 min, browser footage, entrant explaining in person (not AI), YouTube public | ⬜ user records; script/subtitles to prepare |
| 14 | Screenshots ≥ 1 (plan: prepare ≥ 3) | ⬜ after deploy |
| 15 | Otari: account email + 1–2 sentence feedback (if used) | ⬜ depends on user registering Otari |
| 16 | Open source repo + Apache-2.0/MIT | 🟡 MIT placeholder locally; ⬜ public repo after user approval |
| 17 | Honesty: demo labelled, no invented price/certificate/terms | ✅ enforced in data, UI, agent instructions, compliance step |
| 18 | Human-in-the-loop before sending; no real order/payment/email | ✅ consent card + confirmation checkbox; `sent:false` in RFQ pack |
| 19 | Template pack / reusable component (Impact) | 🟡 `template/catalog.example.json` + `template/README.md` seed; ⬜ catalog JSON Schema + RFQ validator |
| 20 | Free for judges to test through judging period; no purchase necessary | ✅ design is zero-cost static + BYOK; keep deployed site up |

## How another agentic site would call this one (draft)

Fetch `agent-manifest.json` (or `.well-known/agent-manifest.json`), read
`networks[0].url` → `factorygate.network.json`, start from `front_man`,
respect `peer_policy` (consent + minimum data). Finalize this section
against the official spec/bridge format after step 8 above.

## TODO / remaining blockers

1. **Name approval + trademark check** (user decision).
2. **User approval to process official repo code** (execution-risk check,
   2026-12-17), then: build with `build_network.mjs`, swap in official
   runtime unmodified, run official conformance check, mount assistant UI.
3. Wire real BYOK LLM calls (Otari first) while keeping Zero-Key Demo intact.
4. Deploy to GitHub Pages (or Cloudflare Pages) **only after user approval**;
   verify manifest/network/`.well-known`/bridge return 200 and peer fetch/CORS.
5. Expand template pack + RFQ validator (plan add-ons 1–2); design polish,
   mobile/empty/error states; external testers in zero-key mode.
6. Submission materials: EN description, ≥3 screenshots, <2 min video
   (user in person, own voice, EN subtitles) on YouTube public, Otari
   email/feedback if applicable. Internal deadline 2027-01-10 evening (Beijing).
