/* David Tarpey | Agricultural Advisory: the shared data model.
   One set of linked records drives every workspace (Client Desk, Farmers, Jobs & Schemes,
   Time & Visits, Billing), Home, the island and the agents. All of it is fictional demo data;
   nothing here talks to DAFM, Sage, Stripe, Google Drive, ROS or a phone system. */

export type StaffId = "david" | "aine" | "brid" | "ciaran" | "orla" | "eoin";
export type Region = "Gort" | "Loughrea" | "Kinvara" | "Ennis" | "Clifden";
export type Role = "management" | "office" | "advisor" | "field";

export interface Staff {
  id: StaffId;
  name: string;
  first: string;
  role: string;
  kind: "management" | "office" | "finance" | "advisor";
  /** Attributable cost per hour, for contribution estimates. Not a charge-out rate. */
  costRate: number;
  /** Productive hours a week available for client work. */
  productive: number;
  base: string;
  tint: string;
  phone: string;
}

export interface Contract {
  kind: "annual" | "none";
  fee: number;
  /** Templates covered by the annual fee. Anything else is chargeable. */
  includes: TemplateId[];
  renews: string;
}

export interface Farmer {
  id: string;
  name: string;
  farm: string;
  townland: string;
  region: Region;
  enterprise: string;
  ha: number;
  herd: string;
  advisor: StaffId | null;
  contract: Contract;
  status: "active" | "watch" | "new";
  since: number;
  phone: string;
  email: string;
  /** One-way road distance from the Gort office, km (illustrative). */
  km: number;
  lat: number;
  lng: number;
  photo?: string;
  note?: string;
}

export type Channel = "Phone" | "Email" | "Meeting" | "Walk-in" | "Text";
export type Urgency = "Low" | "Normal" | "High" | "Urgent";
export type ReqStatus = "new" | "assign" | "callback" | "progress" | "resolved";

export interface Note {
  at: string;
  by: StaffId | "agent";
  text: string;
}

export interface Req {
  id: string;
  ref: string;
  farmerId: string | null;
  newFarmer?: string;
  channel: Channel;
  summary: string;
  detail: string;
  urgency: Urgency;
  assignee: StaffId | null;
  callbackDue: string | null;
  status: ReqStatus;
  jobId: string | null;
  createdAt: string;
  createdBy: StaffId | "agent";
  notes: Note[];
  history: Note[];
  resolution?: string;
  suggestedTemplate?: TemplateId;
}

export type TemplateId = "biss" | "acres" | "eco" | "tams" | "planning" | "accounts" | "general";

export interface Step {
  id: string;
  label: string;
  kind: "task" | "visit" | "external" | "review" | "submit" | "decision";
  hours: number;
  done: boolean;
  doneAt?: string;
  doneBy?: StaffId;
}

export interface Milestone {
  id: string;
  label: string;
  amount: number;
  afterStep: string;
  status: "pending" | "ready" | "invoiced" | "paid";
  invoiceId?: string;
}

export interface Job {
  id: string;
  ref: string;
  farmerId: string;
  template: TemplateId;
  title: string;
  owner: StaffId;
  reviewer: StaffId;
  deadline: string | null;
  deadlineLabel: string;
  created: string;
  status: "open" | "review" | "submitted" | "complete";
  steps: Step[];
  checklist: { label: string; have: boolean }[];
  milestones: Milestone[];
  critical: boolean;
  covered: boolean;
  campaign?: string;
  linkedJobId?: string;
  requestId?: string;
  review?: { requestedAt: string; requestedBy: StaffId; approvedBy?: StaffId; approvedAt?: string };
  submission?: { ref: string; at: string; by: StaffId; evidence: string; confirmedBy: StaffId };
  decision?: "pending" | "granted" | "refused";
  escalated?: boolean;
  followUp?: string;
  log: Note[];
}

export type TimeKind = "Site visit" | "Phone" | "Office" | "Drafting" | "Travel" | "Review";

export interface TimeEntry {
  id: string;
  staff: StaffId;
  farmerId: string | null;
  jobId: string | null;
  date: string;
  minutes: number;
  kind: TimeKind;
  billable: boolean;
  note: string;
  source: "Timer" | "Manual" | "Visit" | "Phone log" | "Field app";
  invoiceId?: string;
}

