/* The one store every agricultural workspace reads and writes. State lasts for the session.
   Every action that changes a record writes an activity line, so the farmer's history, the
   job log and the audit trail all come from the same place. */
import { useSyncExternalStore } from "react";
import {
  RATES, TEMPLATES,
  type Act, type Channel, type Comm, type Doc, type Expense, type Farmer, type FollowUp, type Invoice, type InvoiceLine,
  type Job, type Region, type Req, type Role, type Staff, type StaffId, type TemplateId, type TimeEntry, type TimeKind, type Urgency, type Visit,
} from "./model";
import {
  ACTIVITY, COMMS, DOCS, EXPENSES, FARMERS, INVOICES, JOBS, REQUESTS, STAFF, TIME, VISITS, at, dayIso,
} from "./seed";

export type PageKey = "Desk" | "Jobs" | "Time" | "Billing" | "Farmers" | "Advisor";

export interface Ui {
  desk: { view: string; sel: string | null; logOpen: boolean; intakeOpen: boolean };
  jobs: { view: string; sel: string | null; campaign: string; filter: string };
  time: { view: string; staff: StaffId | "all" };
  billing: { view: string; sel: string | null };
  farmers: { sel: string | null; tab: string; query: string };
}

export interface AgriState {
  staff: Staff[];
  farmers: Farmer[];
  requests: Req[];
  jobs: Job[];
  time: TimeEntry[];
  expenses: Expense[];
  visits: Visit[];
  invoices: Invoice[];
  docs: Doc[];
  comms: Comm[];
  activity: Act[];
  role: Role;
  roleStaff: StaffId;
  timer: { staff: StaffId; farmerId: string | null; jobId: string | null; kind: TimeKind; started: number } | null;
  ui: Ui;
  toast: { id: number; text: string } | null;
  seq: number;
}

const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

let state: AgriState = {
  staff: clone(STAFF), farmers: clone(FARMERS), requests: clone(REQUESTS), jobs: clone(JOBS), time: clone(TIME),
  expenses: clone(EXPENSES), visits: clone(VISITS), invoices: clone(INVOICES), docs: clone(DOCS), comms: clone(COMMS),
  activity: clone(ACTIVITY), role: "management", roleStaff: "david", timer: null,
  ui: {
    desk: { view: "open", sel: null, logOpen: false, intakeOpen: false },
    jobs: { view: "board", sel: null, campaign: "BISS 2027 (demo)", filter: "all" },
    time: { view: "planner", staff: "all" },
    billing: { view: "ready", sel: null },
    farmers: { sel: null, tab: "overview", query: "" },
  },
  toast: null, seq: 3200,
};

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
export const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const getState = () => state;
function set(patch: Partial<AgriState> | ((s: AgriState) => Partial<AgriState>)) {
  const p = typeof patch === "function" ? patch(state) : patch;
  state = { ...state, ...p };
  emit();
}
export function useAgri(): AgriState {
  return useSyncExternalStore(subscribe, getState);
}

const nowIso = () => new Date().toISOString();
const nextId = (prefix: string) => { state.seq += 1; return prefix + state.seq; };
const round2 = (n: number) => Math.round(n * 100) / 100;

/* ── lookups ───────────────────────────────────────────────────────────── */

export const staffOf = (id: StaffId | null | undefined) => state.staff.find((s) => s.id === id);
export const staffName = (id: StaffId | "agent" | "system" | null | undefined) =>
  id === "agent" ? "Pulse agent" : id === "system" ? "Pulse" : staffOf(id as StaffId)?.name ?? "Unassigned";
export const firstName = (id: StaffId | null | undefined) => staffOf(id)?.first ?? "Unassigned";
export const farmerOf = (id: string | null | undefined) => state.farmers.find((f) => f.id === id);
export const jobOf = (id: string | null | undefined) => state.jobs.find((j) => j.id === id);
export const invoiceOf = (id: string | null | undefined) => state.invoices.find((i) => i.id === id);
export const reqOf = (id: string | null | undefined) => state.requests.find((r) => r.id === id);
export const advisors = () => state.staff.filter((s) => s.kind === "advisor");

/* ── navigation bridge (PulseLogic sets the real router) ───────────────── */

type Router = (page: string, extra?: Record<string, unknown>) => void;
let router: Router = () => {};
export const setRouter = (r: Router) => { router = r; };

export const PAGE_ROUTES: Record<PageKey, [string, Record<string, unknown>?]> = {
  Desk: ["ClientDesk"], Jobs: ["Jobs"], Time: ["TimeVisits"], Billing: ["Billing"], Advisor: ["MyWork"],
  Farmers: ["Records", { recSection: "farmers" }],
};

/** Open a workspace, optionally filtered or on a record. */
export function open(page: PageKey, ui?: Partial<Ui[keyof Ui]>) {
  const key = ({ Desk: "desk", Jobs: "jobs", Time: "time", Billing: "billing", Farmers: "farmers" } as const)[page as "Desk"];
  if (key && ui) set((s) => ({ ui: { ...s.ui, [key]: { ...s.ui[key], ...ui } } }));
  const [p, extra] = PAGE_ROUTES[page];
  router(p, extra);
}
export const openFarmer = (id: string, tab = "overview") => open("Farmers", { sel: id, tab });
export const openJob = (id: string) => open("Jobs", { sel: id });
export const openRequest = (id: string) => {
  const r = reqOf(id);
  open("Desk", { sel: id, view: r?.status === "resolved" ? "resolved" : "open" });
};
export const openInvoice = (id: string) => open("Billing", { sel: id, view: invoiceOf(id)?.status === "draft" ? "drafts" : "outstanding" });

export function setUi<K extends keyof Ui>(key: K, patch: Partial<Ui[K]>) {
  set((s) => ({ ui: { ...s.ui, [key]: { ...s.ui[key], ...patch } } }));
}

let toastN = 0;
export function toast(text: string) {
  const id = ++toastN;
  set({ toast: { id, text } });
  window.setTimeout(() => { if (state.toast?.id === id) set({ toast: null }); }, 3600);
}

/* ── activity ──────────────────────────────────────────────────────────── */

function log(a: Omit<Act, "id" | "at"> & { at?: string }): Act {
  const act: Act = { id: nextId("a-"), at: a.at ?? nowIso(), ...a };
  state = { ...state, activity: [act, ...state.activity] };
  return act;
}
const actor = (): StaffId => state.roleStaff;

/* ── roles ─────────────────────────────────────────────────────────────── */

