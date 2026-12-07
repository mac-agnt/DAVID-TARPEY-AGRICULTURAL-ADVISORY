/* Client Desk: every call, email, walk-in and text becomes a request with an owner, a callback
   and a history. A request can become a job without retyping anything. */
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { Btn, Card, Chip, Drawer, Empty, PageHead, Seg } from "../../../components/ui";
import { AgentSteps } from "../../../components/agent";
import { readIntake, type Intake } from "../../../logic/agri/agents";
import { TEMPLATES, TEMPLATE_ORDER, type Channel, type Region, type Req, type StaffId, type TemplateId, type Urgency } from "../../../logic/agri/model";
import { SAMPLE_CALL, at, dayIso } from "../../../logic/agri/seed";
import {
  addRequestNote, advisorLoad, advisors, assignRequest, createJob, farmerOf, fmtAgo, fmtDay, fmtWhen, isOverdue, jobOf, logRequest,
  markCalledBack, openJob, resolveRequest, setUi, staffName, toast, useAgri,
} from "../../../logic/agri/store";
import {
  AgentPanel, Area, Field, FarmerCell, FarmerSelect, G, Gly, Input, JobLink, KV, REQ_STATUS, Select, StaffAv, StaffSelect, StatusChip, Timeline, cls,
} from "./bits";

const toLocal = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "T" + p(d.getHours()) + ":" + p(d.getMinutes());
};
const fromLocal = (s: string) => (s ? new Date(s).toISOString() : null);

const VIEWS = [
  { id: "open", label: "All open" },
  { id: "new", label: "New" },
  { id: "assign", label: "Awaiting assignment" },
  { id: "callback", label: "Awaiting callback" },
  { id: "progress", label: "In progress" },
  { id: "resolved", label: "Resolved" },
];

/** The advisor with the most room, preferring the farmer's own advisor when they have room. */
function suggestAdvisor(farmerAdvisor: StaffId | null | undefined) {
  const loads = advisors().map((a) => advisorLoad(a.id)).sort((x, y) => x.utilisation - y.utilisation);
  const own = farmerAdvisor ? loads.find((l) => l.staff.id === farmerAdvisor) : undefined;
  if (own && own.verdict !== "over") return { id: own.staff.id, why: own.staff.first + " is the advisor on record and has room (" + Math.round(own.utilisation * 100) + "% booked)" };
  const best = loads[0];
  return { id: best.staff.id, why: (own ? own.staff.first + " is over capacity. " : "") + best.staff.first + " has the most room (" + Math.round(best.utilisation * 100) + "% booked)" };
}

