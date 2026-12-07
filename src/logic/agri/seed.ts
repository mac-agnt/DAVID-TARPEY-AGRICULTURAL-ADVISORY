/* Seed records for the demo. Every name, farm, figure and deadline here is fictional.
   Dates are relative to today so the demo always reads as this week. */
import {
  TEMPLATES, RATES,
  type Act, type Comm, type Doc, type Expense, type Farmer, type Invoice, type Job, type Milestone,
  type Req, type Staff, type StaffId, type Step, type TemplateId, type TimeEntry, type Visit,
} from "./model";

const DAY = 86400000;
const base = new Date();
base.setHours(9, 0, 0, 0);
/** A date n days from today, YYYY-MM-DD. */
export const dayIso = (n: number) => {
  const d = new Date(base.getTime() + n * DAY);
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
};
/** A moment n days from today at HH:MM, ISO. */
export const at = (n: number, hm = "09:00") => {
  const [h, m] = hm.split(":").map(Number);
  const d = new Date(base.getTime() + n * DAY);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
};
/** Monday of this week, as an offset in days from today. */
export const mondayOffset = (() => {
  const dow = (base.getDay() + 6) % 7;
  return -dow;
})();
/** A weekday of this week (0 = Monday) as an offset from today; week adds whole weeks. */
const wd = (i: number, week = 0) => mondayOffset + i + week * 7;

export const STAFF: Staff[] = [
  { id: "david", name: "David Tarpey", first: "David", role: "Principal", kind: "management", costRate: 65, productive: 12, base: "Gort office", tint: "#315B43", phone: "091 63x xxx" },
  { id: "aine", name: "Áine Coen", first: "Áine", role: "Office manager", kind: "office", costRate: 32, productive: 6, base: "Gort office", tint: "#8a6b9e", phone: "091 63x xx1" },
  { id: "brid", name: "Bríd Moran", first: "Bríd", role: "Finance administrator", kind: "finance", costRate: 30, productive: 4, base: "Gort office", tint: "#b07a3c", phone: "091 63x xx2" },
  { id: "ciaran", name: "Ciarán Hynes", first: "Ciarán", role: "Senior agricultural advisor", kind: "advisor", costRate: 50, productive: 30, base: "Gort and Loughrea", tint: "#3f7cac", phone: "087 xxx 1102" },
  { id: "orla", name: "Orla Mannion", first: "Orla", role: "Agricultural advisor", kind: "advisor", costRate: 50, productive: 28, base: "Kinvara and Ennis", tint: "#c0563f", phone: "087 xxx 2207" },
  { id: "eoin", name: "Eoin Kilkelly", first: "Eoin", role: "Agricultural advisor", kind: "advisor", costRate: 50, productive: 30, base: "Connemara", tint: "#5b8f4e", phone: "086 xxx 3310" },
];
export const EXTERNAL = { name: "Tom Quinn", org: "Quinn Drafting", role: "External draftsperson" };

const C = (fee: number, includes: TemplateId[] = ["biss", "eco", "acres"]) => ({ kind: "annual" as const, fee, includes, renews: "1 Feb" });
const NONE = { kind: "none" as const, fee: 0, includes: [] as TemplateId[], renews: "" };

