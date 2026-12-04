import { createHash } from "node:crypto";
export const concerns = ["relationships","career-business","family-harmony","money-resources","life-direction","personal-growth"];
const themes = ["IDENTITY","RELATIONSHIP","EXPRESSION","STRUCTURE","ADAPTABILITY","RESPONSIBILITY","REFLECTION","RESOURCE","ACTION","LEARNING","HARMONY","VISION"];
const nonempty = v => typeof v === "string" && v.trim().length > 0;
function canonical(v) {
  if (Array.isArray(v)) return "[" + v.map(canonical).join(",") + "]";
  if (v !== null && typeof v === "object") return "{" + Object.keys(v).sort().map(k=>JSON.stringify(k)+":"+canonical(v[k])).join(",") + "}";
  if (v === undefined) throw Error("Undefined value");
  return JSON.stringify(v);
}
export function contentHash(entry) {
  const { approval, content_hash, status, ...body } = entry;
  return createHash("sha256").update(canonical(body)).digest("hex");
}
// Private foundation only. Approval ledger must be supplied by trusted editorial storage,
// never by a request or by the candidate itself.
export function loadApproved(entries, ledger, founderId) {
  if (!nonempty(founderId) || !Array.isArray(entries) || !Array.isArray(ledger)) throw Error("Invalid catalogue");
  const seen = new Set(), approved = [];
  for (const e of entries) {
    if (!/^K\d{3,}$/.test(e.id) || !Number.isSafeInteger(e.revision) || e.revision < 1 || seen.has(e.id)) throw Error("Invalid identity");
    seen.add(e.id);
    if (e.status !== "APPROVED") continue;
    if (e.methodology_version !== "loshu-v1" || e.content_hash !== contentHash(e) ||
      !themes.includes(e.theme) || !concerns.includes(e.concern) ||
      !nonempty(e.question) || !e.question.trim().endsWith("?") ||
      !nonempty(e.rationale) || !Array.isArray(e.sources) || !e.sources.length ||
      !e.sources.every(s=>["id","author","title","edition","tradition","location","evidence"].every(k=>nonempty(s[k]))) ||
      !Array.isArray(e.exclusions) || !Array.isArray(e.contradictions) || e.contradictions.some(c=>c.resolution !== "RESOLVED")) throw Error("Invalid approved content");
    const records = ledger.filter(a=>a.id===e.id && a.revision===e.revision && a.content_hash===e.content_hash);
    if(records.length!==1) throw Error("Missing or ambiguous approval");
    const a=records[0];
    // Initial founder-only gate; later reviewer transition deliberately not implemented.
    if(a.reviewer!==founderId || a.decision!=="APPROVED" || !nonempty(a.date) || Number(e.id.slice(1))>15) throw Error("Invalid approval");
    approved.push(JSON.parse(JSON.stringify(e)));
  }
  return approved;
}
// Input claims must originate from buildClaims, not client requests.
// Returns evidence-linked questions, not new claims or numerical calculations.
export function compose(entries, claims, concern, ledger, founderId) {
  if(!concerns.includes(concern)) throw Error("Invalid concern");
  return loadApproved(entries,ledger,founderId).filter(e=>e.concern===concern).flatMap(e=>{
    const c=claims.find(c=>c.category==="CONTEXTUAL" && c.context_focus===concern && c.theme===e.theme && c.methodology_version==="loshu-v1" && c.signal_refs?.length);
    return c ? [{entry_id:e.id,revision:e.revision,content_hash:e.content_hash,question:e.question,claim_ref:c.claim_id,signal_refs:[...c.signal_refs]}] : [];
  });
}