export const ROLE_DEFS: { id: Role; label: string; who: StaffId; blurb: string }[] = [
  { id: "management", label: "Management", who: "david", blurb: "David's briefing, every workspace and every approval" },
  { id: "office", label: "Office manager", who: "aine", blurb: "Client Desk, assignment and the billing queues" },
  { id: "advisor", label: "Advisor", who: "ciaran", blurb: "Assigned jobs, visits and client commitments" },
  { id: "field", label: "Field advisor (mobile)", who: "orla", blurb: "Today's visits on the phone" },
];
export function setRole(role: Role) {
  const def = ROLE_DEFS.find((r) => r.id === role)!;
  set({ role, roleStaff: def.who });
  if (role === "office") open("Desk", { view: "open" });
  else if (role === "advisor") open("Advisor");
  else if (role === "management") router("Home");
}

/* ── requests (Client Desk) ────────────────────────────────────────────── */

export interface NewRequest {
  farmerId: string | null;
  newFarmer?: { name: string; townland: string; region: Region; phone: string };
  channel: Channel;
  summary: string;
  detail: string;
  urgency: Urgency;
  assignee: StaffId | null;
  callbackDue: string | null;
  jobId: string | null;
  by?: StaffId | "agent";
  suggestedTemplate?: TemplateId;
}

export function registerFarmer(input: { name: string; townland: string; region: Region; phone: string; enterprise?: string }): Farmer {
  const reg = { Gort: [53.0661, -8.8197, 6], Loughrea: [53.1967, -8.5673, 30], Kinvara: [53.1393, -8.9373, 14], Ennis: [52.8436, -8.9864, 35], Clifden: [53.4889, -10.0194, 125] }[input.region];
  const f: Farmer = {
    id: nextId("f-"), name: input.name, farm: input.townland.split(",")[0] + " Farm", townland: input.townland, region: input.region,
    enterprise: input.enterprise || "To confirm", ha: 0, herd: "To confirm", advisor: null, contract: { kind: "none", fee: 0, includes: [], renews: "" },
    status: "new", since: new Date().getFullYear(), phone: input.phone || "To confirm", email: "", km: reg[2], lat: reg[0] + 0.03, lng: reg[1] + 0.04,
  };
  state = { ...state, farmers: [f, ...state.farmers] };
  log({ who: actor(), kind: "farmer", text: "Registered a new client, " + f.name, farmerId: f.id });
  emit();
  return f;
}

export function logRequest(input: NewRequest): Req {
  let farmerId = input.farmerId;
  if (!farmerId && input.newFarmer) farmerId = registerFarmer(input.newFarmer).id;
  const by = input.by ?? actor();
  const ref = "CD-" + (3122 + state.requests.length - 10 + 1);
  const status: Req["status"] = input.assignee ? (input.callbackDue ? "callback" : "progress") : "new";
  const r: Req = {
    id: nextId("r-"), ref, farmerId, channel: input.channel, summary: input.summary, detail: input.detail, urgency: input.urgency,
    assignee: input.assignee, callbackDue: input.callbackDue, status, jobId: input.jobId, createdAt: nowIso(), createdBy: by,
    notes: [], history: [{ at: nowIso(), by, text: "Logged from " + (input.channel === "Walk-in" ? "a walk-in" : input.channel === "Meeting" ? "a meeting" : "a " + input.channel.toLowerCase() + (input.channel === "Phone" ? " call" : "")) }],
    suggestedTemplate: input.suggestedTemplate,
  };
  if (input.assignee) r.history.push({ at: nowIso(), by, text: "Assigned to " + staffName(input.assignee) + (input.callbackDue ? ", callback by " + fmtWhen(input.callbackDue) : "") });
  const comm: Comm | null = farmerId ? { id: nextId("c-"), farmerId, at: nowIso(), channel: input.channel, dir: "in", by: by === "agent" ? "aine" : by, summary: input.summary } : null;
  state = { ...state, requests: [r, ...state.requests], comms: comm ? [comm, ...state.comms] : state.comms };
  log({ who: by, agent: by === "agent" ? "Client Desk Assistant" : undefined, kind: "request", text: "Logged " + r.ref + ": " + r.summary, farmerId: farmerId ?? undefined, reqId: r.id });
  emit();
  return r;
}

function patchReq(id: string, fn: (r: Req) => Partial<Req>, history?: string, by: StaffId | "agent" = actor()) {
  state = {
    ...state,
    requests: state.requests.map((r) => r.id !== id ? r : { ...r, ...fn(r), history: history ? [...r.history, { at: nowIso(), by, text: history }] : r.history }),
  };
}

export function assignRequest(id: string, staff: StaffId, callbackDue: string | null, by: StaffId | "agent" = actor()) {
  const r = reqOf(id); if (!r) return;
  const was = r.assignee;
  patchReq(id, (x) => ({ assignee: staff, callbackDue: callbackDue ?? x.callbackDue, status: x.status === "resolved" ? x.status : (callbackDue ?? x.callbackDue) ? "callback" : "progress" }),
    (was && was !== staff ? "Reassigned from " + staffName(was) + " to " + staffName(staff) : "Assigned to " + staffName(staff)) + (callbackDue ? ", callback by " + fmtWhen(callbackDue) : ""), by);
  log({ who: by, kind: "request", text: (was && was !== staff ? "Reassigned " : "Assigned ") + r.ref + " to " + staffName(staff), farmerId: r.farmerId ?? undefined, reqId: id });
  emit();
}

export function addRequestNote(id: string, text: string) {
  const r = reqOf(id); if (!r || !text.trim()) return;
  state = { ...state, requests: state.requests.map((x) => x.id === id ? { ...x, notes: [...x.notes, { at: nowIso(), by: actor(), text: text.trim() }] } : x) };
  log({ who: actor(), kind: "request", text: "Added an internal note to " + r.ref, farmerId: r.farmerId ?? undefined, reqId: id });
  emit();
}

export function markCalledBack(id: string, note: string) {
  const r = reqOf(id); if (!r) return;
  const by = r.assignee ?? actor();
  patchReq(id, () => ({ status: r.jobId ? "progress" : "progress", callbackDue: null }), "Called back" + (note ? ": " + note : ""), by);
  if (r.farmerId) state = { ...state, comms: [{ id: nextId("c-"), farmerId: r.farmerId, at: nowIso(), channel: "Phone", dir: "out", by, summary: note || "Called back about " + r.summary.toLowerCase() }, ...state.comms] };
  log({ who: by, kind: "request", text: "Called back on " + r.ref, farmerId: r.farmerId ?? undefined, reqId: id });
  emit();
}

export function resolveRequest(id: string, resolution: string) {
  const r = reqOf(id); if (!r) return;
  patchReq(id, () => ({ status: "resolved", resolution, callbackDue: null }), "Resolved: " + resolution);
  log({ who: actor(), kind: "request", text: "Resolved " + r.ref + ": " + resolution, farmerId: r.farmerId ?? undefined, reqId: id });
  emit();
}

/* ── jobs ──────────────────────────────────────────────────────────────── */