export const FARMERS: Farmer[] = [
  { id: "f-fahy", name: "John Fahy", farm: "Ballymore Farm", townland: "Ballymore, Craughwell", region: "Loughrea", enterprise: "Suckler beef, 48 cows", ha: 62, herd: "H 14xx 207", advisor: "ciaran", contract: C(520, ["biss", "eco"]), status: "active", since: 2014, phone: "087 xxx 4410", email: "john.fahy@example.ie", km: 24, lat: 53.2302, lng: -8.7368, photo: "farm-ballymore" },
  { id: "f-oconnell", name: "Mary O'Connell", farm: "Kilmore Farm", townland: "Kilmore, Ardrahan", region: "Gort", enterprise: "Dairy, 64 cows", ha: 58, herd: "H 14xx 552", advisor: "orla", contract: C(680), status: "active", since: 2011, phone: "087 xxx 9921", email: "mary.oconnell@example.ie", km: 9, lat: 53.1571, lng: -8.8031, photo: "farm-kilmore" },
  { id: "f-burke", name: "Patrick Burke", farm: "Connemara Farm", townland: "Ballinaboy, Clifden", region: "Clifden", enterprise: "Hill sheep, 210 ewes", ha: 140, herd: "H 15xx 803", advisor: "eoin", contract: NONE, status: "watch", since: 2024, phone: "086 xxx 1873", email: "p.burke@example.ie", km: 128, lat: 53.4668, lng: -10.0322, photo: "farm-connemara", note: "Remote holding. Two return trips per job at current pricing." },
  { id: "f-joyce", name: "Tom Joyce", farm: "Castletaylor Farm", townland: "Castletaylor, Ardrahan", region: "Gort", enterprise: "Suckler and sheep", ha: 44, herd: "H 14xx 318", advisor: "orla", contract: C(450), status: "active", since: 2016, phone: "087 xxx 5502", email: "tom.joyce@example.ie", km: 11, lat: 53.1702, lng: -8.7781 },
  { id: "f-quinlan", name: "Noel Quinlan", farm: "Peterswell Farm", townland: "Peterswell, Gort", region: "Gort", enterprise: "Suckler, 30 cows", ha: 38, herd: "H 14xx 129", advisor: "ciaran", contract: C(450), status: "active", since: 2012, phone: "087 xxx 3314", email: "noel.quinlan@example.ie", km: 8, lat: 53.0901, lng: -8.7051 },
  { id: "f-kearney", name: "Margaret Kearney", farm: "Kilbeacanty Hill", townland: "Kilbeacanty, Gort", region: "Gort", enterprise: "Sheep, 160 ewes", ha: 41, herd: "H 14xx 671", advisor: "orla", contract: C(420), status: "active", since: 2015, phone: "086 xxx 2209", email: "m.kearney@example.ie", km: 6, lat: 53.0731, lng: -8.7471 },
  { id: "f-hession", name: "Declan Hession", farm: "Tubber Road Farm", townland: "Tubber, Gort", region: "Gort", enterprise: "Beef finishing", ha: 70, herd: "H 14xx 905", advisor: "ciaran", contract: C(520), status: "active", since: 2010, phone: "087 xxx 7740", email: "d.hession@example.ie", km: 10, lat: 53.0167, lng: -8.8869 },
  { id: "f-mcinerney", name: "Siobhán McInerney", farm: "Crusheen Dairy", townland: "Crusheen, Co. Clare", region: "Ennis", enterprise: "Dairy, 90 cows", ha: 75, herd: "H 16xx 442", advisor: "orla", contract: C(680), status: "active", since: 2013, phone: "087 xxx 6611", email: "s.mcinerney@example.ie", km: 20, lat: 52.9389, lng: -8.8956 },
  { id: "f-griffin", name: "Pat Griffin", farm: "Barefield Farm", townland: "Barefield, Ennis", region: "Ennis", enterprise: "Suckler, 36 cows", ha: 46, herd: "H 16xx 118", advisor: "ciaran", contract: C(450), status: "active", since: 2017, phone: "087 xxx 1145", email: "pat.griffin@example.ie", km: 30, lat: 52.8783, lng: -8.9478 },
  { id: "f-keane", name: "Gerard Keane", farm: "Quin Abbey Farm", townland: "Quin, Co. Clare", region: "Ennis", enterprise: "Tillage and beef", ha: 88, herd: "H 16xx 760", advisor: "orla", contract: C(560, ["biss", "eco", "acres"]), status: "active", since: 2009, phone: "086 xxx 8812", email: "g.keane@example.ie", km: 38, lat: 52.8203, lng: -8.8639 },
  { id: "f-hehir", name: "Bernie Hehir", farm: "Ruan Farm", townland: "Ruan, Co. Clare", region: "Ennis", enterprise: "Sheep, 120 ewes", ha: 33, herd: "H 16xx 285", advisor: "ciaran", contract: C(420), status: "active", since: 2018, phone: "087 xxx 3398", email: "b.hehir@example.ie", km: 26, lat: 52.9327, lng: -8.9879 },
  { id: "f-connolly", name: "Martin Connolly", farm: "Dungory Farm", townland: "Dungory, Kinvara", region: "Kinvara", enterprise: "Suckler, 28 cows", ha: 35, herd: "H 14xx 845", advisor: "orla", contract: C(450), status: "active", since: 2014, phone: "087 xxx 5571", email: "m.connolly@example.ie", km: 14, lat: 53.1442, lng: -8.9201 },
  { id: "f-murphy", name: "Kathleen Murphy", farm: "Ballinderreen Dairy", townland: "Ballinderreen, Kilcolgan", region: "Kinvara", enterprise: "Dairy, 72 cows", ha: 66, herd: "H 14xx 391", advisor: "ciaran", contract: C(680, ["biss", "eco", "acres", "accounts"]), status: "active", since: 2008, phone: "086 xxx 4408", email: "k.murphy@example.ie", km: 18, lat: 53.1787, lng: -8.9028 },
  { id: "f-flaherty", name: "Seán Flaherty", farm: "Doorus Farm", townland: "Doorus, Kinvara", region: "Kinvara", enterprise: "Sheep, 140 ewes", ha: 29, herd: "H 14xx 233", advisor: "orla", contract: C(420), status: "active", since: 2019, phone: "087 xxx 2290", email: "sean.flaherty@example.ie", km: 17, lat: 53.1702, lng: -9.0103 },
  { id: "f-donohue", name: "Michael Donohue", farm: "Kilcolgan Farm", townland: "Kilcolgan", region: "Kinvara", enterprise: "Beef", ha: 52, herd: "H 14xx 657", advisor: "ciaran", contract: C(450), status: "active", since: 2015, phone: "087 xxx 7019", email: "m.donohue@example.ie", km: 20, lat: 53.2121, lng: -8.8722 },
  { id: "f-kelly", name: "Paddy Kelly", farm: "Kilchreest Farm", townland: "Kilchreest, Loughrea", region: "Loughrea", enterprise: "Suckler, 40 cows", ha: 55, herd: "H 14xx 470", advisor: "ciaran", contract: C(450, ["biss", "eco"]), status: "watch", since: 2016, phone: "087 xxx 6603", email: "paddy.kelly@example.ie", km: 22, lat: 53.1599, lng: -8.6359 },
  { id: "f-ward", name: "Anne Ward", farm: "Bullaun Dairy", townland: "Bullaun, Loughrea", region: "Loughrea", enterprise: "Dairy, 80 cows", ha: 71, herd: "H 14xx 588", advisor: "orla", contract: C(680, ["biss", "eco"]), status: "active", since: 2012, phone: "086 xxx 9954", email: "anne.ward@example.ie", km: 33, lat: 53.2499, lng: -8.5304 },
  { id: "f-dolan", name: "Liam Dolan", farm: "Kiltullagh Tillage", townland: "Kiltullagh, Athenry", region: "Loughrea", enterprise: "Tillage", ha: 96, herd: "H 14xx 712", advisor: "ciaran", contract: C(560, ["biss", "eco"]), status: "watch", since: 2020, phone: "087 xxx 8845", email: "liam.dolan@example.ie", km: 38, lat: 53.2802, lng: -8.6503 },
  { id: "f-cunningham", name: "Brendan Cunningham", farm: "Craughwell Stud Farm", townland: "Craughwell", region: "Loughrea", enterprise: "Cattle and horses", ha: 48, herd: "H 14xx 165", advisor: "orla", contract: C(450, ["biss", "eco"]), status: "active", since: 2018, phone: "087 xxx 1218", email: "b.cunningham@example.ie", km: 22, lat: 53.2268, lng: -8.7336 },
  { id: "f-conghaile", name: "Máirtín Ó Conghaile", farm: "Roundstone Hill", townland: "Roundstone", region: "Clifden", enterprise: "Hill sheep, 180 ewes", ha: 120, herd: "H 15xx 336", advisor: "eoin", contract: C(480, ["biss", "eco"]), status: "active", since: 2015, phone: "086 xxx 5530", email: "mairtin.oc@example.ie", km: 118, lat: 53.3961, lng: -9.9188 },
  { id: "f-joyceb", name: "Bridget Joyce", farm: "Letterfrack Farm", townland: "Letterfrack", region: "Clifden", enterprise: "Sheep and suckler", ha: 95, herd: "H 15xx 702", advisor: "eoin", contract: C(480, ["biss", "eco"]), status: "active", since: 2017, phone: "087 xxx 3367", email: "bridget.joyce@example.ie", km: 138, lat: 53.5527, lng: -9.9485 },
  { id: "f-king", name: "Colm King", farm: "Ballyconneely Farm", townland: "Ballyconneely", region: "Clifden", enterprise: "Hill sheep", ha: 85, herd: "H 15xx 419", advisor: "eoin", contract: C(420, ["biss", "eco"]), status: "active", since: 2019, phone: "086 xxx 7781", email: "colm.king@example.ie", km: 132, lat: 53.4317, lng: -10.0697 },
  { id: "f-walsh", name: "Eileen Walsh", farm: "Moyard Farm", townland: "Moyard", region: "Clifden", enterprise: "Suckler, 22 cows", ha: 60, herd: "H 15xx 254", advisor: "eoin", contract: C(420, ["biss", "eco"]), status: "watch", since: 2021, phone: "087 xxx 4452", email: "eileen.walsh@example.ie", km: 135, lat: 53.5375, lng: -9.9989 },
  { id: "f-greally", name: "Tommy Greally", farm: "Labane Dairy", townland: "Labane, Ardrahan", region: "Gort", enterprise: "Dairy, 55 cows", ha: 49, herd: "H 14xx 093", advisor: "eoin", contract: C(620, ["biss", "eco"]), status: "active", since: 2013, phone: "087 xxx 2276", email: "t.greally@example.ie", km: 12, lat: 53.1478, lng: -8.8356 },
];