export default function ClientDesk({ v: _v }: { v: unknown }) {
  const a = useAgri();
  const ui = a.ui.desk;
  const counts = useMemo(() => {
    const open = a.requests.filter((r) => r.status !== "resolved");
    return {
      open: open.length, new: open.filter((r) => r.status === "new").length, assign: open.filter((r) => !r.assignee).length,
      callback: open.filter((r) => r.status === "callback").length, progress: open.filter((r) => r.status === "progress").length,
      resolved: a.requests.filter((r) => r.status === "resolved").length, overdue: open.filter(isOverdue).length,
    };
  }, [a.requests]);
  const list = a.requests
    .filter((r) => ui.view === "open" ? r.status !== "resolved" : ui.view === "assign" ? r.status !== "resolved" && !r.assignee : r.status === ui.view)
    .sort((x, y) => Number(isOverdue(y)) - Number(isOverdue(x)) || (y.createdAt > x.createdAt ? 1 : -1));
  const sel = a.requests.find((r) => r.id === ui.sel) ?? list[0] ?? null;

  return (
    <div className="ui-page is-wide">
      <PageHead
        title="Client Desk"
        sub={counts.new + " new · " + counts.assign + " waiting for an advisor · " + counts.overdue + " callback" + (counts.overdue === 1 ? "" : "s") + " overdue"}
        actions={
          <>
            <Btn icon={<Gly d={G.spark} />} onClick={() => setUi("desk", { intakeOpen: true })}>Paste a conversation</Btn>
            <Btn variant="primary" icon={<Gly d={G.plus} />} onClick={() => setUi("desk", { logOpen: true })}>Log client request</Btn>
          </>
        }
      >
        <Seg label="Requests" value={ui.view} onPick={(id) => setUi("desk", { view: id, sel: null })}
          items={VIEWS.map((x) => ({ ...x, count: String((counts as Record<string, number>)[x.id] ?? 0) }))} />
      </PageHead>

      {list.length === 0 ? (
        <Card><Empty icon={<Gly d={G.check} size={18} />} title="Nothing here" sub="Requests in this queue will show up as they are logged." /></Card>
      ) : (
        <div className="ag-split">
          <div className="ag-list" role="list">
            {list.map((r, i) => {
              const f = farmerOf(r.farmerId);
              return (
                <button key={r.id} type="button" role="listitem" className={cls("ag-list-item", sel?.id === r.id && "is-on")} style={{ "--i": i } as CSSProperties}
                  onClick={() => setUi("desk", { sel: r.id })}>
                  <span className="ag-spread">
                    <b>{f?.name ?? r.newFarmer ?? "New caller"}</b>
                    {isOverdue(r) ? <Chip tone="bad" dot>Overdue</Chip> : <StatusChip map={REQ_STATUS} k={r.status} />}
                  </span>
                  <p>{r.summary}</p>
                  <span className="agr-row">
                    <StaffAv id={r.assignee} size={18} />
                    <small>{r.ref} · {r.channel} · {r.callbackDue && r.status !== "resolved" ? "callback " + fmtWhen(r.callbackDue) : fmtAgo(r.createdAt)}</small>
                    {r.urgency !== "Normal" && r.urgency !== "Low" && <Chip tone={r.urgency === "Urgent" ? "bad" : "warn"}>{r.urgency}</Chip>}
                  </span>
                </button>
              );
            })}
          </div>
          {sel && <RequestDetail key={sel.id} r={sel} />}
        </div>
      )}

      <LogRequest open={ui.logOpen} onClose={() => setUi("desk", { logOpen: false })} />
      <IntakeDrawer open={ui.intakeOpen} onClose={() => setUi("desk", { intakeOpen: false })} />
    </div>
  );
}

/* ── one request ───────────────────────────────────────────────────────── */

