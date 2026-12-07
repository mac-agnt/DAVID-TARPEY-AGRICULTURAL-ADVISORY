/* Jobs & Schemes: the job board, the applications register with seasonal campaigns, the deadline
   calendar and farm accounts preparation. One drawer holds a job end to end: steps, documents,
   review, submission evidence, decision, milestones and its linked grant. */
import { useMemo, useState, type CSSProperties } from "react";
import { Btn, Card, Check, Chip, Drawer, Empty, PageHead, Seg, Stat } from "../../../components/ui";
import { AGENTS, daysLeftLabel, guardianCalls, type GuardianCall } from "../../../logic/agri/agents";
import { TEMPLATES, type Job, type StaffId } from "../../../logic/agri/model";
import { SAMPLE_BANK_CSV, dayIso } from "../../../logic/agri/seed";
import {
  addJobNote, advisorLoad, advisors, approveReview, attachDoc, bulkAssign, createLinkedGrant, daysUntil, eur, farmerOf, fmtDate, fmtDay, fmtMins,
  fmtWhen, guardianContactFarmer, guardianEscalate, guardianFollowUp, invoiceOf, jobEconomics, jobOf, open, openFarmer, openInvoice, openRequest,
  reassignJob, receiveDocument, recordDecision, recordSubmission, requestReview, setChecklist, setUi, staffName, stepBlock, toast, toggleStep, useAgri,
} from "../../../logic/agri/store";
import {
  AgentBadge, AgentPanel, Field, FarmerCell, G, Gly, Input, JOB_STATUS, JobLink, KV, Select, StaffAv, StaffSelect, StatusChip, Timeline, cls,
} from "./bits";

const VIEWS = [
  { id: "board", label: "Job board" },
  { id: "register", label: "Applications register" },
  { id: "calendar", label: "Deadline calendar" },
  { id: "accounts", label: "Farm accounts" },
];
const CAMPAIGNS = ["BISS 2027 (demo)", "ACRES 2026"];

const progress = (j: Job) => j.steps.filter((s) => s.done).length / j.steps.length;
const Steps = ({ j }: { j: Job }) => <span className="agr-steps" aria-label={j.steps.filter((s) => s.done).length + " of " + j.steps.length + " steps done"}>{j.steps.map((s) => <i key={s.id} className={s.done ? "is-done" : undefined} />)}</span>;

export default function Jobs({ v: _v }: { v: unknown }) {
  const a = useAgri();
  const ui = a.ui.jobs;
  const risks = guardianCalls(a);
  const openJobs = a.jobs.filter((j) => j.status !== "complete");
  const sel = jobOf(ui.sel);
  const view = VIEWS.some((x) => x.id === ui.view) ? ui.view : "board";

  return (
    <div className="ui-page is-wide">
      <PageHead
        title="Jobs & Schemes"
        sub={openJobs.length + " open jobs · " + a.jobs.filter((j) => j.status === "review").length + " awaiting review · " + risks.length + " deadline" + (risks.length === 1 ? "" : "s") + " in the next 14 days"}
        actions={<Btn variant="primary" icon={<Gly d={G.plus} />} onClick={() => open("Desk", { logOpen: true })}>New job from a request</Btn>}
      >
        <Seg label="Jobs view" value={view} onPick={(id) => setUi("jobs", { view: id })} items={VIEWS} />
      </PageHead>

      {view === "board" && <Board risks={risks} />}
      {view === "register" && <Register />}
      {view === "calendar" && <Calendar />}
      {view === "accounts" && <Accounts />}

      <JobDrawer job={sel ?? null} onClose={() => setUi("jobs", { sel: null })} />
    </div>
  );
}

/* ── Deadline Guardian ─────────────────────────────────────────────────── */