/* ── jobs ──────────────────────────────────────────────────────────────── */

let jobDayCursor = -60;
function job(id: string, ref: string, farmerId: string, template: TemplateId, o: {
  title?: string; owner: StaffId; reviewer?: StaffId; done: number; deadline?: string | null; status?: Job["status"];
  campaign?: string; missing?: string[]; amounts?: number[]; billed?: Record<number, Milestone["status"]>;
  covered?: boolean; created?: number; review?: Job["review"]; submission?: Job["submission"]; decision?: Job["decision"];
  linkedJobId?: string; requestId?: string; log?: Job["log"]; invoiceIds?: Record<number, string>; doneDaysAgo?: number;
}): Job {
  const t = TEMPLATES[template];
  const created = o.created ?? jobDayCursor;
  jobDayCursor = Math.min(-2, jobDayCursor + 3);
  const steps: Step[] = t.steps.map((s, i) => ({
    id: id + "-s" + i, label: s[0], kind: s[1], hours: s[2], done: i < o.done,
    doneAt: i < o.done ? at(Math.min(-1, created + 2 + i * 3 - (o.doneDaysAgo ?? 0)), "11:00") : undefined,
    doneBy: i < o.done ? (s[1] === "review" ? (o.reviewer ?? "david") : o.owner) : undefined,
  }));
  const milestones: Milestone[] = t.milestones.map((m, i) => {
    const after = steps[m[2]];
    const status: Milestone["status"] = o.billed?.[i] ?? (after && after.done ? "ready" : "pending");
    return { id: id + "-m" + i, label: m[0], amount: o.amounts?.[i] ?? m[1], afterStep: after ? after.id : steps[steps.length - 1].id, status, invoiceId: o.invoiceIds?.[i] };
  });
  const missing = new Set(o.missing ?? []);
  return {
    id, ref, farmerId, template, title: o.title ?? t.label, owner: o.owner, reviewer: o.reviewer ?? "david",
    deadline: o.deadline ?? null, deadlineLabel: t.deadlineLabel, created: at(created),
    status: o.status ?? (o.done >= steps.length ? "complete" : "open"),
    steps, checklist: t.checklist.map((label) => ({ label, have: !missing.has(label) })),
    milestones, critical: t.critical, covered: o.covered ?? false, campaign: o.campaign,
    linkedJobId: o.linkedJobId, requestId: o.requestId, review: o.review, submission: o.submission, decision: o.decision,
    log: o.log ?? [],
  };
}

const feeOf = (fid: string) => FARMERS.find((f) => f.id === fid)!.contract.fee;
const sub = (n: number, by: StaffId, ref: string): Job["submission"] => ({ ref, at: at(n, "15:20"), by, evidence: "AgFood acknowledgement " + ref + ".pdf", confirmedBy: "david" });
const rev = (n: number, by: StaffId, ok = true): Job["review"] => ({ requestedAt: at(n - 1, "10:00"), requestedBy: by, approvedBy: ok ? "david" : undefined, approvedAt: ok ? at(n, "09:40") : undefined });

/* Story 4: twelve completed annual ACRES jobs. Ten can be billed; Bernie Hehir's lacks the reviewer's
   sign-off and Michael Donohue's was already invoiced. */
const ACRES_BATCH: [string, StaffId][] = [
  ["f-joyce", "orla"], ["f-quinlan", "ciaran"], ["f-kearney", "orla"], ["f-hession", "ciaran"], ["f-mcinerney", "orla"], ["f-griffin", "ciaran"],
  ["f-keane", "orla"], ["f-hehir", "ciaran"], ["f-connolly", "orla"], ["f-murphy", "ciaran"], ["f-flaherty", "orla"], ["f-donohue", "ciaran"],
];
const acresJobs: Job[] = ACRES_BATCH.map(([fid, owner], i) => {
  const unsigned = fid === "f-hehir";
  const invoiced = fid === "f-donohue";
  return job("j-acres-" + (i + 1), "J-" + (1840 + i), fid, "acres", {
    owner, done: unsigned ? 3 : 5, created: -95 + i * 2, campaign: "ACRES 2026", status: unsigned ? "submitted" : "complete",
    amounts: [feeOf(fid)], billed: invoiced ? { 0: "invoiced" } : unsigned ? { 0: "pending" } : undefined,
    invoiceIds: invoiced ? { 0: "inv-1031" } : undefined, covered: true,
    review: unsigned ? { requestedAt: at(-30, "10:00"), requestedBy: owner } : rev(-40 + i, owner),
    submission: sub(-38 + i, owner, "ACR-26-" + (40210 + i * 37)),
  });
});
// Bernie Hehir: lodged, but the review step was skipped and never signed.
{
  const h = acresJobs.find((j) => j.farmerId === "f-hehir")!;
  h.steps[4].done = true; h.steps[4].doneAt = at(-28, "16:10"); h.steps[4].doneBy = "ciaran";
  h.milestones[0].label = "Annual advisory fee 2026";
}
acresJobs.forEach((j) => { j.milestones.forEach((m) => { m.label = "Annual advisory fee 2026"; }); });