function RequestDetail({ r }: { r: Req }) {
  const a = useAgri();
  const f = farmerOf(r.farmerId);
  const sug = suggestAdvisor(f?.advisor);
  const [who, setWho] = useState<StaffId>(r.assignee ?? sug.id);
  const [due, setDue] = useState(toLocal(r.callbackDue ?? at(0, "17:00")));
  const [note, setNote] = useState("");
  const [called, setCalled] = useState("");
  const [tpl, setTpl] = useState<TemplateId>(r.suggestedTemplate ?? (/(tams|grant)/i.test(r.summary) ? "tams" : /(shed|planning)/i.test(r.summary) ? "planning" : /(biss|parcel)/i.test(r.summary) ? "biss" : "general"));
  const [jobOwner, setJobOwner] = useState<StaffId>(r.assignee ?? sug.id);
  const [deadline, setDeadline] = useState(dayIso(21));
  const [resolution, setResolution] = useState("");
  const job = jobOf(r.jobId);
  const farmerJobs = a.jobs.filter((j) => j.farmerId === r.farmerId && j.id !== r.jobId && j.status !== "complete").slice(0, 3);
  const pastReqs = a.requests.filter((x) => x.farmerId === r.farmerId && x.id !== r.id).slice(0, 3);
  const history = [...r.history, ...r.notes.map((n) => ({ ...n, text: "Note: " + n.text }))].sort((x, y) => (x.at < y.at ? 1 : -1));
  const open = r.status !== "resolved";

  return (
    <div className="ag-detail">
      <Card>
        <div className="ag-spread" style={{ alignItems: "flex-start" }}>
          <FarmerCell id={r.farmerId} sub={f ? undefined : r.newFarmer} />
          <StatusChip map={REQ_STATUS} k={r.status} />
        </div>
        <h3 className="ag-h3" style={{ marginTop: 14 }}>{r.summary}</h3>
        <p className="ag-p" style={{ marginTop: 6 }}>{r.detail}</p>
        <div style={{ marginTop: 14 }}>
          <KV rows={[
            ["Reference", r.ref],
            ["Came in by", r.channel + ", " + fmtWhen(r.createdAt)],
            ["Owner", staffName(r.assignee)],
            ["Callback", r.callbackDue ? <span className={isOverdue(r) ? "ag-bad" : undefined}>{fmtWhen(r.callbackDue)}{isOverdue(r) ? ", overdue" : ""}</span> : "None set"],
            ["Urgency", r.urgency],
            ["Job", job ? <JobLink job={job} /> : "Not yet"],
          ]} />
        </div>
      </Card>

      {open && (
        <Card title={r.assignee ? "Owner and callback" : "Assign an advisor"} meta={"Suggested: " + sug.why}>
          <div className="ag-form">
            <Field label="Advisor"><StaffSelect value={who} onChange={setWho} include="all" /></Field>
            <Field label="Call back by"><Input type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} /></Field>
          </div>
          <div className="agr-row" style={{ marginTop: 12 }}>
            <Btn variant="primary" size="sm" onClick={() => { assignRequest(r.id, who, fromLocal(due)); toast(r.ref + " is with " + staffName(who) + ", callback " + fmtWhen(fromLocal(due))); }}>
              {r.assignee && r.assignee !== who ? "Reassign" : r.assignee ? "Update callback" : "Assign"}
            </Btn>
          </div>
          {r.status === "callback" && (
            <div style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid var(--border)" }}>
              <Field label="Called back: what was agreed">
                <Input value={called} onChange={(e) => setCalled(e.target.value)} placeholder="Spoke to the farmer, visit booked for Tuesday" />
              </Field>
              <div className="agr-row" style={{ marginTop: 10 }}>
                <Btn size="sm" icon={<Gly d={G.phone} />} onClick={() => { markCalledBack(r.id, called); setCalled(""); toast("Callback recorded on " + r.ref); }}>Mark called back</Btn>
              </div>
            </div>
          )}
        </Card>
      )}

      {open && !r.jobId && r.farmerId && (
        <Card title="Convert to a job" meta="The request, notes and farmer come with it. Nothing is retyped.">
          <div className="ag-form">
            <Field label="Template">
              <Select value={tpl} onChange={(e) => setTpl(e.target.value as TemplateId)}>
                {TEMPLATE_ORDER.map((t) => <option key={t} value={t}>{TEMPLATES[t].label}</option>)}
              </Select>
            </Field>
            <Field label="Owner"><StaffSelect value={jobOwner} onChange={setJobOwner} /></Field>
            <Field label={TEMPLATES[tpl].deadlineLabel} help={f && f.contract.includes.includes(tpl) ? "Covered by the annual contract" : "Chargeable: billing milestones from the template"}>
              <Input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            </Field>
            <Field label="Steps">
              <span className="ag-small">{TEMPLATES[tpl].steps.length} steps, {TEMPLATES[tpl].checklist.length} documents to collect</span>
            </Field>
          </div>
          <div className="agr-row" style={{ marginTop: 12 }}>
            <Btn variant="primary" size="sm" onClick={() => { const j = createJob({ farmerId: r.farmerId!, template: tpl, owner: jobOwner, deadline, requestId: r.id }); toast("Created " + j.ref + " for " + f!.name); }}>Create job</Btn>
          </div>
        </Card>
      )}

      <Card title="Internal notes and history">
        {open && (
          <div className="agr-row" style={{ marginBottom: 14, flexWrap: "nowrap" }}>
            <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note for the office" onKeyDown={(e) => { if (e.key === "Enter" && note.trim()) { addRequestNote(r.id, note); setNote(""); } }} />
            <Btn size="sm" disabled={!note.trim()} onClick={() => { addRequestNote(r.id, note); setNote(""); }}>Add</Btn>
          </div>
        )}
        <Timeline items={history.map((h) => ({ at: fmtWhen(h.at), who: staffName(h.by), text: h.text, tone: h.text.startsWith("Note") ? "accent" : h.text.startsWith("Resolved") ? "ok" : undefined }))} />
      </Card>

      {(farmerJobs.length > 0 || pastReqs.length > 0) && (
        <Card title={"With " + (f?.name.split(" ")[0] ?? "this farmer") + " already"}>
          <div className="agr-stack">
            {farmerJobs.map((j) => (
              <button key={j.id} type="button" className="ag-milestone" style={{ cursor: "pointer", textAlign: "left", font: "inherit" }} onClick={() => openJob(j.id)}>
                <span><b>{j.title}</b><small>{j.ref} · {staffName(j.owner)}{j.deadline ? " · due " + fmtDay(j.deadline) : ""}</small></span>
                <Gly d={G.arrow} />
              </button>
            ))}
            {pastReqs.map((x) => <span key={x.id} className="ag-small">{x.ref}: {x.summary} ({REQ_STATUS[x.status][0].toLowerCase()})</span>)}
          </div>
        </Card>
      )}

      {open && (
        <Card title="Resolve">
          <div className="agr-row" style={{ flexWrap: "nowrap" }}>
            <Input value={resolution} onChange={(e) => setResolution(e.target.value)} placeholder="What was done" />
            <Btn size="sm" disabled={!resolution.trim()} onClick={() => { resolveRequest(r.id, resolution); toast(r.ref + " resolved"); }}>Resolve</Btn>
          </div>
        </Card>
      )}
      {!open && r.resolution && <Card title="Resolution"><p className="ag-p">{r.resolution}</p></Card>}
    </div>
  );
}

