import { CONFIG } from "./config.js";

const $ = id => document.getElementById(id);
document.querySelectorAll("[data-project-name]").forEach(e => e.textContent = CONFIG.projectName);
document.querySelectorAll("[data-project-tagline]").forEach(e => e.textContent = CONFIG.projectTagline);
document.title = CONFIG.projectName + " — " + CONFIG.projectTagline + " (Demo)";
$("demoNotice").textContent = CONFIG.demoNotice;

const PRESETS = {
  en: "Need 20,000 cotton bath towels, 70x140 cm, 500 GSM, delivery to Hamburg, target 45 days.",
  ar: "نحتاج 20000 منشفة حمام قطنية، 70x140 سم، 500 GSM، التسليم إلى هامبورغ، خلال 45 يوما.",
  ru: "Нужно 20 000 хлопковых банных полотенец, 70x140 см, 500 GSM, доставка в Гамбург, срок 45 дней.",
  ko: "면 목욕 타월 20,000장, 70x140cm, 500 GSM, 함부르크 배송, 45일 이내 필요합니다."
};
let spec = null, peerResults = [], rfqPack = null, catalog = null;

function log(msg){ const li=document.createElement("li"); li.textContent=new Date().toLocaleTimeString()+" — "+msg; $("timeline").appendChild(li); }
function setPreset(){ $("request").value = PRESETS[$("preset").value]; }
$("preset").addEventListener("change", setPreset); setPreset();

async function init(){
  try {
    const network = await fetch("factorygate.network.json").then(r=>r.json());
    catalog = await fetch("data/catalog.json").then(r=>r.json());
    $("agents").innerHTML = network.tools.map(t =>
      `<div class="agent"><b>${t.name}</b><span class="muted">${t.function?.description || "Website tool"}</span></div>`).join("");
    log("Loaded network ("+network.tools.length+" agents). Zero-Key Demo Mode active; assistant below uses the official browser runtime with your own key.");
  } catch(e){ log("Runtime load failed (open via local server, not file://): "+e.message); }
}
init();

// Deterministic spec normalizer (zero-key). LLM mode would replace/augment this.
function normalize(text){
  const clean = text.replace(/,/g,"").replace(/(\d)\s(?=\d{3}\b)/g,"$1");
  const num = (re)=>{ const m=clean.match(re); return m?Number(m[1]):null; };
  return {
    product: /towel|منشفة|полотенец|타월/i.test(text) ? "cotton bath towel" : "unspecified product (needs clarification)",
    material: /cotton|قطنية|хлопков|면/i.test(text) ? "cotton" : "to be confirmed",
    quantity_pieces: num(/(\d{3,})\s*(?:cotton|pieces|pcs|منشفة|хлопковых|장)?/i),
    size_cm: (text.match(/(\d+)\s*x\s*(\d+)\s*(?:cm|سم)?/i)||[]).slice(1,3).join("x") || "to be confirmed",
    gsm: num(/(\d+)\s*GSM/i),
    destination: /Hamburg|هامبورغ|Гамбург|함부르크/i.test(text) ? "Hamburg" : "to be confirmed",
    target_days: num(/(\d+)\s*(?:days|يوما|дней|일)/i),
    missing_or_unconfirmed: ["exact price","payment terms","FOB port","certificates","sample policy confirmation"]
  };
}
$("normalizeBtn").addEventListener("click",()=>{
  spec = normalize($("request").value);
  $("specOut").innerHTML = "<pre>"+JSON.stringify(spec,null,2)+"</pre>";
  $("askPeersBtn").disabled = false;
  log("front_man routed request; spec_normalizer produced structured spec. Unconfirmed items flagged, not invented.");
});
$("resetBtn").addEventListener("click",()=>location.reload());

$("askPeersBtn").addEventListener("click",()=>{
  $("consentPeers").innerHTML = catalog.factories.map(f=>`<li>${f.display_name} — <code>${f.peer_manifest}</code></li>`).join("");
  $("consentDialog").showModal();
});
$("consentNo").addEventListener("click",()=>{ $("consentDialog").close(); log("User declined peer contact. Nothing shared."); });
$("consentYes").addEventListener("click", async ()=>{
  $("consentDialog").close();
  log("Consent granted. Contacting demo peers with structured spec only (sly/minimum-data principle).");
  peerResults = catalog.factories.map(f => ({
    factory: f.display_name, peer_manifest: f.peer_manifest,
    can_supply_demo_assessment: f.categories.includes("bath_towel") ? "Potentially — demo rule match" : "Outside demo category",
    demo_moq_note: f.demo_moq_note, demo_lead_time_note: f.demo_lead_time_note,
    indicative_price: "To be confirmed by factory — no price quoted in demo",
    certificates: "None claimed in demo — to be confirmed with evidence",
    sample_policy: "To be confirmed by factory"
  }));
  $("compareOut").innerHTML = "<table><tr><th>Demo factory</th><th>Assessment</th><th>MOQ (demo note)</th><th>Lead time (demo note)</th><th>Price</th><th>Certificates</th></tr>"+
    peerResults.map(r=>`<tr><td>${r.factory}</td><td>${r.can_supply_demo_assessment}</td><td>${r.demo_moq_note}</td><td>${r.demo_lead_time_note}</td><td>${r.indicative_price}</td><td>${r.certificates}</td></tr>`).join("")+"</table>";
  $("complianceOut").innerHTML = "<strong>compliance_checker:</strong> No price or certificate was invented. Payment terms, FOB port, exact price, certificates and sample policy remain <em>to be confirmed by the factory</em> with evidence.";
  $("buildRfqBtn").disabled = false;
  log("Peer responses received (simulated locally from demo catalog). compliance_checker flagged unconfirmed items.");
});

// Shared page operations: buttons and site-actions.js call the same code.
// Refusals return {ok:false, reason, field} and change nothing.
export const page = {
  getCatalogState(){
    return { demo:true, notice:CONFIG.demoNotice, catalog,
      spec, peer_results:peerResults, rfq_pack:rfqPack,
      human_confirmed:$("humanConfirm").checked };
  },
  buildRfqPack(){
    if(!spec) return { ok:false, reason:"Normalize a sourcing request first.", field:"request" };
    if(!peerResults.length) return { ok:false, reason:"Ask the demo peers (with consent) before building the RFQ pack.", field:"peers" };
    if(!$("humanConfirm").checked) return { ok:false, reason:"Tick the human-confirmation box first.", field:"humanConfirm" };
    rfqPack = { rfq_id:"DEMO-"+Date.now(), project:CONFIG.projectName, demo:true,
      notice:CONFIG.demoNotice, spec, candidates:peerResults,
      human_confirmation_required_before_sending:true, sent:false,
      to_be_confirmed_by_factory:["exact price","payment terms","FOB port","certificates with evidence","sample policy","final lead time"] };
    $("rfqOut").textContent = JSON.stringify(rfqPack,null,2);
    $("downloadBtn").disabled=false;
    log("rfq_composer built RFQ pack. Not sent — human confirmation gate remains.");
    return { ok:true, rfq_pack:rfqPack };
  }
};
$("buildRfqBtn").addEventListener("click",()=>{
  const r = page.buildRfqPack();
  if(!r.ok) alert(r.reason);
});
$("downloadBtn").addEventListener("click",()=>{
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([JSON.stringify(rfqPack,null,2)],{type:"application/json"}));
  a.download="rfq-pack-demo.json"; a.click(); URL.revokeObjectURL(a.href);
});
$("printBtn").addEventListener("click",()=>window.print());