const nextWeekday = (from: number, preferDow?: number) => {
  for (let i = from; i < from + 14; i++) {
    const d = new Date(); d.setDate(d.getDate() + i);
    const dow = d.getDay();
    if (dow === 0 || dow === 6) continue;
    if (preferDow === undefined || dow === preferDow) return i;
  }
  return from;
};

export function createJob(input: { farmerId: string; template: TemplateId; title?: string; owner: StaffId; deadline?: string | null; requestId?: string; linkedJobId?: string; by?: StaffId | "agent"; visitDays?: number[]; visitTime?: string }): Job {
  const t = TEMPLATES[input.template];
  const f = farmerOf(input.farmerId)!;
  const id = nextId("j-");
  const ref = "J-" + (1980 + state.jobs.filter((j) => j.created > at(-1)).length + 1);
  const covered = f.contract.includes.includes(input.template);
  const steps = t.steps.map((s, i) => ({ id: id + "-s" + i, label: s[0], kind: s[1], hours: s[2], done: false }));
  if (input.requestId) { steps[0].done = input.template === "planning"; if (steps[0].done) { (steps[0] as any).doneAt = nowIso(); (steps[0] as any).doneBy = input.owner; } }
  const job: Job = {
    id, ref, farmerId: input.farmerId, template: input.template, title: input.title || t.label, owner: input.owner, reviewer: "david",
    deadline: input.deadline ?? null, deadlineLabel: t.deadlineLabel, created: nowIso(), status: "open", steps,
    checklist: t.checklist.map((label) => ({ label, have: false })),
    milestones: covered ? [] : t.milestones.map((m, i) => ({ id: id + "-m" + i, label: m[0], amount: m[1], afterStep: steps[m[2]].id, status: "pending" as const })),
    critical: t.critical, covered, requestId: input.requestId, linkedJobId: input.linkedJobId, log: [],
  };
  const by = input.by ?? actor();
  // Visit steps go straight into the planner.
  const visits: Visit[] = [];
  let day = nextWeekday(2);
  steps.forEach((s, i) => {
    if (s.kind !== "visit") return;
    const pref = input.visitDays?.[visits.length];
    day = pref !== undefined ? pref : nextWeekday(day + (visits.length ? 2 : 0));
    visits.push({ id: nextId("v-"), farmerId: f.id, jobId: id, staff: input.owner, date: dayIso(day), start: input.visitTime || (i % 2 ? "14:00" : "10:00"), mins: Math.round(s.hours * 60), purpose: s.label, status: "planned", km: f.km * 2 });
    day += 1;
  });
  state = {
    ...state, jobs: [job, ...state.jobs], visits: [...state.visits, ...visits],
    farmers: state.farmers.map((x) => x.id === f.id && !x.advisor ? { ...x, advisor: input.owner } : x),
    requests: input.requestId ? state.requests.map((r) => r.id === input.requestId ? { ...r, jobId: id, status: r.status === "resolved" ? r.status : "progress", history: [...r.history, { at: nowIso(), by, text: "Converted to job " + ref + " (" + t.label + ")" }] } : r) : state.requests,
  };
  log({ who: by, agent: by === "agent" ? "Client Desk Assistant" : undefined, kind: "job", text: "Created " + ref + ": " + job.title + " for " + f.name + ", owner " + staffName(input.owner) + (visits.length ? ", " + visits.length + " visits planned" : ""), farmerId: f.id, jobId: id, reqId: input.requestId });
  emit();
  return job;
}

function patchJob(id: string, fn: (j: Job) => Partial<Job>) {
  state = { ...state, jobs: state.jobs.map((j) => j.id === id ? { ...j, ...fn(j) } : j) };
}
function refreshMilestones(j: Job): Job["milestones"] {
  return j.milestones.map((m) => {
    const s = j.steps.find((x) => x.id === m.afterStep);
    if (m.status === "pending" && s?.done) return { ...m, status: "ready" };
    if (m.status === "ready" && s && !s.done && !m.invoiceId) return { ...m, status: "pending" };
    return m;
  });
}

/** Why a step can't simply be ticked, or null. */
export function stepBlock(j: Job, stepId: string): string | null {
  const s = j.steps.find((x) => x.id === stepId); if (!s) return null;
  if (s.done) return null;
  if (s.kind === "review") return "Needs the reviewer's confirmation";
  if (s.kind === "submit" && j.critical) return "Needs reviewer approval and submission evidence";
  if (s.kind === "decision") return "Record the decision";
  return null;
}

export function toggleStep(jobId: string, stepId: string, logTime = true) {
  const j = jobOf(jobId); if (!j) return;
  const s = j.steps.find((x) => x.id === stepId); if (!s) return;
  if (!s.done && stepBlock(j, stepId)) return;
  const by = actor() === "david" || actor() === "aine" || actor() === "brid" ? j.owner : actor();
  const done = !s.done;
  const steps = j.steps.map((x) => x.id === stepId ? { ...x, done, doneAt: done ? nowIso() : undefined, doneBy: done ? by : undefined } : x);
  const next = { ...j, steps };
  patchJob(jobId, () => ({ steps, milestones: refreshMilestones(next), status: done && steps.every((x) => x.done) ? "complete" : j.status === "complete" && !done ? "open" : j.status }));
  if (done && logTime && s.hours > 0) {
    state = { ...state, time: [{ id: nextId("t-"), staff: by, farmerId: j.farmerId, jobId, date: dayIso(0), minutes: Math.round(s.hours * 60), kind: s.kind === "visit" ? "Site visit" : s.kind === "external" ? "Drafting" : "Office", billable: !j.covered, note: s.label, source: "Manual" }, ...state.time] };
  }
  log({ who: by, kind: "job", text: (done ? "Completed " : "Reopened ") + "“" + s.label + "” on " + j.ref, farmerId: j.farmerId, jobId });
  const ready = refreshMilestones(next).filter((m, i) => m.status === "ready" && j.milestones[i]?.status === "pending");
  ready.forEach((m) => log({ who: "system", kind: "billing", text: "Billing milestone ready: " + m.label + " (" + eur(m.amount) + ") on " + j.ref, farmerId: j.farmerId, jobId }));
  emit();
}

export function setChecklist(jobId: string, label: string, have: boolean, attach = true) {
  const j = jobOf(jobId); if (!j) return;
  patchJob(jobId, (x) => ({ checklist: x.checklist.map((c) => c.label === label ? { ...c, have } : c) }));
  if (have && attach) {
    const doc: Doc = { id: nextId("d-"), name: farmerOf(j.farmerId)!.name.split(" ").pop() + " " + label.toLowerCase() + ".pdf", kind: "PDF", farmerId: j.farmerId, jobId, at: nowIso(), by: actor(), size: "180 KB", src: "Google Drive", preview: "form" };
    state = { ...state, docs: [doc, ...state.docs] };
  }
  log({ who: actor(), kind: "job", text: (have ? "Recorded receipt of " : "Marked missing: ") + label + " on " + j.ref, farmerId: j.farmerId, jobId });
  emit();
}