function GuardianPanel({ calls, compact }: { calls: GuardianCall[]; compact?: boolean }) {
  const a = useAgri();
  if (!calls.length) return null;
  const top = calls[0];
  const room = advisors().map((x) => advisorLoad(x.id, a)).sort((x, y) => x.utilisation - y.utilisation)[0];
  const job = jobOf(top.jobId)!;
  const accepted = (what: string) => toast(AGENTS.guardian.name + ": " + what + " (accepted by " + staffName(a.roleStaff) + ")");
  return (
    <AgentPanel agent="guardian" state={top.days <= 5 ? "attention" : "waiting"}
      title={top.farmer + ": " + top.title + " closes " + daysLeftLabel(job.deadline === null ? null : job.deadline).replace(/^(\d)/, "in $1")}
      evidence={[
        { quote: "", finding: TEMPLATES[job.template].deadlineLabel + ": " + fmtDate(job.deadline!) + " (" + daysLeftLabel(job.deadline) + ")" },
        ...(top.missing.length ? [{ quote: "", finding: "Missing from the checklist: " + top.missing.join(", ") }] : []),
        { quote: "", finding: "Owner " + staffName(top.owner) + ", " + Math.round(advisorLoad(top.owner, a).utilisation * 100) + "% booked over the next four weeks" },
        ...(job.log.length ? [{ quote: job.log[job.log.length - 1].text, finding: "Last note, " + fmtDay(job.log[job.log.length - 1].at) }] : []),
      ]}
      actions={
        <>
          {top.missing.length > 0 && <Btn size="sm" variant="primary" icon={<Gly d={G.phone} />} onClick={() => { const r = guardianContactFarmer(top.jobId); accepted("callback task " + r.ref + " for " + staffName(top.owner)); }}>Contact farmer</Btn>}
          <Btn size="sm" onClick={() => { guardianFollowUp(top.jobId, 2); accepted("follow-up in the planner"); }} disabled={!!job.followUp}>{job.followUp ? "Follow-up " + fmtDay(job.followUp) : "Schedule follow-up"}</Btn>
          {room.staff.id !== top.owner && <Btn size="sm" onClick={() => { reassignJob(top.jobId, room.staff.id); accepted(top.ref + " now with " + room.staff.first); }}>Assign to {room.staff.first}</Btn>}
          <Btn size="sm" variant="ghost" disabled={job.escalated} onClick={() => { guardianEscalate(top.jobId); accepted("escalated to David"); }}>{job.escalated ? "Escalated" : "Escalate to David"}</Btn>
          {!compact && <Btn size="sm" variant="ghost" onClick={() => setUi("jobs", { sel: top.jobId })}>Open {top.ref}</Btn>}
        </>
      }>
      {compact ? null : calls.length > 1 ? "Also watching: " + calls.slice(1, 4).map((c) => c.farmer + " (" + c.ref + ", " + c.why.toLowerCase() + ")").join("; ") + "." : null}
    </AgentPanel>
  );
}

/* ── board ─────────────────────────────────────────────────────────────── */

const COLS: { id: Job["status"]; label: string }[] = [
  { id: "open", label: "In progress" }, { id: "review", label: "Awaiting review" }, { id: "submitted", label: "Submitted, waiting" }, { id: "complete", label: "Complete" },
];