export interface Expense {
  id: string;
  staff: StaffId;
  farmerId: string | null;
  jobId: string | null;
  date: string;
  kind: "Mileage" | "Fees" | "Printing" | "Subsistence";
  km?: number;
  amount: number;
  note: string;
  status: "pending" | "approved" | "rejected";
  decidedBy?: StaffId;
  source: "Pulse" | "Excel import" | "Field app";
}

export interface Visit {
  id: string;
  farmerId: string;
  jobId: string | null;
  staff: StaffId;
  date: string;
  start: string;
  mins: number;
  purpose: string;
  status: "planned" | "done";
  km: number;
  notes?: string;
}

export interface Payment {
  id: string;
  at: string;
  amount: number;
  method: "Stripe" | "Bank transfer" | "Cheque";
  ref: string;
}

export interface FollowUp {
  at: string;
  by: StaffId;
  kind: "Call" | "Email" | "Letter" | "Note";
  note: string;
  promise?: string;
}

export interface InvoiceLine {
  label: string;
  amount: number;
  jobId?: string;
  milestoneId?: string;
}

export interface Invoice {
  id: string;
  sage: string | null;
  farmerId: string;
  lines: InvoiceLine[];
  net: number;
  vat: number;
  total: number;
  status: "draft" | "issued" | "paid";
  created: string;
  issued?: string;
  due?: string;
  payLink?: string;
  payments: Payment[];
  followUps: FollowUp[];
  nextChase?: string;
  batch?: string;
}

export interface Doc {
  id: string;
  name: string;
  kind: "PDF" | "Drawing" | "Photo" | "Sheet" | "Letter";
  farmerId: string;
  jobId: string | null;
  at: string;
  by: StaffId | "agent";
  size: string;
  src: "Google Drive" | "Upload" | "Field app" | "DAFM import";
  preview: "drawing" | "map" | "form" | "photo" | "letter" | "sheet";
}

export interface Comm {
  id: string;
  farmerId: string;
  at: string;
  channel: Channel;
  dir: "in" | "out";
  by: StaffId;
  summary: string;
}

export interface Act {
  id: string;
  at: string;
  who: StaffId | "agent" | "system";
  agent?: string;
  kind: "request" | "job" | "time" | "billing" | "expense" | "agent" | "visit" | "farmer";
  text: string;
  farmerId?: string;
  jobId?: string;
  reqId?: string;
  invId?: string;
}

/* ── job templates ──────────────────────────────────────────────────────── */

export interface TemplateDef {
  id: TemplateId;
  label: string;
  short: string;
  blurb: string;
  critical: boolean;
  steps: [string, Step["kind"], number][];
  checklist: string[];
  milestones: [string, number, number][];
  deadlineLabel: string;
}

/* Illustrative workflows. Checklists are a starting point for the office, not a statement of
   what any scheme requires: the scheme terms on gov.ie are the authority. */