/** Story 2: the missing document arrives and the application moves to review. */
export function receiveDocument(jobId: string, label: string) {
  setChecklist(jobId, label, true);
  const j = jobOf(jobId)!;
  if (j.checklist.every((c) => c.have)) {
    const firstReview = j.steps.findIndex((s) => s.kind === "review");
    const steps = j.steps.map((s, i) => i < firstReview && !s.done && s.kind !== "visit" ? { ...s, done: true, doneAt: nowIso(), doneBy: j.owner } : s);
    patchJob(jobId, (x) => ({ steps, milestones: refreshMilestones({ ...x, steps }) }));
    requestReview(jobId, j.owner);
  }
}

export function requestReview(jobId: string, by: StaffId = actor()) {
  const j = jobOf(jobId); if (!j) return;
  patchJob(jobId, () => ({ status: "review", review: { requestedAt: nowIso(), requestedBy: by } }));
  log({ who: by, kind: "job", text: "Sent " + j.ref + " to " + staffName(j.reviewer) + " for review", farmerId: j.farmerId, jobId });
  emit();
}

export function approveReview(jobId: string, by: StaffId = actor()) {
  const j = jobOf(jobId); if (!j) return;
  const steps = j.steps.map((s) => s.kind === "review" && !s.done ? { ...s, done: true, doneAt: nowIso(), doneBy: by } : s);
  patchJob(jobId, (x) => ({ steps, status: "open", review: { requestedAt: x.review?.requestedAt ?? nowIso(), requestedBy: x.review?.requestedBy ?? x.owner, approvedBy: by, approvedAt: nowIso() }, milestones: refreshMilestones({ ...x, steps }) }));
  log({ who: by, kind: "job", text: "Approved the review on " + j.ref + ". Ready to submit.", farmerId: j.farmerId, jobId });
  emit();
}

export function recordSubmission(jobId: string, ref: string, evidence: string, by: StaffId = actor()) {
  const j = jobOf(jobId); if (!j) return false;
  if (j.critical && !j.review?.approvedBy) return false;
  if (!ref.trim() || !evidence.trim()) return false;
  const idx = j.steps.findIndex((s) => s.kind === "submit" && !s.done);
  const steps = j.steps.map((s, i) => i === idx ? { ...s, done: true, doneAt: nowIso(), doneBy: j.owner } : s);
  const doc: Doc = { id: nextId("d-"), name: evidence, kind: "PDF", farmerId: j.farmerId, jobId, at: nowIso(), by, size: "96 KB", src: "DAFM import", preview: "letter" };
  const allDone = steps.every((s) => s.done);
  patchJob(jobId, (x) => ({ steps, status: allDone ? "complete" : "submitted", submission: { ref, at: nowIso(), by: j.owner, evidence, confirmedBy: by }, milestones: refreshMilestones({ ...x, steps }), decision: x.template === "planning" && !x.decision ? "pending" : x.decision }));
  state = { ...state, docs: [doc, ...state.docs] };
  log({ who: by, kind: "job", text: "Confirmed submission of " + j.ref + " (" + ref + ") with evidence attached", farmerId: j.farmerId, jobId });
  refreshMilestones({ ...j, steps }).forEach((m, i) => { if (m.status === "ready" && j.milestones[i]?.status === "pending") log({ who: "system", kind: "billing", text: "Billing milestone ready: " + m.label + " (" + eur(m.amount) + ") on " + j.ref, farmerId: j.farmerId, jobId }); });
  emit();
  return true;
}

export function recordDecision(jobId: string, decision: "granted" | "refused") {
  const j = jobOf(jobId); if (!j) return;
  const idx = j.steps.findIndex((s) => s.kind === "decision" && !s.done);
  const steps = j.steps.map((s, i) => i === idx ? { ...s, done: true, doneAt: nowIso(), doneBy: j.owner } : s);
  patchJob(jobId, (x) => ({ steps, decision, status: "open", milestones: refreshMilestones({ ...x, steps }) }));
  log({ who: actor(), kind: "job", text: "Recorded planning decision on " + j.ref + ": " + (decision === "granted" ? "granted" : "refused"), farmerId: j.farmerId, jobId });
  emit();
}

/** Planning granted: open the linked TAMS application without losing the planning history. */
export function createLinkedGrant(jobId: string): Job | null {
  const j = jobOf(jobId); if (!j) return null;
  const g = createJob({ farmerId: j.farmerId, template: "tams", title: "TAMS: " + j.title.replace(/,? ?planning$/i, "").toLowerCase(), owner: j.owner, linkedJobId: j.id, deadline: dayIso(45) });
  const steps = j.steps.map((s) => s.label === "Linked grant application" && !s.done ? { ...s, done: true, doneAt: nowIso(), doneBy: j.owner } : s);
  patchJob(jobId, (x) => ({ linkedJobId: g.id, steps, milestones: refreshMilestones({ ...x, steps }) }));
  // Planning permission is already on file for the grant.
  patchJob(g.id, (x) => ({ checklist: x.checklist.map((c) => c.label.startsWith("Planning") ? { ...c, have: true } : c) }));
  log({ who: actor(), kind: "job", text: "Opened " + g.ref + " linked to " + j.ref, farmerId: j.farmerId, jobId: g.id });
  emit();
  return g;
}

export function reassignJob(jobId: string, staff: StaffId, by: StaffId | "agent" = actor()) {
  const j = jobOf(jobId); if (!j) return;
  patchJob(jobId, () => ({ owner: staff }));
  state = { ...state, visits: state.visits.map((v) => v.jobId === jobId && v.status === "planned" ? { ...v, staff } : v) };
  log({ who: by, agent: by === "agent" ? "Deadline Guardian" : undefined, kind: "job", text: "Made " + staffName(staff) + " responsible for " + j.ref, farmerId: j.farmerId, jobId });
  emit();
}

export function bulkAssign(jobIds: string[], staff: StaffId) {
  jobIds.forEach((id) => patchJob(id, () => ({ owner: staff })));
  log({ who: actor(), kind: "job", text: "Assigned " + jobIds.length + " applications to " + staffName(staff) });
  emit();
}

export function addJobNote(jobId: string, text: string) {
  const j = jobOf(jobId); if (!j || !text.trim()) return;
  patchJob(jobId, (x) => ({ log: [...x.log, { at: nowIso(), by: actor(), text: text.trim() }] }));
  log({ who: actor(), kind: "job", text: "Note on " + j.ref + ": " + text.trim(), farmerId: j.farmerId, jobId });
  emit();
}