/* BISS demo campaign: readiness spread across the board. */
const bissDeadline = dayIso(21);
const BISS: [string, StaffId, number, string[], Partial<{ review: boolean; submitted: boolean }>][] = [
  ["f-fahy", "ciaran", 1, ["Parcel changes noted"], {}],
  ["f-oconnell", "orla", 2, ["Lease agreements for rented land"], {}],
  ["f-kelly", "ciaran", 3, [], { review: true }],
  ["f-ward", "orla", 2, ["Lease agreements for rented land", "Bank details unchanged"], {}],
  ["f-dolan", "ciaran", 3, [], { review: true }],
  ["f-cunningham", "orla", 0, ["Parcel changes noted", "Lease agreements for rented land"], {}],
  ["f-conghaile", "eoin", 5, [], { submitted: true }],
  ["f-joyceb", "eoin", 2, [], {}],
  ["f-king", "eoin", 5, [], { submitted: true }],
  ["f-walsh", "eoin", 1, ["Herd number confirmed"], {}],
  ["f-greally", "eoin", 3, [], { review: true }],
  ["f-quinlan", "ciaran", 0, [], {}],
];
const bissJobs: Job[] = BISS.map(([fid, owner, done, missing, f], i) =>
  job("j-biss-" + (i + 1), "J-" + (1910 + i), fid, "biss", {
    owner, done, created: -20 + i, campaign: "BISS 2027 (demo)", deadline: bissDeadline, missing, covered: true,
    status: f.submitted ? "submitted" : f.review ? "review" : "open",
    review: f.review ? { requestedAt: at(-1, "15:00"), requestedBy: owner } : f.submitted ? rev(-3, owner) : undefined,
    submission: f.submitted ? sub(-2, owner, "BISS-27-" + (88100 + i * 13)) : undefined,
    billed: { 0: "pending" },
  }));
bissJobs.forEach((j) => { j.milestones = []; });

export const JOBS: Job[] = [
  // Story 2: Mary O'Connell's TAMS application. The tranche closes in four days and a quote is missing.
  job("j-tams-oconnell", "J-1962", "f-oconnell", "tams", {
    title: "TAMS: low emission slurry spreader", owner: "orla", done: 2, deadline: dayIso(4), created: -24,
    missing: ["Supplier quotation 2"],
    log: [{ at: at(-6, "12:10"), by: "orla", text: "Quote 1 received from the dealer in Gort." }],
  }),
  // Story 3: Patrick Burke's completed ACRES plan, a one-off €600 fee with two long trips.
  job("j-burke-acres", "J-1795", "f-burke", "acres", {
    title: "ACRES plan and scorecard visit", owner: "eoin", done: 5, created: -70, amounts: [600],
    billed: { 0: "paid" }, invoiceIds: { 0: "inv-1009" }, review: rev(-48, "eoin"), submission: sub(-47, "eoin", "ACR-26-39917"),
  }),
  // Planning: Declan Hession's shed is at drawings; Paddy Kelly's is waiting on the council.
  job("j-plan-hession", "J-1931", "f-hession", "planning", {
    title: "Slatted shed extension, planning", owner: "ciaran", done: 4, deadline: dayIso(12), created: -34,
    missing: ["Newspaper notice", "Site notice photo"],
    log: [{ at: at(-3, "14:30"), by: "ciaran", text: "Drawings back from Quinn Drafting. Revision to the gable needed." }],
  }),
  job("j-plan-kelly", "J-1888", "f-kelly", "planning", {
    title: "Cattle shed and dungstead, planning", owner: "ciaran", done: 6, created: -88, decision: "pending",
    billed: { 0: "invoiced", 1: "ready" }, invoiceIds: { 0: "inv-1018" }, review: rev(-35, "ciaran"),
    submission: { ref: "Galway CoCo 26/0418", at: at(-33, "11:00"), by: "ciaran", evidence: "Planning lodgement receipt 26-0418.pdf", confirmedBy: "david" },
  }),
  // Accounts: three at different stages.
  job("j-acc-keane", "J-1950", "f-keane", "accounts", { title: "Farm accounts 2026", owner: "orla", done: 6, created: -40, review: rev(-6, "orla") }),
  job("j-acc-dolan", "J-1903", "f-dolan", "accounts", { title: "Farm accounts 2025/26", owner: "ciaran", done: 6, created: -75, billed: { 0: "invoiced" }, invoiceIds: { 0: "inv-1022" }, review: rev(-44, "ciaran") }),
  job("j-acc-murphy", "J-1971", "f-murphy", "accounts", { title: "Farm accounts 2026", owner: "ciaran", done: 2, created: -9, deadline: dayIso(30), covered: true, billed: { 0: "pending" } }),
  // General advice.
  job("j-gen-ward", "J-1958", "f-ward", "general", { title: "Succession: transfer to son", owner: "orla", done: 3, created: -26, requestId: "r-ward" }),
  job("j-gen-walsh", "J-1844", "f-walsh", "general", { title: "Nitrates records advice", owner: "eoin", done: 3, created: -110, billed: { 0: "invoiced" }, invoiceIds: { 0: "inv-1011" } }),
  job("j-gen-cunningham", "J-1921", "f-cunningham", "general", { title: "Equine premises registration", owner: "orla", done: 3, created: -30, amounts: [320], billed: { 0: "invoiced" }, invoiceIds: { 0: "inv-1027" } }),
  job("j-tams-greally", "J-1969", "f-greally", "tams", { title: "TAMS: milking parlour upgrade", owner: "eoin", done: 1, created: -12, deadline: dayIso(26), missing: ["Supplier quotation 1", "Supplier quotation 2", "Planning permission or exemption"] }),
  ...bissJobs,
  ...acresJobs,
];
// Covered annual applications never carry their own charge; Accounts for Murphy is in her contract.
JOBS.find((j) => j.id === "j-acc-murphy")!.milestones = [];

/* ── requests ──────────────────────────────────────────────────────────── */