function Board({ risks }: { risks: GuardianCall[] }) {
  const a = useAgri();
  const [who, setWho] = useState<string>("all");
  const riskIds = new Set(risks.map((r) => r.jobId));
  const jobs = a.jobs.filter((j) => (!j.campaign || riskIds.has(j.id) || j.status === "review") && (who === "all" || j.owner === who));
  return (
    <div className="agr-stack" style={{ gap: 16 }}>
      <GuardianPanel calls={risks} />
      <div className="agr-row">
        <Seg size="sm" label="Owner" value={who} onPick={setWho} items={[{ id: "all", label: "Everyone" }, ...advisors().map((s) => ({ id: s.id, label: s.first }))]} />
        <span className="ag-faint">Seasonal applications live in the register; ones at risk or awaiting review show here too.</span>
      </div>
      <div className="ag-board">
        {COLS.map((c) => {
          const list = jobs.filter((j) => j.status === c.id).sort((x, y) => daysUntil(x.deadline) - daysUntil(y.deadline));
          return (
            <div key={c.id} className="ag-col">
              <div className="ag-col-head">{c.label}<span>{list.length}</span></div>
              {list.map((j, i) => {
                const f = farmerOf(j.farmerId)!;
                const risk = riskIds.has(j.id);
                return (
                  <button key={j.id} type="button" className={cls("ag-card", risk && "is-risk")} style={{ "--i": i } as CSSProperties} onClick={() => setUi("jobs", { sel: j.id })}>
                    <span className="ag-spread"><small>{j.ref} · {TEMPLATES[j.template].short}</small><StaffAv id={j.owner} size={20} /></span>
                    <b>{j.title}</b>
                    <small>{f.name}, {f.farm}</small>
                    <Steps j={j} />
                    <span className="ag-spread">
                      <small className={risk ? "ag-bad" : undefined}>{j.deadline ? (j.status === "complete" ? "Done" : "Due " + fmtDay(j.deadline)) : j.decision === "pending" ? "Decision pending" : "No deadline"}</small>
                      {j.checklist.some((x) => !x.have) && j.status !== "complete" && <Chip tone="warn">{j.checklist.filter((x) => !x.have).length} docs</Chip>}
                    </span>
                  </button>
                );
              })}
              {list.length === 0 && <span className="ag-faint" style={{ padding: "8px 4px" }}>None</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── register and seasonal campaigns ───────────────────────────────────── */

function Register() {
  const a = useAgri();
  const ui = a.ui.jobs;
  const camp = CAMPAIGNS.includes(ui.campaign) ? ui.campaign : CAMPAIGNS[0];
  const [picked, setPicked] = useState<string[]>([]);
  const [to, setTo] = useState<StaffId>("orla");
  const rows = a.jobs.filter((j) => j.campaign === camp).sort((x, y) => x.ref.localeCompare(y.ref));
  const done = rows.filter((j) => j.status === "complete" || j.status === "submitted").length;
  const loads = advisors().map((s) => ({ s, n: rows.filter((j) => j.owner === s.id && j.status !== "complete").length }));
  const unsubmittedCritical = rows.filter((j) => j.status !== "complete" && j.status !== "submitted");
  const allPicked = picked.length === rows.length;

  return (
    <div className="agr-stack" style={{ gap: 14 }}>
      <div className="agr-row">
        <Seg size="sm" label="Campaign" value={camp} onPick={(id) => { setUi("jobs", { campaign: id }); setPicked([]); }} items={CAMPAIGNS.map((c) => ({ id: c, label: c }))} />
      </div>
      <div className="ui-grid is-4">
        <Card><Stat label="Applications" value={rows.length} note={camp} /></Card>
        <Card><Stat label="Lodged or complete" value={done} note={Math.round(done / Math.max(1, rows.length) * 100) + "% of the campaign"} tone="ok" /></Card>
        <Card><Stat label="Still to lodge" value={unsubmittedCritical.length} note={rows[0]?.deadline ? "Deadline " + fmtDate(rows[0].deadline) : "No deadline"} tone={unsubmittedCritical.length ? "warn" : undefined} /></Card>
        <Card><Stat label="Workload" value={loads.map((l) => l.s.first[0] + " " + l.n).join(" · ")} note="Open applications per advisor" /></Card>
      </div>
      <Card pad={false} title={camp + " register"} meta="Select applications to assign them in bulk. Reviewer approval and submission evidence are recorded per application."
        actions={picked.length > 0 ? (
          <span className="ui-bulk"><span>{picked.length} selected</span>
            <Select value={to} onChange={(e) => setTo(e.target.value as StaffId)} style={{ height: 28, width: 140, background: "transparent", color: "inherit", border: 0 }}>
              {advisors().map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </Select>
            <Btn size="sm" onClick={() => { bulkAssign(picked, to); toast(picked.length + " applications assigned to " + staffName(to)); setPicked([]); }}>Assign</Btn>
          </span>
        ) : undefined}>
        <div className="ui-table" style={{ "--cols": "28px minmax(200px,1.4fr) 90px minmax(140px,1fr) 130px 110px 150px" } as CSSProperties}>
          <div className="ui-tr is-head">
            <Check checked={allPicked} mixed={picked.length > 0 && !allPicked} label="Select all" onChange={(on) => setPicked(on ? rows.map((j) => j.id) : [])} />
            <span>Farmer</span><span>Ref</span><span>Owner</span><span>Progress</span><span>Status</span><span>Evidence</span>
          </div>
          {rows.map((j, i) => (
            <div key={j.id} className={cls("ui-tr is-click", picked.includes(j.id) && "is-selected")} style={{ "--i": i } as CSSProperties} onClick={() => setUi("jobs", { sel: j.id })}>
              <span onClick={(e) => e.stopPropagation()}><Check checked={picked.includes(j.id)} label={"Select " + j.ref} onChange={(on) => setPicked((p) => on ? [...p, j.id] : p.filter((x) => x !== j.id))} /></span>
              <span className="ui-td"><FarmerCell id={j.farmerId} /></span>
              <span className="ui-td ag-num">{j.ref}</span>
              <span className="ui-td"><span className="agr-row"><StaffAv id={j.owner} size={20} />{staffName(j.owner)}</span></span>
              <span className="ui-td"><Steps j={j} /></span>
              <span className="ui-td"><StatusChip map={JOB_STATUS} k={j.status} /></span>
              <span className="ui-td ag-small">{j.submission ? j.submission.ref : j.review?.approvedBy ? "Reviewed" : "None yet"}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

/* ── deadline calendar ─────────────────────────────────────────────────── */

function Calendar() {
  const a = useAgri();
  const [offset, setOffset] = useState(0);
  const first = new Date(); first.setDate(1); first.setMonth(first.getMonth() + offset);
  const lead = (first.getDay() + 6) % 7;
  const daysIn = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const iso = (d: number) => first.getFullYear() + "-" + String(first.getMonth() + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0");
  const today = dayIso(0);
  const items = useMemo(() => {
    const m = new Map<string, { id: string; label: string; tone: string; open: () => void }[]>();
    const add = (d: string, x: { id: string; label: string; tone: string; open: () => void }) => m.set(d, [...(m.get(d) ?? []), x]);
    const camps = new Set<string>();
    a.jobs.forEach((j) => {
      if (j.campaign) { if (j.deadline && !camps.has(j.campaign)) { camps.add(j.campaign); add(j.deadline, { id: j.campaign, label: j.campaign + " deadline", tone: "warn", open: () => setUi("jobs", { view: "register", campaign: j.campaign! }) }); } return; }
      if (j.deadline && j.status !== "complete") add(j.deadline, { id: j.id, label: farmerOf(j.farmerId)!.name.split(" ").pop() + ": " + TEMPLATES[j.template].short, tone: daysUntil(j.deadline) <= 5 && j.checklist.some((c) => !c.have) ? "risk" : j.status === "submitted" ? "ok" : "", open: () => setUi("jobs", { sel: j.id }) });
      if (j.followUp) add(j.followUp, { id: j.id + "-f", label: "Follow-up " + j.ref, tone: "", open: () => setUi("jobs", { sel: j.id }) });
    });
    a.invoices.forEach((i) => { if (i.nextChase) add(i.nextChase, { id: i.id, label: "Chase " + i.sage, tone: "", open: () => openInvoice(i.id) }); });
    return m;
  }, [a.jobs, a.invoices]);
  const label = first.toLocaleDateString("en-IE", { month: "long", year: "numeric" });
  return (
    <Card title={label} meta="Scheme deadlines, planning targets, follow-ups and chases. Dates in the demo are fictional."
      actions={<span className="agr-row"><Btn size="sm" variant="ghost" onClick={() => setOffset(offset - 1)}>Previous</Btn><Btn size="sm" variant="ghost" onClick={() => setOffset(0)}>This month</Btn><Btn size="sm" variant="ghost" onClick={() => setOffset(offset + 1)}>Next</Btn></span>}>
      <div className="ag-month" style={{ marginBottom: 6 }}>{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <span key={d} className="ag-faint">{d}</span>)}</div>
      <div className="ag-month">
        {Array.from({ length: lead }).map((_, i) => <div key={"x" + i} className="is-off" />)}
        {Array.from({ length: daysIn }).map((_, i) => {
          const d = iso(i + 1);
          return (
            <div key={d} className={cls(d === today && "is-today")}>
              <span>{i + 1}</span>
              {(items.get(d) ?? []).map((x) => <button key={x.id} type="button" className={cls("ag-dl", x.tone && "is-" + x.tone)} onClick={x.open} title={x.label}>{x.label}</button>)}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

/* ── farm accounts preparation ─────────────────────────────────────────── */

const CATS = ["Livestock sales", "Scheme payments", "Feed", "Seeds", "Fertiliser", "Fuel", "Contractors", "Repairs and parts", "Utilities", "Transfers (not income)", "To identify"];
const guessCat = (p: string) =>
  /mart/i.test(p) ? "Livestock sales" : /dafm|biss/i.test(p) ? "Scheme payments" : /feed|co-op/i.test(p) ? "Feed" : /seed/i.test(p) ? "Seeds" : /fertil/i.test(p) ? "Fertiliser"
  : /fuel/i.test(p) ? "Fuel" : /contract/i.test(p) ? "Contractors" : /machinery|parts/i.test(p) ? "Repairs and parts" : /esb/i.test(p) ? "Utilities" : /transfer/i.test(p) ? "Transfers (not income)" : "To identify";

function Accounts() {
  const a = useAgri();
  const jobs = a.jobs.filter((j) => j.template === "accounts");
  const [jobId, setJobId] = useState(jobs.find((j) => j.status !== "complete")?.id ?? jobs[0]?.id ?? "");
  const j = jobOf(jobId);
  const [rows, setRows] = useState<{ date: string; payee: string; amount: number; cat: string; receipt: boolean }[] | null>(null);
  const [approved, setApproved] = useState(false);
  if (!j) return <Card><Empty title="No farm accounts jobs" /></Card>;
  const f = farmerOf(j.farmerId)!;
  const income = rows?.filter((r) => r.amount > 0 && !r.cat.startsWith("Transfers")) ?? [];
  const spend = rows?.filter((r) => r.amount < 0) ?? [];
  const byCat = (list: typeof income) => CATS.map((c) => ({ c, t: list.filter((r) => r.cat === c).reduce((s, r) => s + r.amount, 0) })).filter((x) => x.t !== 0);
  const missing = spend.filter((r) => !r.receipt);
  const unknown = rows?.filter((r) => r.cat === "To identify") ?? [];

  const exportCsv = () => {
    const lines = [["Category", "Amount"], ...byCat(income).map((x) => [x.c, x.t.toFixed(2)]), ...byCat(spend).map((x) => [x.c, x.t.toFixed(2)])].map((l) => l.join(",")).join("\n");
    const blob = new Blob([lines], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url; link.download = f.name.replace(/\s+/g, "-") + "-income-and-expenditure.csv"; link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    attachDoc(j.id, f.name.split(" ").pop() + " income and expenditure summary.csv", "sheet", "Upload");
    toast("Summary exported for ROS preparation. Nothing was filed.");
  };

  return (
    <div className="agr-stack" style={{ gap: 14 }}>
      <Card title="Farm accounts preparation" meta="Optional workflow: import, categorise, chase receipts, accountant review, then an income and expenditure summary. Pulse does not calculate or determine tax.">
        <div className="ag-form">
          <Field label="Accounts job"><Select value={jobId} onChange={(e) => { setJobId(e.target.value); setRows(null); setApproved(false); }}>{jobs.map((x) => <option key={x.id} value={x.id}>{x.ref}: {farmerOf(x.farmerId)!.name}, {x.title}</option>)}</Select></Field>
          <Field label="Bank statement" help="Sample statement, 12 lines for November">
            <Btn size="sm" icon={<Gly d={G.doc} />} onClick={() => { setRows(SAMPLE_BANK_CSV.map(([date, payee, amount]) => ({ date, payee, amount, cat: guessCat(payee), receipt: amount > 0 || /esb|dafm/i.test(payee) || Math.abs(amount) > 900 }))); setApproved(false); }}>{rows ? "Re-import CSV" : "Import CSV"}</Btn>
          </Field>
        </div>
      </Card>
      {rows && (
        <div className="ag-split is-wide-left">
          <Card pad={false} title="Categorised transactions" meta={rows.length + " lines · " + unknown.length + " to identify · " + missing.length + " receipts missing"}>
            <div className="ui-table" style={{ "--cols": "64px minmax(140px,1fr) 100px 170px 80px" } as CSSProperties}>
              <div className="ui-tr is-head"><span>Date</span><span>Payee</span><span style={{ textAlign: "right" }}>Amount</span><span>Category</span><span>Receipt</span></div>
              {rows.map((r, i) => (
                <div key={i} className="ui-tr" style={{ "--i": i } as CSSProperties}>
                  <span className="ui-td ag-faint">{r.date}</span>
                  <span className="ui-td">{r.payee}</span>
                  <span className="ui-td is-num">{r.amount.toLocaleString("en-IE", { minimumFractionDigits: 2 })}</span>
                  <span className="ui-td"><Select value={r.cat} disabled={approved} onChange={(e) => setRows(rows.map((x, k) => k === i ? { ...x, cat: e.target.value } : x))} style={{ height: 30 }}>{CATS.map((c) => <option key={c}>{c}</option>)}</Select></span>
                  <span className="ui-td">{r.amount < 0 ? <Check checked={r.receipt} label="Receipt held" onChange={(on) => setRows(rows.map((x, k) => k === i ? { ...x, receipt: on } : x))} /> : <span className="ag-faint">n/a</span>}</span>
                </div>
              ))}
            </div>
          </Card>
          <div className="agr-stack">
            {missing.length > 0 && (
              <Card title="Missing receipts" meta={"Ask " + f.name.split(" ")[0] + " for these"}>
                <div className="agr-stack" style={{ gap: 6 }}>{missing.map((r, i) => <span key={i} className="ag-small">{r.date} · {r.payee} · €{Math.abs(r.amount).toFixed(2)}</span>)}</div>
                <div className="agr-row" style={{ marginTop: 10 }}><Btn size="sm" onClick={() => { addJobNote(j.id, "Asked for " + missing.length + " missing receipts: " + missing.map((r) => r.payee).join(", ")); toast("Request for receipts noted on " + j.ref + ". Send it from your own email or phone."); }}>Note the request</Btn></div>
              </Card>
            )}
            <Card title="Income and expenditure summary" meta={approved ? "Approved by the accountant" : "Draft until the accountant approves it"}>
              <div className="agr-stack" style={{ gap: 6 }}>
                {byCat(income).map((x) => <span key={x.c} className="ag-spread ag-small"><span>{x.c}</span><b className="ag-num" style={{ color: "var(--ink)" }}>{eur(x.t, 2)}</b></span>)}
                <span className="ag-spread ag-small" style={{ borderTop: "1px solid var(--border)", paddingTop: 6 }}><span>Total income</span><b className="ag-num" style={{ color: "var(--ink)" }}>{eur(income.reduce((s, r) => s + r.amount, 0), 2)}</b></span>
                {byCat(spend).map((x) => <span key={x.c} className="ag-spread ag-small"><span>{x.c}</span><b className="ag-num" style={{ color: "var(--ink)" }}>{eur(-x.t, 2)}</b></span>)}
                <span className="ag-spread ag-small" style={{ borderTop: "1px solid var(--border)", paddingTop: 6 }}><span>Total expenditure</span><b className="ag-num" style={{ color: "var(--ink)" }}>{eur(-spend.reduce((s, r) => s + r.amount, 0), 2)}</b></span>
              </div>
              <div className="agr-row" style={{ marginTop: 12 }}>
                {!approved ? (
                  <Btn size="sm" variant="primary" disabled={unknown.length > 0} onClick={() => { setApproved(true); addJobNote(j.id, "Accountant approved the income and expenditure summary"); toast("Summary approved"); }}>{unknown.length ? "Identify " + unknown.length + " line" + (unknown.length > 1 ? "s" : "") + " first" : "Accountant approves"}</Btn>
                ) : (
                  <Btn size="sm" variant="primary" icon={<Gly d={G.doc} />} onClick={exportCsv}>Export for ROS preparation</Btn>
                )}
              </div>
              <p className="ag-faint" style={{ margin: "10px 0 0" }}>The export is a summary for the accountant preparing the return. It is not a tax computation and nothing is filed with Revenue.</p>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── one job, end to end ───────────────────────────────────────────────── */

function JobDrawer({ job, onClose }: { job: Job | null; onClose: () => void }) {
  return (
    <Drawer open={!!job} onClose={onClose} width={760} title={job ? job.title : ""} sub={job ? job.ref + " · " + TEMPLATES[job.template].label + " · " + farmerOf(job.farmerId)?.name : ""}
      actions={job ? <StatusChip map={JOB_STATUS} k={job.status} /> : null}>
      {job && <JobBody key={job.id} id={job.id} />}
    </Drawer>
  );
}

function JobBody({ id }: { id: string }) {
  const a = useAgri();
  const j = jobOf(id)!;
  const f = farmerOf(j.farmerId)!;
  const [note, setNote] = useState("");
  const [subRef, setSubRef] = useState("");
  const [evidence, setEvidence] = useState("");
  const [tried, setTried] = useState(false);
  const econ = jobEconomics(j.id, a);
  const linked = jobOf(j.linkedJobId);
  const parent = a.jobs.find((x) => x.linkedJobId === j.id && x.id !== j.id);
  const risk = guardianCalls(a).filter((c) => c.jobId === j.id);
  const nextStep = j.steps.find((s) => !s.done);
  const reviewer = j.reviewer;
  const canReview = a.roleStaff === reviewer || a.role === "management";
  const submitStep = j.steps.find((s) => s.kind === "submit" && !s.done);
  const reviewDone = !!j.review?.approvedBy || !j.critical;
  const log = a.activity.filter((x) => x.jobId === j.id).slice(0, 14);
  const visits = a.visits.filter((x) => x.jobId === j.id);
  const docs = a.docs.filter((d) => d.jobId === j.id);

  return (
    <>
      {risk.length > 0 && <GuardianPanel calls={risk} compact />}

      <Card>
        <div className="ag-spread" style={{ alignItems: "flex-start" }}>
          <FarmerCell id={f.id} />
          <span className="agr-row"><Btn size="sm" variant="ghost" onClick={() => openFarmer(f.id, "jobs")}>Farmer record</Btn>{j.requestId && <Btn size="sm" variant="ghost" onClick={() => openRequest(j.requestId!)}>Original request</Btn>}</span>
        </div>
        <div style={{ marginTop: 14 }}>
          <KV rows={[
            ["Owner", <span className="agr-row" key="o"><StaffAv id={j.owner} size={18} />{staffName(j.owner)}</span>],
            ["Reviewer", staffName(reviewer)],
            [j.deadlineLabel, j.deadline ? fmtDate(j.deadline) + " (" + daysLeftLabel(j.deadline) + ")" : "None"],
            ["Next action", nextStep ? nextStep.label + (stepBlock(j, nextStep.id) ? ": " + stepBlock(j, nextStep.id)!.toLowerCase() : "") : "All steps done"],
            ["Billing", j.covered ? "Covered by the annual contract" : j.milestones.length ? j.milestones.length + " milestones, " + eur(j.milestones.reduce((t, m) => t + m.amount, 0)) : "No charge set"],
            ["Dependencies", linked ? <JobLink job={linked} key="l" /> : parent ? <span key="p">Follows <JobLink job={parent} /></span> : j.template === "planning" ? "Linked grant opens after the decision" : "None"],
          ]} />
        </div>
        <div className="ag-form" style={{ marginTop: 14 }}>
          <Field label="Reassign to"><StaffSelect value={j.owner} onChange={(s) => { reassignJob(j.id, s); toast(j.ref + " is now with " + staffName(s)); }} /></Field>
        </div>
      </Card>

      <Card title="Steps" meta={j.steps.filter((s) => s.done).length + " of " + j.steps.length + " done"}>
        {j.steps.map((s) => {
          const block = stepBlock(j, s.id);
          return (
            <div key={s.id} className={cls("agr-step", s.done && "is-done")}>
              <Check checked={s.done} label={s.label} onChange={() => { if (block) { toast(block); return; } toggleStep(j.id, s.id); }} />
              <span className="ag-step-text">
                <b>{s.label}</b>
                <small>
                  {s.done ? "Done " + fmtDay(s.doneAt) + (s.doneBy ? " by " + staffName(s.doneBy) : "") : block ?? (s.kind === "visit" ? "Farm visit, " + fmtMins(s.hours * 60) : s.kind === "external" ? "External: Quinn Drafting" : s.hours ? "About " + fmtMins(s.hours * 60) : "")}
                </small>
              </span>
              {s.kind === "visit" && <Chip>Visit</Chip>}
              {s.kind === "review" && <Chip tone="warn">Review</Chip>}
              {s.kind === "submit" && <Chip tone="accent">Submit</Chip>}
            </div>
          );
        })}
      </Card>

      <Card title="Documents" meta={j.checklist.filter((c) => c.have).length + " of " + j.checklist.length + " on file"}>
        {j.checklist.map((c) => (
          <div key={c.label} className="agr-step">
            <Check checked={c.have} label={c.label} onChange={(on) => on && j.status === "open" && j.checklist.filter((x) => !x.have).length === 1 && j.steps.some((s) => s.kind === "review" && !s.done) ? (receiveDocument(j.id, c.label), toast(c.label + " received. " + j.ref + " sent to " + staffName(j.reviewer) + " for review.")) : setChecklist(j.id, c.label, on)} />
            <span className="ag-step-text"><b>{c.label}</b><small>{c.have ? "On file" : "Missing"}</small></span>
          </div>
        ))}
        {docs.length > 0 && (
          <div className="agr-stack" style={{ marginTop: 12, gap: 6 }}>
            {docs.map((d) => <span key={d.id} className="agr-row ag-small"><Gly d={G.doc} size={13} /><span style={{ color: "var(--ink)" }}>{d.name}</span><span className="ag-faint">{d.src} · {fmtDay(d.at)}</span></span>)}
          </div>
        )}
      </Card>

      {j.critical && (submitStep || j.submission) && (
        <Card title="Review and submission" meta="Regulated applications need the reviewer's confirmation and evidence before they count as submitted. Pulse never lodges anything itself.">
          <div className="agr-stack">
            <div className="ag-spread">
              <span className="ag-small">{j.review?.approvedBy ? "Reviewed by " + staffName(j.review.approvedBy) + ", " + fmtWhen(j.review.approvedAt!) : j.review ? "Sent for review " + fmtWhen(j.review.requestedAt) : "Not yet sent for review"}</span>
              {!j.review && <Btn size="sm" onClick={() => { requestReview(j.id, j.owner); toast("Sent to " + staffName(j.reviewer) + " for review"); }}>Send for review</Btn>}
              {j.review && !j.review.approvedBy && (canReview
                ? <Btn size="sm" variant="primary" disabled={j.checklist.some((c) => !c.have)} onClick={() => { approveReview(j.id); toast("Review approved on " + j.ref); }}>{j.checklist.some((c) => !c.have) ? "Documents missing" : "Approve review"}</Btn>
                : <span className="ag-faint">Waiting for {staffName(reviewer)}</span>)}
            </div>
            {j.submission ? (
              <div className="ag-milestone"><span><b>Submitted: {j.submission.ref}</b><small>Evidence: {j.submission.evidence} · confirmed by {staffName(j.submission.confirmedBy)} {fmtWhen(j.submission.at)}</small></span><Chip tone="ok" dot>Evidence on file</Chip></div>
            ) : submitStep && (
              <>
                {!reviewDone && <div className="ag-lock"><Gly d={G.flag} /><p>Cannot be marked Submitted yet: it needs {staffName(reviewer)}'s review confirmation first, then a lodgement reference and evidence.</p></div>}
                <div className="ag-form">
                  <Field label="Lodgement reference" help="From AgFood, the council or the scheme portal"><Input value={subRef} disabled={!reviewDone} onChange={(e) => setSubRef(e.target.value)} placeholder="TAMS-27-40211" /></Field>
                  <Field label="Evidence" help="Name of the acknowledgement you saved"><Input value={evidence} disabled={!reviewDone} onChange={(e) => setEvidence(e.target.value)} placeholder="AgFood acknowledgement.pdf" /></Field>
                </div>
                {tried && (!subRef.trim() || !evidence.trim()) && <span className="ag-small ag-bad">Add the reference and the evidence to record the submission.</span>}
                <div className="agr-row">
                  <Btn size="sm" variant="primary" disabled={!reviewDone} onClick={() => { setTried(true); if (recordSubmission(j.id, subRef, evidence)) toast(j.ref + " recorded as submitted with evidence"); }}>Confirm submitted: {submitStep.label.toLowerCase()}</Btn>
                </div>
              </>
            )}
          </div>
        </Card>
      )}

      {j.template === "planning" && j.submission && (
        <Card title="Planning decision" meta={j.decision === "granted" ? "Granted" : j.decision === "refused" ? "Refused" : "Waiting on the council"}>
          <div className="agr-row">
            {j.decision === "pending" && <><Btn size="sm" variant="primary" onClick={() => { recordDecision(j.id, "granted"); toast("Planning granted on " + j.ref); }}>Record: granted</Btn><Btn size="sm" onClick={() => recordDecision(j.id, "refused")}>Record: refused</Btn></>}
            {j.decision === "granted" && !linked && <Btn size="sm" variant="primary" onClick={() => { const g = createLinkedGrant(j.id); if (g) { toast("Opened " + g.ref + ", linked to " + j.ref); setUi("jobs", { sel: g.id }); } }}>Open linked TAMS application</Btn>}
            {linked && <span className="ag-small">Linked grant: <JobLink job={linked} /> ({TEMPLATES[linked.template].label}). Planning permission is already on its checklist.</span>}
          </div>
        </Card>
      )}

      {(j.milestones.length > 0 || j.covered) && (
        <Card title="Billing milestones" meta={j.covered ? "This work is covered by " + f.name.split(" ")[0] + "'s annual contract" : "Each one becomes ready to invoice when its step is done"}>
          <div className="agr-stack" style={{ gap: 8 }}>
            {j.milestones.map((m) => {
              const inv = invoiceOf(m.invoiceId);
              return (
                <div key={m.id} className="ag-milestone">
                  <span><b>{m.label}</b><small>After: {j.steps.find((s) => s.id === m.afterStep)?.label}</small></span>
                  <span className="agr-row"><span className="ag-num">{eur(m.amount)}</span>
                    {inv ? <Btn size="sm" variant="ghost" onClick={() => openInvoice(inv.id)}>{inv.sage ?? "Draft"}{m.status === "paid" ? ", paid" : ""}</Btn> : <Chip tone={m.status === "ready" ? "accent" : "neutral"}>{m.status === "ready" ? "Ready to invoice" : "Pending"}</Chip>}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      <Card title="Time, visits and contribution" meta="Estimated from logged time at cost rates and approved mileage. Not audited profit.">
        <KV rows={[
          ["Time logged", econ.labourHours + " h, " + eur(econ.labour) + " at cost"],
          ["Mileage", econ.km + " km, " + eur(econ.mileage)],
          ["Fees", eur(econ.revenue)],
          ["Estimated contribution", econ.revenue ? <span key="c" className={econ.margin < 0.3 ? "ag-warn" : "ag-ok"}>{eur(econ.contribution)} ({Math.round(econ.margin * 100)}%)</span> : "Covered by contract"],
        ]} />
        {visits.length > 0 && <div className="agr-stack" style={{ marginTop: 12, gap: 6 }}>{visits.map((x) => <span key={x.id} className="agr-row ag-small"><Gly d={G.pin} size={13} />{fmtDay(x.date)} {x.start}, {x.purpose}, {staffName(x.staff)}{x.status === "done" ? " (done)" : ""}</span>)}</div>}
      </Card>

      <Card title="Work log">
        <div className="agr-row" style={{ marginBottom: 12, flexWrap: "nowrap" }}>
          <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note to the job" onKeyDown={(e) => { if (e.key === "Enter" && note.trim()) { addJobNote(j.id, note); setNote(""); } }} />
          <Btn size="sm" disabled={!note.trim()} onClick={() => { addJobNote(j.id, note); setNote(""); }}>Add</Btn>
        </div>
        <Timeline items={log.map((x) => ({ at: fmtWhen(x.at), who: x.agent ? <AgentBadge key="a" agent={x.agent === "Deadline Guardian" ? "guardian" : x.agent === "Billing Assistant" ? "billing" : x.agent === "Practice Analyst" ? "analyst" : "desk"} size={14} /> : staffName(x.who), text: x.text, tone: x.kind === "billing" ? "accent" : undefined }))} />
      </Card>
    </>
  );
}