export const TEMPLATES: Record<TemplateId, TemplateDef> = {
  biss: {
    id: "biss", label: "BISS annual application", short: "BISS", critical: true,
    blurb: "Annual Basic Income Support for Sustainability application, prepared and lodged for the farmer.",
    steps: [["Confirm land and entitlements", "task", 0.5], ["Collect parcel changes and leases", "task", 0.5],
      ["Prepare application", "task", 1.5], ["Internal review", "review", 0.25], ["Lodge on AgFood", "submit", 0.25]],
    checklist: ["Herd number confirmed", "Parcel changes noted", "Lease agreements for rented land", "Bank details unchanged"],
    milestones: [["Annual application", 4, 0]],
    deadlineLabel: "Demo scheme deadline",
  },
  acres: {
    id: "acres", label: "ACRES advisory work", short: "ACRES", critical: true,
    blurb: "Agri-Climate Rural Environment Scheme plan, annual actions, scorecard support and claim.",
    steps: [["Review actions for the year", "task", 1], ["Farm walk and scorecard", "visit", 3],
      ["Update plan", "task", 1.5], ["Internal review", "review", 0.5], ["Lodge annual return", "submit", 0.5]],
    checklist: ["Scorecard photos", "Action records from farmer", "Training attendance noted", "Map updated"],
    milestones: [["Annual ACRES advisory", 4, 0]],
    deadlineLabel: "Demo scheme deadline",
  },
  eco: {
    id: "eco", label: "Eco-Scheme selection", short: "Eco", critical: false,
    blurb: "Eco-Scheme actions chosen and recorded with the annual application.",
    steps: [["Agree actions with farmer", "task", 0.5], ["Record on application", "task", 0.5], ["Internal review", "review", 0.25]],
    checklist: ["Actions agreed", "Stocking rate checked"],
    milestones: [],
    deadlineLabel: "With BISS",
  },
  tams: {
    id: "tams", label: "TAMS grant application", short: "TAMS", critical: true,
    blurb: "Targeted Agricultural Modernisation Scheme application, approval and claim after works.",
    steps: [["Scope the investment", "task", 1], ["Site visit", "visit", 2.5], ["Gather quotes and documents", "task", 1.5],
      ["Prepare application", "task", 2], ["Internal review", "review", 0.5], ["Lodge application", "submit", 0.5],
      ["Approval received", "decision", 0], ["Claim after completed works", "submit", 2]],
    checklist: ["Planning permission or exemption", "Supplier quotation 1", "Supplier quotation 2", "Tax clearance confirmed", "Herd number"],
    milestones: [["Application lodged", 950, 5], ["Grant claim submitted", 450, 7]],
    deadlineLabel: "Demo tranche closes",
  },
  planning: {
    id: "planning", label: "Farm building planning", short: "Planning", critical: true,
    blurb: "From instruction to planning decision, with drawings, a linked grant application and the grant claim.",
    steps: [["Client instruction", "task", 0.25], ["Initial site consultation", "visit", 2], ["Site survey", "visit", 3],
      ["Drafting and external drawings", "external", 2], ["Internal review", "review", 1], ["Planning application submission", "submit", 1.5],
      ["Planning decision", "decision", 0], ["Linked grant application", "task", 0.5], ["Grant claim after works", "submit", 1.5]],
    checklist: ["Site location map", "Folio and ownership confirmed", "Drawings from Quinn Drafting", "Site notice photo", "Newspaper notice"],
    milestones: [["Survey and drawings", 650, 3], ["Planning lodged", 850, 5], ["Grant claim", 400, 8]],
    deadlineLabel: "Planning target",
  },
  accounts: {
    id: "accounts", label: "Farm accounts", short: "Accounts", critical: false,
    blurb: "Year-end farm accounts from bank statements and receipts, reviewed and handed over for tax return preparation.",
    steps: [["Collect bank statements", "task", 0.5], ["Import and categorise", "task", 2], ["Chase missing receipts", "task", 0.5],
      ["Accountant review", "review", 1], ["Income and expenditure summary", "task", 0.5], ["Export for ROS preparation", "submit", 0.25]],
    checklist: ["Bank statements (12 months)", "Mart receipts", "Department payments listing", "Fuel and contractor invoices"],
    milestones: [["Farm accounts", 480, 5]],
    deadlineLabel: "Accounts target",
  },
  general: {
    id: "general", label: "General consultancy", short: "Advice", critical: false,
    blurb: "One-off advisory work: land transfer, succession, nitrates, herd advice.",
    steps: [["Understand the question", "task", 0.5], ["Research and advise", "task", 1.5], ["Written summary to farmer", "task", 0.5]],
    checklist: ["Notes of the call", "Relevant maps or folios"],
    milestones: [["Consultancy", 240, 2]],
    deadlineLabel: "Agreed date",
  },
};

export const TEMPLATE_ORDER: TemplateId[] = ["biss", "acres", "tams", "planning", "accounts", "general", "eco"];

/* Illustrative rates used for estimates. Editable in Time & Visits and the fee calculator. */
export const RATES = { mileage: 0.5, vat: 0.23 };

export const REGIONS: { id: Region; lat: number; lng: number; km: number }[] = [
  { id: "Gort", lat: 53.0661, lng: -8.8197, km: 0 },
  { id: "Loughrea", lat: 53.1967, lng: -8.5673, km: 30 },
  { id: "Kinvara", lat: 53.1393, lng: -8.9373, km: 14 },
  { id: "Ennis", lat: 52.8436, lng: -8.9864, km: 35 },
  { id: "Clifden", lat: 53.4889, lng: -10.0194, km: 125 },
];

export const OFFICE = { name: "Gort office", lat: 53.0661, lng: -8.8197 };