const h = (n: number, hm: string, by: StaffId | "agent", text: string) => ({ at: at(n, hm), by, text });
export const REQUESTS: Req[] = [
  { id: "r-mcinerney", ref: "CD-3121", farmerId: "f-mcinerney", channel: "Email", urgency: "Normal", status: "new", assignee: null, callbackDue: null, jobId: null,
    summary: "Can she add two rented parcels for 2027?", detail: "Siobhán has taken 6 ha from a neighbour on an eleven-month letting and wants to know what we need from her before the BISS application.",
    createdAt: at(0, "08:12"), createdBy: "aine", notes: [], history: [h(0, "08:12", "aine", "Logged from email")] },
  { id: "r-keane", ref: "CD-3120", farmerId: "f-keane", channel: "Phone", urgency: "Normal", status: "new", assignee: null, callbackDue: at(1, "12:00"), jobId: null,
    summary: "Nitrates: wants his fertiliser records checked", detail: "Gerard has a herd inspection letter for January and wants someone to look over his fertiliser and slurry records first.",
    createdAt: at(0, "08:47"), createdBy: "aine", notes: [], history: [h(0, "08:47", "aine", "Logged from a phone call")] },
  { id: "r-moloney", ref: "CD-3119", farmerId: null, newFarmer: "Ger Moloney, Feakle", channel: "Phone", urgency: "High", status: "assign", assignee: null, callbackDue: at(0, "16:00"), jobId: null,
    summary: "New caller: TAMS help for a sheep handling unit", detail: "Not a client. Farms 40 ha near Feakle. Heard about us from Pat Griffin. Wants to apply in the current tranche.",
    createdAt: at(-1, "15:30"), createdBy: "aine", notes: [], history: [h(-1, "15:30", "aine", "Logged from a phone call")] },
  { id: "r-hehir", ref: "CD-3117", farmerId: "f-hehir", channel: "Walk-in", urgency: "High", status: "assign", assignee: null, callbackDue: at(0, "14:00"), jobId: null,
    summary: "Department letter about an inspection", detail: "Bernie dropped in a letter about a land eligibility inspection and wants someone to go through it with her this week.",
    createdAt: at(-1, "11:05"), createdBy: "aine", notes: [{ at: at(-1, "11:08"), by: "aine", text: "Scanned the letter to her Drive folder." }], history: [h(-1, "11:05", "aine", "Logged from a walk-in")] },
  // Story 5: an overdue callback David can reassign without phoning the office.
  { id: "r-joyce", ref: "CD-3109", farmerId: "f-joyce", channel: "Phone", urgency: "High", status: "callback", assignee: "orla", callbackDue: at(-1, "16:00"), jobId: null,
    summary: "Selling 12 ha to a neighbour: what happens to his entitlements?", detail: "Tom is agreeing a sale this month and wants to understand the effect on his entitlements and ACRES before he signs.",
    createdAt: at(-3, "10:20"), createdBy: "aine", notes: [{ at: at(-2, "17:40"), by: "orla", text: "On farm visits all week, will try him Thursday." }],
    history: [h(-3, "10:20", "aine", "Logged from a phone call"), h(-3, "10:22", "aine", "Assigned to Orla Mannion, callback by yesterday 16:00")] },
  { id: "r-kelly", ref: "CD-3114", farmerId: "f-kelly", channel: "Phone", urgency: "Normal", status: "callback", assignee: "ciaran", callbackDue: at(0, "15:00"), jobId: "j-plan-kelly",
    summary: "Any word from the council on the shed?", detail: "Paddy wants an update on the planning decision and whether the TAMS application can start.",
    createdAt: at(-1, "09:15"), createdBy: "aine", notes: [], history: [h(-1, "09:15", "aine", "Logged from a phone call"), h(-1, "09:16", "aine", "Assigned to Ciarán Hynes")] },
  { id: "r-oconnell", ref: "CD-3101", farmerId: "f-oconnell", channel: "Phone", urgency: "High", status: "progress", assignee: "orla", callbackDue: null, jobId: "j-tams-oconnell",
    summary: "Sending the second spreader quote this week", detail: "Mary is waiting on a second dealer for a comparable quote for the TAMS application.",
    createdAt: at(-8, "12:00"), createdBy: "aine", notes: [], history: [h(-8, "12:00", "aine", "Logged from a phone call"), h(-8, "12:05", "orla", "Linked to J-1962")] },
  { id: "r-ward", ref: "CD-3088", farmerId: "f-ward", channel: "Meeting", urgency: "Normal", status: "progress", assignee: "orla", callbackDue: null, jobId: "j-gen-ward",
    summary: "Transfer of the farm to her son", detail: "Anne wants to plan a transfer to her son over the next two years and asked what it means for the schemes.",
    createdAt: at(-26, "11:00"), createdBy: "orla", notes: [], history: [h(-26, "11:00", "orla", "Logged at an office meeting"), h(-26, "11:30", "orla", "Converted to job J-1958")] },
  { id: "r-murphy", ref: "CD-3104", farmerId: "f-murphy", channel: "Email", urgency: "Low", status: "resolved", assignee: "brid", callbackDue: null, jobId: null,
    summary: "Copy of last year's accounts for the bank", detail: "Kathleen needed her 2025 accounts summary for a loan application.",
    createdAt: at(-5, "09:30"), createdBy: "aine", notes: [], resolution: "Sent the 2025 summary from Drive by email.",
    history: [h(-5, "09:30", "aine", "Logged from email"), h(-4, "11:10", "brid", "Resolved: sent the 2025 summary")] },
  { id: "r-king", ref: "CD-3098", farmerId: "f-king", channel: "Text", urgency: "Normal", status: "resolved", assignee: "eoin", callbackDue: null, jobId: null,
    summary: "Confirm the BISS application went in", detail: "Colm asked by text whether his application had been lodged.",
    createdAt: at(-3, "18:05"), createdBy: "aine", notes: [], resolution: "Confirmed lodgement and sent the acknowledgement.",
    history: [h(-3, "18:05", "aine", "Logged from a text"), h(-2, "09:20", "eoin", "Resolved: acknowledgement sent")] },
];

/* ── visits, time and expenses ─────────────────────────────────────────── */