export function attachDoc(jobId: string, name: string, preview: Doc["preview"] = "form", src: Doc["src"] = "Upload") {
  const j = jobOf(jobId); if (!j) return;
  const doc: Doc = { id: nextId("d-"), name, kind: preview === "drawing" ? "Drawing" : preview === "photo" ? "Photo" : "PDF", farmerId: j.farmerId, jobId, at: nowIso(), by: actor(), size: preview === "photo" ? "4.2 MB" : "640 KB", src, preview };
  state = { ...state, docs: [doc, ...state.docs] };
  log({ who: actor(), kind: "job", text: "Attached " + name + " to " + j.ref, farmerId: j.farmerId, jobId });
  emit();
}

/* Deadline Guardian's four moves. */
export function guardianContactFarmer(jobId: string) {
  const j = jobOf(jobId)!; const f = farmerOf(j.farmerId)!;
  const missing = j.checklist.filter((c) => !c.have).map((c) => c.label.toLowerCase()).join(" and ");
  const r = logRequest({ farmerId: f.id, channel: "Phone", summary: "Chase " + missing + " for " + j.ref, detail: "Deadline Guardian: " + j.title + " closes " + fmtDay(j.deadline) + ". Still missing " + missing + ".", urgency: "Urgent", assignee: j.owner, callbackDue: at(0, "17:00"), jobId, by: "agent" });
  patchReq(r.id, () => ({}), "Created by Deadline Guardian, accepted by " + staffName(actor()), "agent");
  emit();
  return r;
}
export function guardianFollowUp(jobId: string, days = 2) {
  const j = jobOf(jobId)!; const f = farmerOf(j.farmerId)!;
  const v: Visit = { id: nextId("v-"), farmerId: f.id, jobId, staff: j.owner, date: dayIso(nextWeekday(days)), start: "09:30", mins: 30, purpose: "Follow-up call: missing documents for " + j.ref, status: "planned", km: 0 };
  state = { ...state, visits: [...state.visits, v] };
  patchJob(jobId, () => ({ followUp: v.date }));
  log({ who: "agent", agent: "Deadline Guardian", kind: "job", text: "Scheduled a follow-up for " + j.ref + " on " + fmtDay(v.date) + " (accepted by " + firstName(actor()) + ")", farmerId: f.id, jobId });
  emit();
}
export function guardianEscalate(jobId: string) {
  const j = jobOf(jobId)!;
  patchJob(jobId, () => ({ escalated: true }));
  log({ who: "agent", agent: "Deadline Guardian", kind: "job", text: "Escalated " + j.ref + " to David: still missing items " + daysUntil(j.deadline) + " days before the deadline", farmerId: j.farmerId, jobId });
  emit();
}

/* ── time, visits and expenses ─────────────────────────────────────────── */

export function startTimer(staff: StaffId, farmerId: string | null, jobId: string | null, kind: TimeKind = "Office") {
  set({ timer: { staff, farmerId, jobId, kind, started: Date.now() } });
}
export function stopTimer(billable?: boolean, note?: string): TimeEntry | null {
  const t = state.timer; if (!t) return null;
  // A demo timer: count real seconds as minutes so a short run still makes a visible entry.
  const mins = Math.max(15, Math.round((Date.now() - t.started) / 1000 / 60) * 60 || Math.round((Date.now() - t.started) / 1000));
  const j = jobOf(t.jobId);
  const e = addTime({ staff: t.staff, farmerId: t.farmerId, jobId: t.jobId, minutes: Math.min(mins, 240), kind: t.kind, billable: billable ?? !(j?.covered ?? true), note: note || "Timed work", source: "Timer" });
  set({ timer: null });
  return e;
}

export function addTime(input: Omit<TimeEntry, "id" | "date"> & { date?: string }): TimeEntry {
  const e: TimeEntry = { id: nextId("t-"), date: input.date ?? dayIso(0), ...input };
  state = { ...state, time: [e, ...state.time] };
  const f = farmerOf(e.farmerId);
  log({ who: e.staff, kind: "time", text: "Logged " + fmtMins(e.minutes) + " " + e.kind.toLowerCase() + (f ? " for " + f.name : "") + (e.billable ? ", billable" : ""), farmerId: e.farmerId ?? undefined, jobId: e.jobId ?? undefined });
  emit();
  return e;
}

export function logPhone(staff: StaffId, farmerId: string, minutes: number, note: string, billable: boolean) {
  addTime({ staff, farmerId, jobId: null, minutes, kind: "Phone", billable, note, source: "Phone log" });
  state = { ...state, comms: [{ id: nextId("c-"), farmerId, at: nowIso(), channel: "Phone", dir: "out", by: staff, summary: note }, ...state.comms] };
  emit();
}

export function planVisit(input: Omit<Visit, "id" | "status" | "km"> & { km?: number }) {
  const f = farmerOf(input.farmerId)!;
  const v: Visit = { id: nextId("v-"), status: "planned", km: input.km ?? f.km * 2, ...input };
  state = { ...state, visits: [...state.visits, v] };
  log({ who: actor(), kind: "visit", text: "Planned a visit to " + f.name + " for " + staffName(input.staff) + " on " + fmtDay(input.date), farmerId: f.id, jobId: input.jobId ?? undefined });
  emit();
  return v;
}

export function moveVisit(id: string, staff: StaffId, date: string) {
  state = { ...state, visits: state.visits.map((v) => v.id === id ? { ...v, staff, date } : v) };
  emit();
}

export function completeVisit(id: string, o: { minutes: number; km: number; notes: string; billable?: boolean; photo?: boolean }) {
  const v = state.visits.find((x) => x.id === id); if (!v) return;
  const f = farmerOf(v.farmerId)!; const j = jobOf(v.jobId);
  state = { ...state, visits: state.visits.map((x) => x.id === id ? { ...x, status: "done", notes: o.notes, mins: o.minutes, km: o.km } : x) };
  addTime({ staff: v.staff, farmerId: v.farmerId, jobId: v.jobId, minutes: o.minutes, kind: "Site visit", billable: o.billable ?? !(j?.covered ?? true), note: v.purpose + (o.notes ? ": " + o.notes : ""), source: "Visit" });
  if (o.km > 0) addExpense({ staff: v.staff, farmerId: v.farmerId, jobId: v.jobId, kind: "Mileage", km: o.km, amount: round2(o.km * RATES.mileage), note: "Visit to " + f.name, source: "Pulse" });
  if (o.photo && v.jobId) attachDoc(v.jobId, f.name.split(" ").pop() + " site photo " + dayIso(0) + ".jpg", "photo", "Field app");
  // A visit step on the job is done once its visit is.
  if (j) {
    const step = j.steps.find((s) => s.kind === "visit" && !s.done && (s.label === v.purpose || true));
    if (step && j.steps.find((s) => s.label === v.purpose && !s.done)) toggleStep(j.id, j.steps.find((s) => s.label === v.purpose)!.id, false);
  }
  log({ who: v.staff, kind: "visit", text: "Completed the visit to " + f.name + " (" + fmtMins(o.minutes) + ", " + o.km + " km)", farmerId: f.id, jobId: v.jobId ?? undefined });
  emit();
}