/* ── log a request ─────────────────────────────────────────────────────── */

function LogRequest({ open, onClose }: { open: boolean; onClose: () => void }) {
  const a = useAgri();
  const [isNew, setIsNew] = useState(false);
  const [farmerId, setFarmerId] = useState("");
  const [nf, setNf] = useState({ name: "", townland: "", region: "Gort" as Region, phone: "" });
  const [channel, setChannel] = useState<Channel>("Phone");
  const [urgency, setUrgency] = useState<Urgency>("Normal");
  const [summary, setSummary] = useState("");
  const [detail, setDetail] = useState("");
  const [assignee, setAssignee] = useState<string>("");
  const [due, setDue] = useState(toLocal(at(0, "17:00")));
  const f = farmerOf(farmerId);
  const sug = suggestAdvisor(f?.advisor);
  useEffect(() => { if (open) { setSummary(""); setDetail(""); setFarmerId(""); setIsNew(false); setAssignee(""); } }, [open]);
  const ok = summary.trim() && (isNew ? nf.name.trim() && nf.townland.trim() : farmerId);
  const recent = f ? a.comms.filter((c) => c.farmerId === f.id).slice(0, 2) : [];
  const openJobs = f ? a.jobs.filter((j) => j.farmerId === f.id && j.status !== "complete") : [];

  const save = () => {
    const r = logRequest({
      farmerId: isNew ? null : farmerId, newFarmer: isNew ? nf : undefined, channel, summary: summary.trim(), detail: detail.trim() || summary.trim(),
      urgency, assignee: (assignee || null) as StaffId | null, callbackDue: assignee ? fromLocal(due) : null, jobId: null,
    });
    setUi("desk", { sel: r.id, view: "open", logOpen: false });
    toast("Logged " + r.ref + (assignee ? ", with " + staffName(assignee as StaffId) : ""));
  };

  return (
    <Drawer open={open} onClose={onClose} title="Log client request" sub="Phone, email, meeting, walk-in or text" width={620}
      actions={<Btn variant="primary" size="sm" disabled={!ok} onClick={save}>Log request</Btn>}>
      <div className="agr-row">
        <Btn size="sm" on={!isNew} onClick={() => setIsNew(false)}>Existing client</Btn>
        <Btn size="sm" on={isNew} onClick={() => setIsNew(true)}>New client</Btn>
      </div>
      {isNew ? (
        <div className="ag-form">
          <Field label="Name"><Input value={nf.name} onChange={(e) => setNf({ ...nf, name: e.target.value })} placeholder="Ger Moloney" /></Field>
          <Field label="Phone"><Input value={nf.phone} onChange={(e) => setNf({ ...nf, phone: e.target.value })} placeholder="087 ..." /></Field>
          <Field label="Townland"><Input value={nf.townland} onChange={(e) => setNf({ ...nf, townland: e.target.value })} placeholder="Feakle, Co. Clare" /></Field>
          <Field label="Area">
            <Select value={nf.region} onChange={(e) => setNf({ ...nf, region: e.target.value as Region })}>
              {["Gort", "Loughrea", "Kinvara", "Ennis", "Clifden"].map((x) => <option key={x}>{x}</option>)}
            </Select>
          </Field>
        </div>
      ) : (
        <Field label="Farmer" help={f ? f.farm + ", " + f.townland + " · advisor " + staffName(f.advisor) + " · " + (f.contract.kind === "annual" ? "annual contract €" + f.contract.fee : "no annual contract") : "Search by name or farm"}>
          <FarmerSelect value={farmerId} onChange={setFarmerId} />
        </Field>
      )}
      {f && (openJobs.length > 0 || recent.length > 0) && (
        <div className="ag-lock">
          <div className="agr-stack" style={{ gap: 4 }}>
            <b className="ag-small" style={{ color: "var(--ink)" }}>History</b>
            {openJobs.map((j) => <span key={j.id} className="ag-small">{j.ref} {j.title}, {staffName(j.owner)}</span>)}
            {recent.map((c) => <span key={c.id} className="ag-small">{fmtDay(c.at)}: {c.summary}</span>)}
          </div>
        </div>
      )}
      <div className="ag-form">
        <Field label="Came in by">
          <Select value={channel} onChange={(e) => setChannel(e.target.value as Channel)}>{["Phone", "Email", "Meeting", "Walk-in", "Text"].map((x) => <option key={x}>{x}</option>)}</Select>
        </Field>
        <Field label="Urgency">
          <Select value={urgency} onChange={(e) => setUrgency(e.target.value as Urgency)}>{["Low", "Normal", "High", "Urgent"].map((x) => <option key={x}>{x}</option>)}</Select>
        </Field>
        <Field label="What do they need" wide><Input value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Wants help with a TAMS application for a handling unit" /></Field>
        <Field label="Detail" wide><Area value={detail} onChange={(e) => setDetail(e.target.value)} placeholder="What was said, dates mentioned, documents they have" /></Field>
        <Field label="Assign to" help={"Suggested: " + sug.why}>
          <Select value={assignee} onChange={(e) => setAssignee(e.target.value)}>
            <option value="">Leave for assignment</option>
            {a.staff.map((s) => <option key={s.id} value={s.id}>{s.name}{s.id === sug.id ? " (suggested)" : ""}</option>)}
          </Select>
        </Field>
        <Field label="Callback reminder" help={assignee ? undefined : "Set once someone owns it"}>
          <Input type="datetime-local" value={due} disabled={!assignee} onChange={(e) => setDue(e.target.value)} />
        </Field>
      </div>
    </Drawer>
  );
}