export const VISITS: Visit[] = [
  { id: "v-1", farmerId: "f-hession", jobId: "j-plan-hession", staff: "ciaran", date: dayIso(wd(0)), start: "10:00", mins: 90, purpose: "Check gable revision on site", status: wd(0) < 0 ? "done" : "planned", km: 20 },
  { id: "v-2", farmerId: "f-kelly", jobId: "j-plan-kelly", staff: "ciaran", date: dayIso(wd(2)), start: "14:00", mins: 60, purpose: "Planning update and TAMS scoping", status: "planned", km: 44 },
  { id: "v-3", farmerId: "f-dolan", jobId: "j-biss-5", staff: "ciaran", date: dayIso(wd(3)), start: "11:00", mins: 60, purpose: "BISS land review", status: "planned", km: 76 },
  { id: "v-4", farmerId: "f-oconnell", jobId: "j-tams-oconnell", staff: "orla", date: dayIso(wd(1)), start: "09:30", mins: 75, purpose: "Spreader quote and application check", status: "planned", km: 18 },
  { id: "v-5", farmerId: "f-mcinerney", jobId: null, staff: "orla", date: dayIso(wd(1)), start: "13:00", mins: 90, purpose: "Grassland and parcels walk", status: "planned", km: 40 },
  { id: "v-6", farmerId: "f-keane", jobId: "j-acc-keane", staff: "orla", date: dayIso(wd(2)), start: "10:00", mins: 60, purpose: "Accounts sign-off", status: "planned", km: 76 },
  { id: "v-7", farmerId: "f-ward", jobId: "j-gen-ward", staff: "orla", date: dayIso(wd(3)), start: "15:00", mins: 90, purpose: "Succession meeting with Anne and son", status: "planned", km: 66 },
  { id: "v-8", farmerId: "f-flaherty", jobId: null, staff: "orla", date: dayIso(wd(4)), start: "10:00", mins: 60, purpose: "Scorecard follow-up", status: "planned", km: 34 },
  { id: "v-9", farmerId: "f-conghaile", jobId: "j-biss-7", staff: "eoin", date: dayIso(wd(3)), start: "10:30", mins: 90, purpose: "Commonage map check", status: "planned", km: 236 },
  { id: "v-10", farmerId: "f-king", jobId: "j-biss-9", staff: "eoin", date: dayIso(wd(1)), start: "11:00", mins: 60, purpose: "Sheep welfare records", status: "planned", km: 264 },
  { id: "v-11", farmerId: "f-greally", jobId: "j-tams-greally", staff: "eoin", date: dayIso(wd(0)), start: "09:30", mins: 90, purpose: "Parlour upgrade scoping", status: wd(0) < 0 ? "done" : "planned", km: 24 },
  { id: "v-12", farmerId: "f-walsh", jobId: "j-biss-10", staff: "eoin", date: dayIso(wd(4)), start: "11:30", mins: 60, purpose: "Herd number and BISS check", status: "planned", km: 270 },
];
// Anything earlier today or before is done.
VISITS.forEach((v) => { if (v.date < dayIso(0)) v.status = "done"; });

const TIME: TimeEntry[] = [];
let tid = 0;
const te = (staff: StaffId, farmerId: string | null, jobId: string | null, date: number, minutes: number, kind: TimeEntry["kind"], billable: boolean, note: string, source: TimeEntry["source"] = "Manual") =>
  TIME.push({ id: "t-" + ++tid, staff, farmerId, jobId, date: dayIso(date), minutes, kind, billable, note, source });

// Time from done steps on every job, so costs add up from the work itself.
JOBS.forEach((j) => {
  if (j.id === "j-burke-acres") return;
  j.steps.forEach((s, i) => {
    if (!s.done || s.hours <= 0) return;
    const who = s.kind === "review" ? j.reviewer : j.owner;
    const kind: TimeEntry["kind"] = s.kind === "visit" ? "Site visit" : s.kind === "review" ? "Review" : s.kind === "external" ? "Drafting" : "Office";
    const d = s.doneAt ? Math.round((new Date(s.doneAt).getTime() - base.getTime()) / DAY) : -10 - i;
    te(who, j.farmerId, j.id, Math.min(-1, d), Math.round(s.hours * 60), kind, !j.covered, s.label);
  });
});
// Patrick Burke: four hours over two trips.
te("eoin", "f-burke", "j-burke-acres", -62, 90, "Site visit", true, "Farm walk and scorecard", "Visit");
te("eoin", "f-burke", "j-burke-acres", -55, 90, "Site visit", true, "Second visit: commonage boundary", "Visit");
te("eoin", "f-burke", "j-burke-acres", -50, 60, "Office", true, "Plan write-up and lodgement", "Manual");
// Tom Joyce: extra calls beyond his contract, not yet billed.
te("orla", "f-joyce", null, -21, 45, "Phone", true, "Entitlements question, first call", "Phone log");
te("orla", "f-joyce", null, -14, 60, "Office", true, "Entitlement transfer research", "Manual");
te("orla", "f-joyce", null, -9, 45, "Phone", true, "Follow-up call on the land sale", "Phone log");
// Ordinary weekly office and phone time, non-billable.
(["ciaran", "orla", "eoin"] as StaffId[]).forEach((s, k) => {
  for (let d = -1; d >= -12; d -= 1) {
    if (((base.getDay() + d) % 7 + 7) % 7 === 0 || ((base.getDay() + d) % 7 + 7) % 7 === 6) continue;
    te(s, null, null, d, 60 + ((d * 7 + k * 13) % 3) * 30, "Office", false, "Admin, email and calls");
  }
});
// Visits already done this week.
VISITS.filter((v) => v.status === "done").forEach((v) => te(v.staff, v.farmerId, v.jobId, Math.round((new Date(v.date).getTime() - base.getTime()) / DAY), v.mins, "Site visit", false, v.purpose, "Visit"));
export { TIME };

export const EXPENSES: Expense[] = [
  { id: "e-1", staff: "eoin", farmerId: "f-burke", jobId: "j-burke-acres", date: dayIso(-62), kind: "Mileage", km: 256, amount: 256 * RATES.mileage, note: "Gort to Ballinaboy and back", status: "approved", decidedBy: "david", source: "Excel import" },
  { id: "e-2", staff: "eoin", farmerId: "f-burke", jobId: "j-burke-acres", date: dayIso(-55), kind: "Mileage", km: 244, amount: 244 * RATES.mileage, note: "Second visit, Ballinaboy", status: "approved", decidedBy: "david", source: "Excel import" },
  // Story 5: waiting on David.
  { id: "e-3", staff: "eoin", farmerId: "f-conghaile", jobId: "j-biss-7", date: dayIso(-4), kind: "Mileage", km: 372, amount: 186, note: "Connemara visits, Roundstone and Ballyconneely", status: "pending", source: "Excel import" },
  { id: "e-4", staff: "ciaran", farmerId: "f-hession", jobId: "j-plan-hession", date: dayIso(-3), kind: "Printing", amount: 38.5, note: "A1 drawing prints for the planning pack", status: "pending", source: "Pulse" },
  { id: "e-5", staff: "orla", farmerId: "f-oconnell", jobId: "j-tams-oconnell", date: dayIso(-6), kind: "Mileage", km: 122, amount: 61, note: "Kilmore and Crusheen visits", status: "pending", source: "Excel import" },
  { id: "e-6", staff: "ciaran", farmerId: "f-kelly", jobId: "j-plan-kelly", date: dayIso(-33), kind: "Fees", amount: 65, note: "Planning application fee paid on the farmer's behalf", status: "approved", decidedBy: "david", source: "Pulse" },
  { id: "e-7", staff: "orla", farmerId: "f-mcinerney", jobId: null, date: dayIso(-11), kind: "Mileage", km: 80, amount: 40, note: "Crusheen farm walk", status: "approved", decidedBy: "david", source: "Excel import" },
  { id: "e-8", staff: "eoin", farmerId: "f-walsh", jobId: "j-gen-walsh", date: dayIso(-100), kind: "Mileage", km: 270, amount: 135, note: "Moyard visit", status: "approved", decidedBy: "david", source: "Excel import" },
];

