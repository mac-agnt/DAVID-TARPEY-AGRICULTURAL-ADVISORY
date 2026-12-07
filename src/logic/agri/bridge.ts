/* Ties Pulse's own inbox (ITEMS / NOTIFY keys in data.js, the Briefing's sync.inbox) to the
   agricultural records, so acting in the island, on Home or in the Briefing changes the real
   record, and acting in a workspace clears the island. */
import { at } from "./seed";
import {
  approveBatch, approveReview, assignRequest, batchRows, createBatch, decideExpense, getState, guardianContactFarmer, noteFeeDecision, open, reqOf,
} from "./store";

/** Inbox keys that stand for an agricultural record, and whether that record is already handled. */
export function agriResolved(): Record<string, boolean> {
  const s = getState();
  const exp = s.expenses.find((e) => e.id === "e-3");
  const joyce = reqOf("r-joyce");
  const tams = s.jobs.find((j) => j.id === "j-tams-oconnell");
  const out: Record<string, boolean> = {};
  if (exp && exp.status !== "pending") out.expense = true;
  if (joyce && (joyce.assignee !== "orla" || joyce.status === "resolved")) out.callback = true;
  if (tams && (tams.checklist.every((c) => c.have) || tams.escalated || s.requests.some((r) => r.jobId === tams.id && r.createdBy === "agent"))) out.deadline = true;
  if (s.invoices.some((i) => i.batch === "ACRES 2026" && i.id !== "inv-1031")) out.batch = true;
  return out;
}

/** Do the thing an inbox item stands for. Returns false when the key is not an agricultural one. */
export function agriAct(key: string): boolean {
  const done = agriResolved();
  if (done[key]) return key in ACTIONS;
  const fn = ACTIONS[key];
  if (!fn) return false;
  fn();
  return true;
}

const ACTIONS: Record<string, () => void> = {
  expense: () => decideExpense("e-3", true, "david"),
  callback: () => assignRequest("r-joyce", "ciaran", at(0, "17:00"), "david"),
  deadline: () => { guardianContactFarmer("j-tams-oconnell"); },
  batch: () => {
    createBatch(batchRows("ACRES 2026").filter((r) => r.ok).map((r) => r.job.id));
    open("Billing", { view: "batches" });
  },
};

/* Agents › Approvals: the seed approvals in PulseLogic that stand for agricultural decisions. */
export function agriApproved(): Record<string, boolean> {
  const s = getState();
  const out: Record<string, boolean> = {};
  if (s.expenses.find((e) => e.id === "e-3")?.status !== "pending") out.a1 = true;
  if (s.jobs.find((j) => j.id === "j-biss-3")?.review?.approvedBy) out.a2 = true;
  if (s.invoices.some((i) => i.batch === "ACRES 2026" && i.id !== "inv-1031")) out.a5 = true;
  return out;
}

export function agriApprove(id: string) {
  const done = agriApproved();
  if (done[id]) return;
  if (id === "a1") decideExpense("e-3", true, "david");
  if (id === "a2") approveReview("j-biss-3", "david");
  if (id === "a4") noteFeeDecision();
  if (id === "a5") {
    const rows = batchRows("ACRES 2026").filter((r) => r.ok).map((r) => r.job.id);
    approveBatch(createBatch(rows).map((i) => i.id));
  }
}