export function addExpense(input: Omit<Expense, "id" | "date" | "status"> & { date?: string }): Expense {
  const e: Expense = { id: nextId("e-"), date: input.date ?? dayIso(0), status: "pending", ...input };
  state = { ...state, expenses: [e, ...state.expenses] };
  log({ who: e.staff, kind: "expense", text: "Submitted " + e.kind.toLowerCase() + " " + eur(e.amount) + (e.km ? " (" + e.km + " km)" : "") + " for approval", farmerId: e.farmerId ?? undefined, jobId: e.jobId ?? undefined });
  emit();
  return e;
}

export function decideExpense(id: string, ok: boolean, by: StaffId = actor()) {
  const e = state.expenses.find((x) => x.id === id); if (!e) return;
  state = { ...state, expenses: state.expenses.map((x) => x.id === id ? { ...x, status: ok ? "approved" : "rejected", decidedBy: by } : x) };
  log({ who: by, kind: "expense", text: (ok ? "Approved " : "Rejected ") + staffName(e.staff) + "'s " + e.kind.toLowerCase() + " claim, " + eur(e.amount), farmerId: e.farmerId ?? undefined, jobId: e.jobId ?? undefined });
  emit();
}

export const EXCEL_ROWS: Omit<Expense, "id" | "status">[] = [
  { staff: "ciaran", farmerId: "f-kelly", jobId: "j-plan-kelly", date: dayIso(-2), kind: "Mileage", km: 44, amount: 22, note: "Kilchreest planning visit", source: "Excel import" },
  { staff: "ciaran", farmerId: "f-quinlan", jobId: null, date: dayIso(-3), kind: "Mileage", km: 16, amount: 8, note: "Peterswell herd call", source: "Excel import" },
  { staff: "orla", farmerId: "f-connolly", jobId: null, date: dayIso(-2), kind: "Mileage", km: 28, amount: 14, note: "Dungory scorecard", source: "Excel import" },
  { staff: "eoin", farmerId: "f-greally", jobId: "j-tams-greally", date: dayIso(-1), kind: "Mileage", km: 24, amount: 12, note: "Labane parlour scoping", source: "Excel import" },
];
export function importExcel() {
  const rows = EXCEL_ROWS.filter((r) => !state.expenses.some((e) => e.note === r.note && e.date === r.date));
  rows.forEach((r) => { state = { ...state, expenses: [{ ...r, id: nextId("e-"), status: "pending" }, ...state.expenses] }; });
  log({ who: "system", kind: "expense", text: rows.length ? "Imported " + rows.length + " mileage rows from Mileage December.xlsx" : "Mileage December.xlsx: nothing new to import" });
  emit();
  return rows.length;
}

/* ── billing ───────────────────────────────────────────────────────────── */

export interface Billable { key: string; farmerId: string; jobId?: string; milestoneId?: string; timeIds?: string[]; label: string; amount: number; kind: "milestone" | "time" }

/** Completed work not yet on an invoice: ready milestones, and billable time outside any milestone. */
export function readyToBill(s: AgriState = state): Billable[] {
  const out: Billable[] = [];
  s.jobs.forEach((j) => j.milestones.forEach((m) => {
    if (m.status === "ready" && !m.invoiceId && !(j.campaign === "ACRES 2026")) out.push({ key: m.id, farmerId: j.farmerId, jobId: j.id, milestoneId: m.id, label: m.label + " · " + j.title, amount: m.amount, kind: "milestone" });
  }));
  // Extra billable time on clients whose work is covered by the contract, with no milestone to carry it.
  const byFarmer = new Map<string, TimeEntry[]>();
  s.time.forEach((t) => {
    if (!t.billable || !t.farmerId || t.invoiceId) return;
    const j = s.jobs.find((x) => x.id === t.jobId);
    if (j && j.milestones.length) return;
    byFarmer.set(t.farmerId, [...(byFarmer.get(t.farmerId) ?? []), t]);
  });
  byFarmer.forEach((list, fid) => {
    const mins = list.reduce((a, t) => a + t.minutes, 0);
    if (mins < 30) return;
    out.push({ key: "time-" + fid, farmerId: fid, timeIds: list.map((t) => t.id), label: "Additional advisory time, " + fmtMins(mins) + " outside the annual contract", amount: Math.round(mins / 60 * 80), kind: "time" });
  });
  return out;
}

export function draftInvoice(farmerId: string, items: Billable[], batch?: string): Invoice | null {
  // Never bill the same milestone twice.
  const clean = items.filter((b) => !b.milestoneId || !state.jobs.some((j) => j.milestones.some((m) => m.id === b.milestoneId && m.invoiceId)));
  if (!clean.length) return null;
  const lines: InvoiceLine[] = clean.map((b) => ({ label: b.label.split(" · ")[0], amount: b.amount, jobId: b.jobId, milestoneId: b.milestoneId }));
  const net = lines.reduce((t, l) => t + l.amount, 0);
  const vat = round2(net * RATES.vat);
  const inv: Invoice = { id: nextId("inv-"), sage: null, farmerId, lines, net, vat, total: round2(net + vat), status: "draft", created: nowIso(), payments: [], followUps: [], batch };
  const ms = new Set(clean.map((b) => b.milestoneId).filter(Boolean));
  const ts = new Set(clean.flatMap((b) => b.timeIds ?? []));
  state = {
    ...state, invoices: [inv, ...state.invoices],
    jobs: state.jobs.map((j) => j.milestones.some((m) => ms.has(m.id)) ? { ...j, milestones: j.milestones.map((m) => ms.has(m.id) ? { ...m, invoiceId: inv.id } : m) } : j),
    time: state.time.map((t) => ts.has(t.id) ? { ...t, invoiceId: inv.id } : t),
  };
  log({ who: actor(), agent: undefined, kind: "billing", text: "Drafted an invoice for " + farmerOf(farmerId)!.name + ", " + eur(net) + " net" + (batch ? " (" + batch + " batch)" : ""), farmerId, invId: inv.id });
  emit();
  return inv;
}

export function discardDraft(id: string) {
  const inv = invoiceOf(id); if (!inv || inv.status !== "draft") return;
  state = {
    ...state, invoices: state.invoices.filter((i) => i.id !== id),
    jobs: state.jobs.map((j) => ({ ...j, milestones: j.milestones.map((m) => m.invoiceId === id ? { ...m, invoiceId: undefined } : m) })),
    time: state.time.map((t) => t.invoiceId === id ? { ...t, invoiceId: undefined } : t),
  };
  log({ who: actor(), kind: "billing", text: "Discarded a draft invoice for " + farmerOf(inv.farmerId)!.name, farmerId: inv.farmerId });
  emit();
}