/* ── invoices ──────────────────────────────────────────────────────────── */

const inv = (id: string, sage: string, farmerId: string, lines: Invoice["lines"], issuedDays: number, paid: number, followUps: Invoice["followUps"] = [], batch?: string): Invoice => {
  const net = lines.reduce((t, l) => t + l.amount, 0);
  const vat = Math.round(net * RATES.vat * 100) / 100;
  const total = Math.round((net + vat) * 100) / 100;
  const payments = paid > 0 ? [{ id: id + "-p1", at: at(issuedDays + 12, "10:00"), amount: paid >= 1 ? total : Math.round(total * paid * 100) / 100, method: "Stripe" as const, ref: "pi_demo_" + id.slice(-4) }] : [];
  const status: Invoice["status"] = paid >= 1 ? "paid" : "issued";
  return { id, sage, farmerId, lines, net, vat, total, status, created: at(issuedDays), issued: at(issuedDays), due: at(issuedDays + 30),
    payLink: "pay.example/sage/" + sage, payments, followUps, batch };
};
export const INVOICES: Invoice[] = [
  inv("inv-1009", "SI-10409", "f-burke", [{ label: "ACRES plan and scorecard visit", amount: 600, jobId: "j-burke-acres", milestoneId: "j-burke-acres-m0" }], -46, 1),
  inv("inv-1011", "SI-10411", "f-walsh", [{ label: "Nitrates records advice", amount: 240, jobId: "j-gen-walsh", milestoneId: "j-gen-walsh-m0" }], -95, 0,
    [{ at: at(-60, "10:30"), by: "brid", kind: "Email", note: "Reminder with the payment link" }, { at: at(-31, "11:15"), by: "brid", kind: "Call", note: "Spoke to Eileen. Cash flow tight until the ACRES payment.", promise: dayIso(-5) }]),
  inv("inv-1018", "SI-10418", "f-kelly", [{ label: "Survey and drawings: cattle shed", amount: 650, jobId: "j-plan-kelly", milestoneId: "j-plan-kelly-m0" }], -74, 0,
    [{ at: at(-40, "09:50"), by: "brid", kind: "Email", note: "First reminder" }, { at: at(-12, "14:20"), by: "brid", kind: "Call", note: "Paddy will pay when the planning decision comes.", promise: dayIso(7) }]),
  inv("inv-1022", "SI-10422", "f-dolan", [{ label: "Farm accounts 2025/26", amount: 480, jobId: "j-acc-dolan", milestoneId: "j-acc-dolan-m0" }], -41, 0,
    [{ at: at(-10, "10:05"), by: "brid", kind: "Email", note: "Reminder with the payment link" }]),
  inv("inv-1027", "SI-10427", "f-cunningham", [{ label: "Equine premises registration", amount: 320, jobId: "j-gen-cunningham", milestoneId: "j-gen-cunningham-m0" }], -18, 0),
  inv("inv-1031", "SI-10431", "f-donohue", [{ label: "Annual advisory fee 2026", amount: 450, jobId: "j-acres-12", milestoneId: "j-acres-12-m0" }], -12, 0, [], "ACRES 2026"),
  inv("inv-1003", "SI-10403", "f-oconnell", [{ label: "Annual advisory fee 2025", amount: 680 }], -320, 1),
  inv("inv-1004", "SI-10404", "f-murphy", [{ label: "Annual advisory fee 2025", amount: 680 }], -318, 1),
  inv("inv-1005", "SI-10405", "f-fahy", [{ label: "Annual advisory fee 2025", amount: 520 }], -315, 1),
  inv("inv-1006", "SI-10406", "f-greally", [{ label: "Annual advisory fee 2025", amount: 620 }], -315, 1),
];

/* ── documents and communications ─────────────────────────────────────── */

export const DOCS: Doc[] = [
  { id: "d-1", name: "Hession slatted shed: elevations rev B.pdf", kind: "Drawing", farmerId: "f-hession", jobId: "j-plan-hession", at: at(-3, "14:20"), by: "ciaran", size: "2.1 MB", src: "Google Drive", preview: "drawing" },
  { id: "d-2", name: "Hession site location map.pdf", kind: "PDF", farmerId: "f-hession", jobId: "j-plan-hession", at: at(-20, "10:00"), by: "ciaran", size: "880 KB", src: "Google Drive", preview: "map" },
  { id: "d-3", name: "Kelly planning lodgement receipt 26-0418.pdf", kind: "PDF", farmerId: "f-kelly", jobId: "j-plan-kelly", at: at(-33, "11:05"), by: "ciaran", size: "140 KB", src: "Google Drive", preview: "letter" },
  { id: "d-4", name: "Kelly cattle shed: plans and sections.pdf", kind: "Drawing", farmerId: "f-kelly", jobId: "j-plan-kelly", at: at(-45, "16:00"), by: "ciaran", size: "3.4 MB", src: "Google Drive", preview: "drawing" },
  { id: "d-5", name: "O'Connell spreader quote 1.pdf", kind: "PDF", farmerId: "f-oconnell", jobId: "j-tams-oconnell", at: at(-6, "12:10"), by: "orla", size: "220 KB", src: "Google Drive", preview: "form" },
  { id: "d-6", name: "O'Connell TAMS application draft.pdf", kind: "PDF", farmerId: "f-oconnell", jobId: "j-tams-oconnell", at: at(-4, "15:30"), by: "orla", size: "410 KB", src: "Google Drive", preview: "form" },
  { id: "d-7", name: "Burke ACRES scorecard photos.zip", kind: "Photo", farmerId: "f-burke", jobId: "j-burke-acres", at: at(-62, "15:00"), by: "eoin", size: "38 MB", src: "Field app", preview: "photo" },
  { id: "d-8", name: "Burke ACRES plan 2026.pdf", kind: "PDF", farmerId: "f-burke", jobId: "j-burke-acres", at: at(-50, "17:00"), by: "eoin", size: "1.2 MB", src: "Google Drive", preview: "form" },
  { id: "d-9", name: "Hehir Department letter.pdf", kind: "Letter", farmerId: "f-hehir", jobId: null, at: at(-1, "11:08"), by: "aine", size: "190 KB", src: "Upload", preview: "letter" },
  { id: "d-10", name: "Dolan bank statements 2025-26.csv", kind: "Sheet", farmerId: "f-dolan", jobId: "j-acc-dolan", at: at(-70, "10:00"), by: "ciaran", size: "64 KB", src: "Google Drive", preview: "sheet" },
  { id: "d-11", name: "Murphy bank statements 2026.csv", kind: "Sheet", farmerId: "f-murphy", jobId: "j-acc-murphy", at: at(-8, "10:00"), by: "ciaran", size: "71 KB", src: "Google Drive", preview: "sheet" },
  { id: "d-12", name: "Fahy farm map and folio.pdf", kind: "PDF", farmerId: "f-fahy", jobId: null, at: at(-400, "10:00"), by: "ciaran", size: "1.6 MB", src: "Google Drive", preview: "map" },
];

