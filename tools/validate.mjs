// Local conformance pre-check (NOT the official checker).
// Verifies: JSON validity, manifest shape (MVP Profile 0.3 minimum public
// files), network graph references, demo labelling, no currency amounts,
// and that every referenced static path exists. Run: node tools/validate.mjs
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0, checks = 0;
const ok = (cond, msg) => { checks++; console.log((cond ? "PASS " : "FAIL ") + msg); if (!cond) failures++; };
const readJson = p => JSON.parse(readFileSync(join(root, p), "utf8"));

function walk(dir, out = []) {
  for (const e of readdirSync(join(root, dir))) {
    const rel = dir ? `${dir}/${e}` : e;
    if (statSync(join(root, rel)).isDirectory()) walk(rel, out);
    else out.push(rel);
  }
  return out;
}
const files = walk("");
const jsonFiles = files.filter(f => f.endsWith(".json"));
for (const f of jsonFiles) { try { readJson(f); ok(true, `valid JSON: ${f}`); }
  catch (e) { ok(false, `valid JSON: ${f} (${e.message})`); } }

function checkSite(base, manifestPath) {
  const m = readJson(manifestPath);
  ok(typeof m.brand === "string" && m.brand.length > 0, `${manifestPath}: brand`);
  ok(Array.isArray(m.networks) && m.networks.length >= 1, `${manifestPath}: networks[]`);
  ok(m.llm_router && typeof m.llm_router.base_url === "string", `${manifestPath}: llm_router.base_url`);
  ok(m.peer_policy && typeof m.peer_policy.mode === "string", `${manifestPath}: peer_policy.mode`);
  ok(Array.isArray(m.allowed_peers), `${manifestPath}: allowed_peers[]`);
  for (const n of m.networks || []) {
    ok(!!(n.name && n.front_man && n.hocon), `${manifestPath}: network name/front_man/hocon (${n.name})`);
    const netRel = join(base, n.hocon.replace(/^\.\//, ""));
    ok(existsSync(join(root, netRel)), `${manifestPath}: hocon target exists (${netRel})`);
    if (!existsSync(join(root, netRel))) continue;
    const net = readJson(netRel);
    const names = (net.tools || []).map(t => t.name);
    ok(new Set(names).size === names.length, `${netRel}: unique agent names`);
    ok(names.includes(n.front_man), `${netRel}: front_man ${n.front_man} defined`);
    ok(!!(net.metadata && net.metadata.description), `${netRel}: metadata.description`);
    ok(!!(net.llm_config && net.llm_config.model_name), `${netRel}: llm_config.model_name`);
    for (const t of net.tools || []) {
      if (t.name.startsWith("website_")) { ok(!!t.name, `${netRel}: ${t.name} toolbox agent (build-generated)`); continue; }
      ok(!!(t.function && t.function.description && t.instructions), `${netRel}: ${t.name} description+instructions`);
      const req = t.function?.parameters?.required || [];
      ok(req.includes("request"), `${netRel}: ${t.name} requires request`);
      for (const c of t.tools || []) {
        if (c.startsWith("website_") || c.startsWith("http")) continue;
        ok(names.includes(c), `${netRel}: ${t.name} -> ${c} resolves`);
      }
    }
  }
  return m;
}
const main = checkSite("", "agent-manifest.json");
checkSite("", ".well-known/agent-manifest.json");
for (const p of ["peer-towel", "peer-workwear", "peer-textile"])
  checkSite(`peers/${p}`, `peers/${p}/agent-manifest.json`);

ok(JSON.stringify(main) === JSON.stringify(readJson(".well-known/agent-manifest.json")),
   ".well-known manifest identical to root manifest");
const links = readJson("links.json");
ok(links.version === 1 && !!links.networks.factorygate, "links.json shape");
ok(typeof links.networks.factorygate === "object", "links.json factorygate entry");
for (const a of main.actions.agentTools)
  ok(readFileSync(join(root, "site-actions.js"), "utf8").includes(`name: "${a}"`),
     `site-actions.js registers ${a}`);
for (const p of ["index.html", "app.js", "config.js", "styles.css", "site-actions.js",
                 "runtime/index.js", "site.js", "agent-mcp.json", ".well-known/nsdeploy.json", ".well-known/nsdeploy-agent.json", "bridge/agent-manifest.json", "data/catalog.json", "bridge/index.html",
                 "bridge/action-bridge.html", "factorygate.hocon", ".nojekyll", "LICENSE"])
  ok(existsSync(join(root, p)), `static path exists: ${p}`);

// Honesty guards: synthetic labelling present, no currency amounts anywhere.
const allText = files.filter(f => /\.(json|js|html|md|hocon)$/.test(f) && !f.startsWith("tools/") && !f.startsWith("runtime/"))
  .map(f => readFileSync(join(root, f), "utf8")).join("\n");
ok(/synthetic/i.test(allText) && /to be confirmed by the factory/i.test(allText),
   "synthetic-data + to-be-confirmed labelling present");
const money = allText.match(/[$€£¥]\s?\d[\d,]*(\.\d+)?(?![\d"'])|\d+\s?(USD|EUR|CNY|RMB)\b/g);
ok(!money, `no currency amounts in site files${money ? " (found: " + money.join(",") + ")" : ""}`);
ok(!/sk-[A-Za-z0-9]{16,}|api[_-]?key\s*[:=]\s*["'][^"']+/i.test(allText), "no embedded API key");

console.log(failures ? `\n${failures} FAILURE(S) of ${checks} checks` : `\nALL ${checks} CHECKS PASSED`);
process.exit(failures ? 1 : 0);