let sageNo = 10432;
export function approveInvoice(id: string, by: StaffId = actor()) {
  const inv = invoiceOf(id); if (!inv || inv.status !== "draft") return;
  const sage = "SI-" + ++sageNo;
  state = {
    ...state,
    invoices: state.invoices.map((i) => i.id === id ? { ...i, status: "issued", sage, issued: nowIso(), due: at(30), payLink: "pay.example/sage/" + sage } : i),
    jobs: state.jobs.map((j) => ({ ...j, milestones: j.milestones.map((m) => m.invoiceId === id ? { ...m, status: "invoiced" } : m) })),
  };
  log({ who: by, kind: "billing", text: "Approved " + sage + " for " + farmerOf(inv.farmerId)!.name + ", " + eur(inv.total) + ". Created in Sage (simulated).", farmerId: inv.farmerId, invId: id });
  emit();
  return sage;
}

export const balanceOf = (i: Invoice) => round2(i.total - i.payments.reduce((t, p) => t + p.amount, 0));

export function recordPayment(id: string, amount: number, method: "Stripe" | "Bank transfer" | "Cheque") {
  const inv = invoiceOf(id); if (!inv || inv.status === "draft") return;
  const pay = { id: nextId("p-"), at: nowIso(), amount: round2(Math.min(amount, balanceOf(inv))), method, ref: method === "Stripe" ? "pi_demo_" + state.seq : "BT-" + state.seq };
  const paid = round2(balanceOf(inv) - pay.amount) <= 0;
  state = {
    ...state,
    invoices: state.invoices.map((i) => i.id === id ? { ...i, payments: [...i.payments, pay], status: paid ? "paid" : "issued", nextChase: paid ? undefined : i.nextChase } : i),
    jobs: paid ? state.jobs.map((j) => ({ ...j, milestones: j.milestones.map((m) => m.invoiceId === id ? { ...m, status: "paid" } : m) })) : state.jobs,
  };
  log({ who: "system", kind: "billing", text: eur(pay.amount) + " received by " + method + " against " + inv.sage + (method === "Stripe" ? ", reconciled to the Sage invoice (simulated)" : "") + (paid ? ". Paid in full." : ""), farmerId: inv.farmerId, invId: id });
  emit();
}

export function addFollowUp(id: string, f: Omit<FollowUp, "at" | "by">) {
  const inv = invoiceOf(id); if (!inv) return;
  const fu: FollowUp = { at: nowIso(), by: actor(), ...f };
  state = { ...state, invoices: state.invoices.map((i) => i.id === id ? { ...i, followUps: [...i.followUps, fu] } : i) };
  if (f.kind === "Call") state = { ...state, comms: [{ id: nextId("c-"), farmerId: inv.farmerId, at: nowIso(), channel: "Phone", dir: "out", by: actor(), summary: "Collection call on " + inv.sage + ": " + f.note }, ...state.comms] };
  log({ who: actor(), kind: "billing", text: "Logged a " + f.kind.toLowerCase() + " on " + inv.sage + (f.promise ? ", promise to pay " + fmtDay(f.promise) : ""), farmerId: inv.farmerId, invId: id });
  emit();
}

export function scheduleChase(id: string, date: string) {
  const inv = invoiceOf(id); if (!inv) return;
  state = { ...state, invoices: state.invoices.map((i) => i.id === id ? { ...i, nextChase: date } : i) };
  log({ who: actor(), kind: "billing", text: "Scheduled a follow-up on " + inv.sage + " for " + fmtDay(date), farmerId: inv.farmerId, invId: id });
  emit();
}

/* Annual billing batch (Story 4). */
export interface BatchRow { job: Job; farmer: Farmer; amount: number; ok: boolean; reason: string }
export function batchRows(campaign = "ACRES 2026", s: AgriState = state): BatchRow[] {
  return s.jobs.filter((j) => j.campaign === campaign).map((j) => {
    const farmer = s.farmers.find((f) => f.id === j.farmerId)!;
    const m = j.milestones[0];
    let reason = "", ok = true;
    if (m?.invoiceId || m?.status === "invoiced" || m?.status === "paid") {
      ok = false;
      const inv = s.invoices.find((i) => i.id === m.invoiceId);
      reason = "Already invoiced" + (inv?.sage ? " on " + inv.sage : inv ? " (draft)" : "");
    } else if (!j.review?.approvedBy) { ok = false; reason = "No reviewer approval recorded"; }
    else if (j.status !== "complete") { ok = false; reason = "Not complete"; }
    return { job: j, farmer, amount: m?.amount ?? farmer.contract.fee, ok, reason };
  });
}
export function createBatch(jobIds: string[], campaign = "ACRES 2026") {
  const rows = batchRows(campaign).filter((r) => r.ok && jobIds.includes(r.job.id));
  const made: Invoice[] = [];
  rows.forEach((r) => {
    const m = r.job.milestones[0];
    const inv = draftInvoice(r.farmer.id, [{ key: m.id, farmerId: r.farmer.id, jobId: r.job.id, milestoneId: m.id, label: m.label, amount: m.amount, kind: "milestone" }], campaign);
    if (inv) made.push(inv);
  });
  log({ who: actor(), agent: "Billing Assistant", kind: "billing", text: "Prepared the " + campaign + " batch: " + made.length + " drafts, " + eur(made.reduce((t, i) => t + i.net, 0)) + " net. Exceptions left for review." });
  emit();
  return made;
}
export function approveBatch(ids: string[]) {
  ids.forEach((id) => approveInvoice(id));
}

/** David accepts the Practice Analyst's Connemara travel proposal. */
export function noteFeeDecision() {
  state = { ...state, farmers: state.farmers.map((f) => f.region === "Clifden" && f.contract.kind === "none" ? { ...f, note: "Travel charge of €95 per visit beyond 100 km applies to new one-off quotes (approved by David)." } : f) };
  log({ who: "david", kind: "farmer", text: "Approved the Connemara travel charge for new one-off quotes, proposed by Practice Analyst", farmerId: "f-burke" });
  emit();
}

/* ── economics ─────────────────────────────────────────────────────────── */

export interface Economics { revenue: number; labour: number; labourHours: number; mileage: number; km: number; other: number; contribution: number; margin: number }