export const COMMS: Comm[] = [
  { id: "c-1", farmerId: "f-fahy", at: at(-30, "10:15"), channel: "Phone", dir: "in", by: "aine", summary: "Asked about the BISS timetable for next year." },
  { id: "c-2", farmerId: "f-oconnell", at: at(-6, "12:00"), channel: "Email", dir: "in", by: "orla", summary: "Sent quote 1 for the slurry spreader." },
  { id: "c-3", farmerId: "f-oconnell", at: at(-8, "12:00"), channel: "Phone", dir: "in", by: "aine", summary: "Waiting on a second dealer for a comparable quote." },
  { id: "c-4", farmerId: "f-burke", at: at(-64, "09:30"), channel: "Phone", dir: "out", by: "eoin", summary: "Booked the scorecard visit." },
  { id: "c-5", farmerId: "f-kelly", at: at(-12, "14:20"), channel: "Phone", dir: "out", by: "brid", summary: "Payment reminder for SI-10418." },
  { id: "c-6", farmerId: "f-hession", at: at(-3, "14:30"), channel: "Email", dir: "out", by: "ciaran", summary: "Sent drawings rev B for comment." },
  { id: "c-7", farmerId: "f-joyce", at: at(-9, "16:00"), channel: "Phone", dir: "in", by: "orla", summary: "Follow-up on the land sale." },
  { id: "c-8", farmerId: "f-walsh", at: at(-31, "11:15"), channel: "Phone", dir: "out", by: "brid", summary: "Chased SI-10411. Promise to pay after the ACRES payment." },
];

export const ACTIVITY: Act[] = [
  { id: "a-1", at: at(0, "08:47"), who: "aine", kind: "request", text: "Logged a call from Gerard Keane about nitrates records", farmerId: "f-keane", reqId: "r-keane" },
  { id: "a-2", at: at(0, "08:12"), who: "aine", kind: "request", text: "Logged an email from Siobhán McInerney", farmerId: "f-mcinerney", reqId: "r-mcinerney" },
  { id: "a-3", at: at(0, "07:00"), who: "agent", agent: "Deadline Guardian", kind: "agent", text: "Flagged J-1962: TAMS tranche closes in 4 days and Supplier quotation 2 is missing", farmerId: "f-oconnell", jobId: "j-tams-oconnell" },
  { id: "a-4", at: at(0, "07:00"), who: "agent", agent: "Billing Assistant", kind: "agent", text: "Found 10 completed ACRES jobs ready for the annual billing batch" },
  { id: "a-5", at: at(-1, "16:05"), who: "agent", agent: "Client Desk Assistant", kind: "agent", text: "Callback to Tom Joyce is overdue. Orla is on visits until Thursday.", farmerId: "f-joyce", reqId: "r-joyce" },
  { id: "a-6", at: at(-1, "15:30"), who: "aine", kind: "request", text: "Logged a new caller, Ger Moloney from Feakle", reqId: "r-moloney" },
  { id: "a-7", at: at(-2, "09:20"), who: "eoin", kind: "request", text: "Resolved Colm King's text: acknowledgement sent", farmerId: "f-king", reqId: "r-king" },
  { id: "a-8", at: at(-2, "15:20"), who: "eoin", kind: "job", text: "Recorded BISS lodgement for Colm King with AgFood evidence", farmerId: "f-king", jobId: "j-biss-9" },
  { id: "a-9", at: at(-3, "14:20"), who: "ciaran", kind: "job", text: "Attached Hession elevations rev B from Quinn Drafting", farmerId: "f-hession", jobId: "j-plan-hession" },
  { id: "a-10", at: at(-4, "10:00"), who: "system", kind: "expense", text: "Imported 14 mileage rows from Mileage November.xlsx" },
  { id: "a-11", at: at(-12, "14:20"), who: "brid", kind: "billing", text: "Logged a collection call: Paddy Kelly promised payment", farmerId: "f-kelly", invId: "inv-1018" },
];

/* Sample text for the AI intake: one call, transcribed by hand. */
export const SAMPLE_CALL = `Áine: Good morning, David Tarpey's office.
John: Hello Áine, John Fahy here, Ballymore, out the Craughwell road.
Áine: Hi John, how are things?
John: Grand. Listen, I'm looking to put up a new cattle shed, a four-bay slatted unit with a lie-back, beside the old hay barn. I'll need planning for it and I want to go for the TAMS grant too if I can.
Áine: No problem. Is there a date you're working towards?
John: I'd like to have it lodged before the spring. Could Ciarán come out and have a look at the site some day next week? Tuesday or Wednesday suits me best, mornings.
Áine: I'll get him to ring you. Best number still the mobile?
John: Same number. And tell him I have the old folio map here if he needs it.`;

export const SAMPLE_BANK_CSV = [
  ["03 Nov", "Galway Mart", 3420, "in"], ["04 Nov", "Gort Co-op Feed", -1185.6, "out"], ["06 Nov", "Goldcrop Seeds", -640, "out"],
  ["09 Nov", "Kiltullagh Fuels", -212.4, "out"], ["11 Nov", "DAFM BISS payment", 6310.22, "in"], ["14 Nov", "Grassland Agro fertiliser", -2290, "out"],
  ["17 Nov", "J. Rabbitte Contractors", -980, "out"], ["19 Nov", "Card payment 4471", -146.3, "out"], ["22 Nov", "Athenry Machinery parts", -415.75, "out"],
  ["25 Nov", "Transfer from savings", 2000, "in"], ["27 Nov", "ESB", -188.9, "out"], ["28 Nov", "Galway Mart", 5180, "in"],
] as const;
