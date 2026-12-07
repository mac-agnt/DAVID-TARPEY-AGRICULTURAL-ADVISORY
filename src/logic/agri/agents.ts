/* The four practice agents. Each one reads the shared records, shows the evidence it used and
   proposes; a person confirms. None of them lodges with a regulator, approves money or contacts
   a farmer on its own. All of it runs in the browser on demo data: no model, no external call. */
import { TEMPLATES, type StaffId, type TemplateId } from "./model";
import {
  advisorLoad, advisors, balanceOf, batchRows, daysUntil, deadlineRisks, debtors, eur, farmerEconomics, firstName,
  fmtDay, getState, isOverdue, openRequests, readyToBill, staffName, type AgriState,
} from "./store";
import { dayIso } from "./seed";

export const AGENTS = {
  desk: { id: "desk", name: "Client Desk Assistant", shape: "capsule", tint: "#3f7cac", does: "Turns calls, emails and walk-ins into logged requests, suggests who takes them and drafts the job." },
  guardian: { id: "guardian", name: "Deadline Guardian", shape: "slit", tint: "#c0563f", does: "Watches every scheme deadline and missing document, and proposes the next move before it is late." },
  analyst: { id: "analyst", name: "Practice Analyst", shape: "round", tint: "#66734B", does: "Estimates the contribution of each client and job, and flags fees that do not cover the travel." },
  billing: { id: "billing", name: "Billing Assistant", shape: "bean", tint: "#b07a3c", does: "Finds completed work that has not been invoiced, prepares drafts and batches, and follows up debtors." },
} as const;
export type AgentKey = keyof typeof AGENTS;

/* ── Client Desk Assistant: intake from pasted text ───────────────────── */

export interface Evidence { quote: string; finding: string }
export interface Intake {
  farmerId: string | null;
  farmerGuess: string;
  confidence: "high" | "medium" | "low";
  summary: string;
  template: TemplateId;
  followOn: TemplateId | null;
  owner: StaffId;
  ownerWhy: string;
  visitDays: number[];
  visitLabel: string;
  visitTime: string;
  callbackDue: string;
  docs: string[];
  tasks: string[];
  urgency: "Normal" | "High";
  evidence: Evidence[];
}

const DOW = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

/** Offset in days from today to that weekday next week. */
function nextWeekDay(dow: number) {
  const now = new Date();
  const toMon = ((8 - now.getDay()) % 7) || 7;
  return toMon + (dow - 1);
}

const sentenceWith = (text: string, re: RegExp) => {
  const lines = text.split(/(?<=[.?!])\s+|\n/);
  const hit = lines.find((l) => re.test(l));
  return hit ? hit.replace(/^\s*[A-ZÁÉÍÓÚa-z]+:\s*/, "").trim() : "";
};