const econ = (revenue: number, time: TimeEntry[], exp: Expense[], s: AgriState): Economics => {
  const labour = time.reduce((t, e) => t + e.minutes / 60 * (s.staff.find((x) => x.id === e.staff)?.costRate ?? 50), 0);
  const mil = exp.filter((e) => e.kind === "Mileage" && e.status !== "rejected");
  const mileage = mil.reduce((t, e) => t + e.amount, 0);
  const km = mil.reduce((t, e) => t + (e.km ?? 0), 0);
  const other = exp.filter((e) => e.kind !== "Mileage" && e.status !== "rejected").reduce((t, e) => t + e.amount, 0);
  const contribution = revenue - labour - mileage - other;
  return { revenue, labour: round2(labour), labourHours: round2(time.reduce((t, e) => t + e.minutes, 0) / 60), mileage: round2(mileage), km, other: round2(other), contribution: round2(contribution), margin: revenue ? contribution / revenue : 0 };
};

export function jobEconomics(jobId: string, s: AgriState = state): Economics {
  const j = s.jobs.find((x) => x.id === jobId)!;
  const revenue = j.milestones.reduce((t, m) => t + m.amount, 0);
  return econ(revenue, s.time.filter((t) => t.jobId === jobId), s.expenses.filter((e) => e.jobId === jobId), s);
}

/** Estimated twelve-month contribution: contract fee plus chargeable work, less attributable labour, mileage and direct expenses. */
export function farmerEconomics(farmerId: string, s: AgriState = state): Economics {
  const f = s.farmers.find((x) => x.id === farmerId)!;
  const since = dayIso(-365);
  const extra = s.jobs.filter((j) => j.farmerId === farmerId && !j.campaign).flatMap((j) => j.milestones).filter((m) => m.status !== "pending").reduce((t, m) => t + m.amount, 0);
  const timeExtra = s.invoices.filter((i) => i.farmerId === farmerId && i.status !== "draft").flatMap((i) => i.lines).filter((l) => !l.milestoneId && !/Annual/.test(l.label)).reduce((t, l) => t + l.amount, 0);
  const revenue = f.contract.fee + extra + timeExtra;
  return econ(revenue, s.time.filter((t) => t.farmerId === farmerId && t.date >= since), s.expenses.filter((e) => e.farmerId === farmerId && e.date >= since), s);
}

export interface Load { staff: Staff; forecast: number; available: number; visits: number; travelHours: number; utilisation: number; clients: number; openJobs: number; headroomClients: number; verdict: "room" | "full" | "over" }
/** Next four weeks: remaining hours on open jobs plus planned visits and their travel, against productive hours. */
export function advisorLoad(id: StaffId, s: AgriState = state): Load {
  const staff = s.staff.find((x) => x.id === id)!;
  const open = s.jobs.filter((j) => j.owner === id && j.status !== "complete");
  const jobHours = open.reduce((t, j) => t + j.steps.filter((x) => !x.done && x.kind !== "visit").reduce((a, x) => a + x.hours, 0), 0);
  const horizon = dayIso(28);
  const vs = s.visits.filter((v) => v.staff === id && v.status === "planned" && v.date <= horizon);
  const visitHours = vs.reduce((t, v) => t + v.mins / 60, 0);
  const travelHours = vs.reduce((t, v) => t + v.km / 65, 0);
  const routine = 6 * 4; // calls, email and admin a month
  const forecast = round2(jobHours + visitHours + travelHours + routine);
  const available = staff.productive * 4;
  const clients = s.farmers.filter((f) => f.advisor === id).length;
  const utilisation = forecast / available;
  // An annual client takes about nine hours a year, three quarters of an hour a month.
  const headroomClients = Math.max(0, Math.floor((available * 0.9 - forecast) / 0.75 / 4));
  return { staff, forecast, available, visits: vs.length, travelHours: round2(travelHours), utilisation, clients, openJobs: open.length, headroomClients, verdict: utilisation > 1 ? "over" : utilisation > 0.85 ? "full" : "room" };
}

/* ── derived queues ────────────────────────────────────────────────────── */

export const isOverdue = (r: Req) => r.status !== "resolved" && !!r.callbackDue && new Date(r.callbackDue).getTime() < Date.now();
export const openRequests = (s: AgriState = state) => s.requests.filter((r) => r.status !== "resolved");
export const daysUntil = (d: string | null | undefined) => d ? Math.round((new Date(d + (d.length === 10 ? "T12:00:00" : "")).getTime() - Date.now()) / 86400000) : 999;

export function deadlineRisks(s: AgriState = state, within = 14) {
  return s.jobs.filter((j) => j.deadline && j.status !== "complete" && j.status !== "submitted" && daysUntil(j.deadline) <= within)
    .map((j) => ({ job: j, days: daysUntil(j.deadline), missing: j.checklist.filter((c) => !c.have).map((c) => c.label), unconfirmed: j.status === "review" }))
    .sort((a, b) => a.days - b.days);
}

export function debtors(s: AgriState = state) {
  return s.invoices.filter((i) => i.status === "issued" && balanceOf(i) > 0).map((i) => {
    const age = Math.max(0, Math.round((Date.now() - new Date(i.issued!).getTime()) / 86400000));
    return { inv: i, age, balance: balanceOf(i), bucket: age > 90 ? "90+" : age > 60 ? "61-90" : age > 30 ? "31-60" : "0-30" };
  }).sort((a, b) => b.age - a.age);
}

/* ── formatting ────────────────────────────────────────────────────────── */

export const eur = (n: number, dp = 0) => "€" + n.toLocaleString("en-IE", { minimumFractionDigits: dp, maximumFractionDigits: dp });
export const eur2 = (n: number) => eur(n, n % 1 ? 2 : 0);
export const fmtMins = (m: number) => m < 60 ? m + " min" : (m % 60 ? (m / 60).toFixed(1).replace(/\.0$/, "") + " h" : m / 60 + " h");
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function fmtDay(d: string | null | undefined) {
  if (!d) return "No date";
  const x = new Date(d.length === 10 ? d + "T12:00:00" : d);
  const n = Math.round((new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime() - new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()).getTime()) / 86400000);
  if (n === 0) return "today";
  if (n === 1) return "tomorrow";
  if (n === -1) return "yesterday";
  if (n > 1 && n < 7) return DOW[x.getDay()];
  return x.getDate() + " " + MON[x.getMonth()];
}
export function fmtWhen(iso: string | null | undefined) {
  if (!iso) return "No time";
  const x = new Date(iso);
  return fmtDay(iso) + " " + String(x.getHours()).padStart(2, "0") + ":" + String(x.getMinutes()).padStart(2, "0");
}
export function fmtAgo(iso: string) {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return m + " min ago";
  if (m < 60 * 24) return Math.round(m / 60) + " h ago";
  const d = Math.round(m / 1440);
  return d === 1 ? "yesterday" : d < 30 ? d + " days ago" : fmtDay(iso);
}
export const fmtDate = (d: string) => { const x = new Date(d.length === 10 ? d + "T12:00:00" : d); return x.getDate() + " " + MON[x.getMonth()] + " " + x.getFullYear(); };