/* ── AI intake: paste a conversation, review what was read, create linked records ── */

const READ_STEPS = ["Reading the conversation", "Matching the farmer", "Choosing a template", "Checking advisor capacity", "Drafting tasks and visits"];

function IntakeDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [text, setText] = useState(SAMPLE_CALL);
  const [phase, setPhase] = useState<"paste" | "reading" | "review" | "done">("paste");
  const [step, setStep] = useState(0);
  const [it, setIt] = useState<Intake | null>(null);
  const [made, setMade] = useState<{ req: string; job: string; jobId: string; visits: number } | null>(null);
  useEffect(() => { if (open) { setPhase("paste"); setIt(null); setMade(null); setText(SAMPLE_CALL); } }, [open]);
  useEffect(() => {
    if (phase !== "reading") return;
    setStep(0);
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let n = 0;
    const t = window.setInterval(() => {
      n += 1;
      setStep(n);
      if (n >= READ_STEPS.length) { window.clearInterval(t); setIt(readIntake(text)); setPhase("review"); }
    }, reduce ? 60 : 420);
    return () => window.clearInterval(t);
  }, [phase, text]);

  const create = () => {
    if (!it || !it.farmerId) return;
    const f = farmerOf(it.farmerId)!;
    const r = logRequest({ farmerId: f.id, channel: "Phone", summary: it.summary, detail: text.split("\n").slice(3, 6).map((l) => l.replace(/^\w+:\s*/, "")).join(" "), urgency: it.urgency, assignee: it.owner, callbackDue: it.callbackDue, jobId: null, by: "agent", suggestedTemplate: it.template });
    addRequestNote(r.id, "Reviewed and created from the Client Desk Assistant's reading of the call. " + it.tasks.join(". ") + ".");
    const j = createJob({ farmerId: f.id, template: it.template, title: it.template === "planning" ? "Four-bay slatted cattle shed, planning" : undefined, owner: it.owner, deadline: dayIso(84), requestId: r.id, by: "agent", visitDays: it.visitDays.slice(0, 1), visitTime: it.visitTime });
    setMade({ req: r.ref, job: j.ref, jobId: j.id, visits: j.steps.filter((s) => s.kind === "visit").length });
    setUi("desk", { sel: r.id, view: "open" });
    setPhase("done");
  };

  const set = <K extends keyof Intake>(k: K, val: Intake[K]) => setIt((x) => (x ? { ...x, [k]: val } : x));

  return (
    <Drawer open={open} onClose={onClose} width={680} title="Paste a conversation" sub="The Client Desk Assistant reads it and proposes linked records. You review before anything is created.">
      {phase === "paste" && (
        <>
          <Field label="Call notes, an email or a transcript" help="Sample: a call from John Fahy to the office. Edit it or paste your own.">
            <Area value={text} onChange={(e) => setText(e.target.value)} style={{ minHeight: 220 }} />
          </Field>
          <div className="agr-row"><Btn variant="primary" icon={<Gly d={G.spark} />} disabled={!text.trim()} onClick={() => setPhase("reading")}>Read it</Btn></div>
        </>
      )}
      {phase === "reading" && (
        <AgentPanel agent="desk" state="working" title="Reading the call">
          <AgentSteps steps={READ_STEPS} at={Math.min(step, READ_STEPS.length - 1)} />
        </AgentPanel>
      )}
      {phase === "review" && it && (
        <>
          <AgentPanel agent="desk" state="waiting" evidence={it.evidence}
            title={it.farmerId ? farmerOf(it.farmerId)!.name + ": " + it.summary.charAt(0).toLowerCase() + it.summary.slice(1) : "I could not match " + it.farmerGuess + " to a client"}>
            {it.confidence === "high" ? "Here is what I read and why. Change anything before creating the records." : "Check the farmer before going on."}
          </AgentPanel>
          <Card title="Proposed records" meta="One request, one job with its steps, visits in the planner and a callback reminder">
            <div className="ag-form">
              <Field label="Farmer"><FarmerSelect value={it.farmerId ?? ""} onChange={(id) => set("farmerId", id || null)} /></Field>
              <Field label="Template">
                <Select value={it.template} onChange={(e) => set("template", e.target.value as TemplateId)}>
                  {TEMPLATE_ORDER.map((t) => <option key={t} value={t}>{TEMPLATES[t].label}</option>)}
                </Select>
              </Field>
              <Field label="Advisor" help={it.ownerWhy}><StaffSelect value={it.owner} onChange={(id) => set("owner", id)} /></Field>
              <Field label="Site consultation" help="Booked into the planner as the first visit">
                <Input value={it.visitLabel + ", " + it.visitTime} readOnly />
              </Field>
              <Field label="Follow-on" wide>
                <span className="ag-small">{it.followOn ? "Linked " + TEMPLATES[it.followOn].label + " opens from the job once planning is decided. The planning history stays attached." : "None"}</span>
              </Field>
            </div>
            <div className="agr-stack" style={{ marginTop: 14, gap: 6 }}>
              <b className="ag-small" style={{ color: "var(--ink)" }}>Tasks</b>
              {it.tasks.map((t, i) => <span key={i} className="agr-row ag-small"><Gly d={G.check} size={13} />{t}</span>)}
            </div>
          </Card>
          <div className="agr-row">
            <Btn variant="primary" disabled={!it.farmerId} onClick={create}>Create reviewed records</Btn>
            <Btn variant="ghost" onClick={() => setPhase("paste")}>Back to the text</Btn>
          </div>
        </>
      )}
      {phase === "done" && made && (
        <AgentPanel agent="desk" state="complete" title={"Created " + made.req + " and " + made.job}
          actions={<><Btn variant="primary" size="sm" onClick={() => { onClose(); openJob(made.jobId); }}>Open {made.job}</Btn><Btn size="sm" onClick={onClose}>Back to the desk</Btn></>}>
          The request is with {staffName(it!.owner)} with a callback today at 17:00. {made.job} has {TEMPLATES[it!.template].steps.length} steps and {made.visits} visits in the planner, starting {it!.visitLabel}. Nothing was sent to the farmer.
        </AgentPanel>
      )}
    </Drawer>
  );
}