export function readIntake(text: string, s: AgriState = getState()): Intake {
  const t = text.toLowerCase();
  const evidence: Evidence[] = [];

  // Who is it: full name first, then surname with a townland.
  let farmerId: string | null = null;
  let farmerGuess = "";
  for (const f of s.farmers) {
    if (t.includes(f.name.toLowerCase())) { farmerId = f.id; farmerGuess = f.name; evidence.push({ quote: sentenceWith(text, new RegExp(f.name, "i")), finding: "Matched " + f.name + ", " + f.farm + " (existing client since " + f.since + ")" }); break; }
  }
  if (!farmerId) {
    for (const f of s.farmers) {
      const sur = f.name.split(" ").pop()!.toLowerCase();
      const town = f.townland.split(",")[0].toLowerCase();
      if (t.includes(sur) && t.includes(town)) { farmerId = f.id; farmerGuess = f.name; evidence.push({ quote: sentenceWith(text, new RegExp(sur, "i")), finding: "Surname and townland match " + f.name + ", " + f.farm }); break; }
    }
  }
  if (farmerId) {
    const f = s.farmers.find((x) => x.id === farmerId)!;
    const town = f.townland.split(",")[0];
    if (t.includes(town.toLowerCase()) || t.includes(f.farm.split(" ")[0].toLowerCase())) evidence.push({ quote: sentenceWith(text, new RegExp(town, "i")), finding: "Townland confirms the holding at " + f.townland });
  } else {
    const m = text.match(/([A-Z][a-zé]+ [A-Z][a-z']+) here/);
    farmerGuess = m ? m[1] : "Unknown caller";
  }

  // What does he want.
  let template: TemplateId = "general";
  let followOn: TemplateId | null = null;
  const shed = /(shed|slatted|lie-back|building|dungstead|extension)/i;
  if (shed.test(text) && /planning/i.test(text)) {
    template = "planning";
    evidence.push({ quote: sentenceWith(text, /planning/i), finding: "New farm building that needs planning: Farm building planning template" });
  } else if (/tams|grant/i.test(text)) template = "tams";
  else if (/biss|basic payment/i.test(text)) template = "biss";
  else if (/acres|scorecard/i.test(text)) template = "acres";
  else if (/accounts|bank statement|receipts/i.test(text)) template = "accounts";
  if (template === "planning" && /tams|grant/i.test(text)) {
    followOn = "tams";
    evidence.push({ quote: sentenceWith(text, /tams|grant/i), finding: "Wants TAMS too: a linked grant application once planning is decided" });
  }

  // Who should take it.
  const named = advisors().find((a) => t.includes(a.first.toLowerCase()) || t.includes(a.first.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")));
  const f = farmerId ? s.farmers.find((x) => x.id === farmerId) : null;
  let owner: StaffId = named?.id ?? f?.advisor ?? "ciaran";
  let ownerWhy = named ? "Asked for " + named.first + " by name" : f?.advisor ? firstName(f.advisor) + " is the advisor on record" : "Most room in the next four weeks";
  if (named) evidence.push({ quote: sentenceWith(text, new RegExp(named.first.normalize("NFD").replace(/[̀-ͯ]/g, "").slice(0, 4), "i")) || sentenceWith(text, new RegExp(named.first, "i")), finding: "Requested advisor: " + named.name + (f?.advisor === named.id ? ", also the advisor on record" : "") });
  const load = advisorLoad(owner, s);
  if (load.verdict === "over") {
    const alt = advisors().map((a) => advisorLoad(a.id, s)).sort((a, b) => a.utilisation - b.utilisation)[0];
    ownerWhy += ". Note: " + firstName(owner) + " is over capacity; " + alt.staff.first + " has room";
  }

  // When.
  const days: number[] = [];
  const found: string[] = [];
  DOW.forEach((d, i) => { if (t.includes(d) && i > 0 && i < 6) { days.push(nextWeekDay(i)); found.push(d[0].toUpperCase() + d.slice(1)); } });
  const mornings = /morning/i.test(text);
  if (days.length) evidence.push({ quote: sentenceWith(text, new RegExp(found[0], "i")), finding: "Visit window: " + found.join(" or ") + (/next week/i.test(text) ? " next week" : "") + (mornings ? ", mornings" : "") });
  const visitDays = days.length ? days : [nextWeekDay(2)];
  const visitLabel = days.length ? found.join(" or ") + (mornings ? " morning" : "") + ", next week" : "Next available weekday";

  // Documents mentioned.
  const docs: string[] = [];
  if (/folio/i.test(text)) { docs.push("Folio and ownership confirmed"); evidence.push({ quote: sentenceWith(text, /folio/i), finding: "Farmer holds the folio map: ask him to have it ready for the visit" }); }
  if (/map/i.test(text) && template === "planning") docs.push("Site location map");

  // Deadline hint.
  if (/spring/i.test(text)) evidence.push({ quote: sentenceWith(text, /spring/i), finding: "Target: lodge before the spring. Proposed planning target " + fmtDay(dayIso(84)) });
  const phone = /(mobile|same number|ring)/i.test(text);
  if (phone) evidence.push({ quote: sentenceWith(text, /(ring you|mobile|same number)/i), finding: "Callback on the mobile on file" + (f ? " (" + f.phone + ")" : "") });

  const tpl = TEMPLATES[template];
  const tasks = [
    firstName(owner) + " to call " + (f ? f.name.split(" ")[0] : farmerGuess.split(" ")[0]) + " back today and confirm the visit",
    "Book the " + tpl.steps.find((x) => x[1] === "visit")?.[0].toLowerCase() + " for " + visitLabel.toLowerCase(),
    ...(docs.length ? ["Ask for: " + docs.join(", ").toLowerCase()] : []),
    ...(followOn ? ["Open the linked " + TEMPLATES[followOn].short + " application once planning is decided"] : []),
  ].filter(Boolean) as string[];

  const summary = template === "planning"
    ? "Planning for a four-bay slatted cattle shed" + (followOn ? ", then TAMS" : "")
    : tpl.label;

  return {
    farmerId, farmerGuess, confidence: farmerId ? (evidence.length > 3 ? "high" : "medium") : "low", summary, template, followOn,
    owner, ownerWhy, visitDays, visitLabel, visitTime: mornings ? "10:00" : "14:00", callbackDue: new Date(new Date().setHours(17, 0, 0, 0)).toISOString(),
    docs, tasks, urgency: template === "planning" || template === "tams" ? "High" : "Normal", evidence,
  };
}

/* ── Deadline Guardian ─────────────────────────────────────────────────── */

export interface GuardianCall { jobId: string; ref: string; farmer: string; title: string; days: number; missing: string[]; owner: StaffId; why: string; moves: ("assign" | "contact" | "followup" | "escalate")[] }
export function guardianCalls(s: AgriState = getState()): GuardianCall[] {
  return deadlineRisks(s, 14).map((r) => {
    const j = r.job; const f = s.farmers.find((x) => x.id === j.farmerId)!;
    const moves: GuardianCall["moves"] = [];
    if (r.missing.length) moves.push("contact", "followup");
    if (r.days <= 5 && !j.escalated) moves.push("escalate");
    const load = advisorLoad(j.owner, s);
    if (load.verdict === "over") moves.unshift("assign");
    const why = r.missing.length
      ? r.missing.length + " item" + (r.missing.length > 1 ? "s" : "") + " missing with " + r.days + " day" + (r.days === 1 ? "" : "s") + " left"
      : r.unconfirmed ? "Waiting for reviewer confirmation" : "Due in " + r.days + " days";
    return { jobId: j.id, ref: j.ref, farmer: f.name, title: j.title, days: r.days, missing: r.missing, owner: j.owner, why, moves };
  });
}

/* ── Practice Analyst ──────────────────────────────────────────────────── */

export interface FeeInputs { fee: number; visits: number; hoursOnFarm: number; officeHours: number; km: number; rate: number; mileage: number }
export function feeCalc(i: FeeInputs) {
  const labour = (i.hoursOnFarm + i.officeHours) * i.rate;
  const travelHours = i.visits * i.km * 2 / 65;
  const travelLabour = 0; // travel time is in the hours above, as the brief's numbers have it
  const mileage = i.visits * i.km * 2 * i.mileage;
  const contribution = i.fee - labour - mileage - travelLabour;
  return { labour, mileage, travelHours: Math.round(travelHours * 10) / 10, contribution, margin: i.fee ? contribution / i.fee : 0 };
}
export const BURKE_NOW: FeeInputs = { fee: 600, visits: 2, hoursOnFarm: 3, officeHours: 1, km: 125, rate: 50, mileage: 0.5 };
export const BURKE_PLAN: FeeInputs = { fee: 695, visits: 1, hoursOnFarm: 2.5, officeHours: 1.5, km: 125, rate: 50, mileage: 0.5 };

export function lowContribution(s: AgriState = getState()) {
  return s.farmers.map((f) => ({ f, e: farmerEconomics(f.id, s) }))
    .filter((x) => x.e.revenue > 0 && x.e.margin < 0.3)
    .sort((a, b) => a.e.margin - b.e.margin);
}

/* ── Billing Assistant ─────────────────────────────────────────────────── */

export function billingFindings(s: AgriState = getState()) {
  const ready = readyToBill(s);
  const rows = batchRows("ACRES 2026", s);
  const d = debtors(s);
  const promises = d.filter((x) => x.inv.followUps.some((f) => f.promise && f.promise < dayIso(0)));
  return {
    ready, readyTotal: ready.reduce((t, b) => t + b.amount, 0),
    batchOk: rows.filter((r) => r.ok), batchEx: rows.filter((r) => !r.ok),
    debt: d, debtTotal: d.reduce((t, x) => t + x.balance, 0), over60: d.filter((x) => x.age > 60), broken: promises,
  };
}

/* ── Home: the practice briefing, one line each, every line opens a filtered page ── */

export interface Brief { id: string; tone: "bad" | "warn" | "ok" | "neutral"; agent?: AgentKey; title: string; note: string; open: { page: "Desk" | "Jobs" | "Time" | "Billing" | "Farmers"; ui?: Record<string, unknown> } }
export function practiceBrief(s: AgriState = getState()): Brief[] {
  const out: Brief[] = [];
  const overdue = openRequests(s).filter(isOverdue);
  overdue.forEach((r) => {
    const f = s.farmers.find((x) => x.id === r.farmerId);
    out.push({ id: "cb-" + r.id, tone: "bad", agent: "desk", title: "Callback to " + (f?.name ?? r.newFarmer) + " is overdue", note: firstName(r.assignee) + " was due " + fmtDay(r.callbackDue) + ". " + r.summary, open: { page: "Desk", ui: { sel: r.id, view: "open" } } });
  });
  // Decisions David can take from Home come first: callbacks to hand over, then expenses to approve.
  const pend = s.expenses.filter((e) => e.status === "pending");
  if (pend.length) out.push({ id: "exp", tone: "neutral", title: pend.length + " expense claims waiting for approval", note: pend.map((e) => staffName(e.staff).split(" ")[0] + " " + eur(e.amount, e.amount % 1 ? 2 : 0)).join(", "), open: { page: "Billing", ui: { view: "expenses", sel: null } } });
  guardianCalls(s).slice(0, 2).forEach((g) => out.push({ id: "dl-" + g.jobId, tone: g.days <= 5 ? "bad" : "warn", agent: "guardian", title: g.farmer + ": " + g.title.replace(/^TAMS: /, "TAMS ") + " due " + (g.days <= 6 ? "in " + g.days + " days" : fmtDay(s.jobs.find((j) => j.id === g.jobId)!.deadline)), note: g.why + (g.missing.length ? ": " + g.missing.join(", ").toLowerCase() : ""), open: { page: "Jobs", ui: { sel: g.jobId } } }));
  const unassigned = openRequests(s).filter((r) => !r.assignee);
  if (unassigned.length) out.push({ id: "un", tone: "warn", agent: "desk", title: unassigned.length + " requests waiting for an advisor", note: unassigned.map((r) => s.farmers.find((f) => f.id === r.farmerId)?.name ?? r.newFarmer).slice(0, 3).join(", "), open: { page: "Desk", ui: { view: "assign", sel: null } } });
  const loads = advisors().map((a) => advisorLoad(a.id, s));
  const tight = loads.filter((l) => l.verdict !== "room");
  if (tight.length) out.push({ id: "cap", tone: tight.some((l) => l.verdict === "over") ? "warn" : "neutral", agent: "analyst", title: tight.map((l) => l.staff.first).join(" and ") + (tight.length > 1 ? " are" : " is") + " near capacity", note: loads.map((l) => l.staff.first + " " + Math.round(l.utilisation * 100) + "%").join(", ") + " of the next four weeks", open: { page: "Time", ui: { view: "capacity" } } });
  const b = billingFindings(s);
  if (b.ready.length || b.batchOk.length) out.push({ id: "ready", tone: "neutral", agent: "billing", title: eur(b.readyTotal + b.batchOk.reduce((t, r) => t + r.amount, 0)) + " of finished work not invoiced", note: b.ready.length + " items ready, plus " + b.batchOk.length + " ACRES annual fees for the batch", open: { page: "Billing", ui: { view: b.ready.length ? "ready" : "batches", sel: null } } });
  if (b.debt.length) out.push({ id: "debt", tone: b.over60.length ? "warn" : "neutral", agent: "billing", title: eur(b.debtTotal) + " outstanding across " + b.debt.length + " invoices", note: b.over60.length + " over 60 days" + (b.broken.length ? ", " + b.broken.length + " promise to pay missed" : ""), open: { page: "Billing", ui: { view: "outstanding", sel: null } } });
  const low = lowContribution(s)[0];
  if (low) out.push({ id: "low", tone: "neutral", agent: "analyst", title: low.f.name + " is below the 30% contribution line", note: "Estimated " + Math.round(low.e.margin * 100) + "% on " + eur(low.e.revenue) + ". Travel is the gap.", open: { page: "Farmers", ui: { sel: low.f.id, tab: "time" } } });
  return out;
}

export const daysLeftLabel = (d: string | null) => { const n = daysUntil(d); return n < 0 ? Math.abs(n) + " days late" : n === 0 ? "today" : n === 1 ? "tomorrow" : n + " days"; };
export const balance = balanceOf;
