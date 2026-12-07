/* Time & Visits: the weekly planner, the time log, advisor capacity, expense claims and visit
   planning with the Practice Analyst's fee calculator. Everything reads and writes the shared
   agri store. Capacity is a forecast from planned work; nothing here tracks people. */
import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import LiveMap, { type MapPlace, type MapSite } from "../../../components/LiveMap";
import { Btn, Card, Check, Chip, Drawer, Empty, PageHead, SectionHead, Seg, Stat, type Tone } from "../../../components/ui";
import { BURKE_NOW, BURKE_PLAN, feeCalc, type FeeInputs } from "../../../logic/agri/agents";
import { RATES, REGIONS, type Expense, type Farmer, type Region, type StaffId, type TimeKind, type Visit } from "../../../logic/agri/model";
import { dayIso, mondayOffset } from "../../../logic/agri/seed";
import {
  EXCEL_ROWS, addExpense, addTime, advisorLoad, advisors, decideExpense, eur, eur2, farmerOf, fmtDay, fmtMins, importExcel,
  jobEconomics, jobOf, logPhone, moveVisit, noteFeeDecision, openFarmer, planVisit, completeVisit, setUi, staffOf, startTimer,
  stopTimer, toast, useAgri, type AgriState,
} from "../../../logic/agri/store";
import {
  AgentPanel, Area, Field, FarmerCell, FarmerSelect, G, Gly, Input, JobLink, KV, Select, StaffAv, StaffSelect, Who, cls,
} from "./bits";
import "../../../styles/agri-time.css";

type View = "planner" | "log" | "capacity" | "expenses" | "routes";
const VIEWS: { id: View; label: string }[] = [
  { id: "planner", label: "Weekly planner" },
  { id: "log", label: "Time log" },
  { id: "capacity", label: "Capacity" },
  { id: "expenses", label: "Expenses" },
  { id: "routes", label: "Visit planning" },
];
const KINDS: TimeKind[] = ["Office", "Site visit", "Phone", "Drafting", "Travel", "Review"];
const EXP_KINDS: Expense["kind"][] = ["Mileage", "Fees", "Printing", "Subsistence"];
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const asDate = (iso: string) => new Date(iso + "T12:00:00");
const dayHead = (iso: string) => { const d = asDate(iso); return { dow: DOW[d.getDay()], date: d.getDate() + " " + MON[d.getMonth()] }; };
const hrs = (n: number) => (Math.round(n * 10) / 10).toLocaleString("en-IE") + " h";
const pct = (n: number) => Math.round(n * 100) + "%";
const round5 = (n: number) => Math.round(n / 5) * 5;
const num = (v: string) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
const vars = (o: Record<string, string | number>) => o as CSSProperties;

/** Straight-line distance in km between two farms. */
function crowKm(a: Farmer, b: Farmer) {
  const r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}
/** Road km for one day out from Gort: nearest farm first, on to the farthest, home. */
function routeKm(farms: Farmer[]) {
  const fs = [...new Map(farms.map((f) => [f.id, f])).values()].sort((a, b) => a.km - b.km);
  if (!fs.length) return 0;
  if (fs.length === 1) return fs[0].km * 2;
  let hops = 0;
  for (let i = 1; i < fs.length; i++) hops += crowKm(fs[i - 1], fs[i]) * 1.3;
  return fs[0].km + hops + fs[fs.length - 1].km;
}

const jobsFor = (a: AgriState, farmerId: string) =>
  a.jobs.filter((j) => j.farmerId === farmerId).sort((x, y) => Number(x.status === "complete") - Number(y.status === "complete"));

function CheckRow({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <span className="tv-check">
      <Check checked={checked} onChange={onChange} label={label} />
      <span onClick={() => onChange(!checked)}>{label}</span>
    </span>
  );
}

function JobSelect({ a, farmerId, value, onChange }: { a: AgriState; farmerId: string; value: string; onChange: (id: string) => void }) {
  const list = farmerId ? jobsFor(a, farmerId) : [];
  return (
    <Select value={value} onChange={(e) => onChange(e.target.value)} disabled={!farmerId}>
      <option value="">{farmerId ? (list.length ? "No job" : "No jobs for this farmer") : "Choose a farmer first"}</option>
      {list.map((j) => <option key={j.id} value={j.id}>{j.ref} {j.title}{j.status === "complete" ? " (complete)" : ""}</option>)}
    </Select>
  );
}

/* ── page ──────────────────────────────────────────────────────────────── */

export default function TimeVisits({ v }: { v: any }) {
  void v;
  const a = useAgri();
  const view = (VIEWS.some((x) => x.id === a.ui.time.view) ? a.ui.time.view : "planner") as View;
  const staff = a.ui.time.staff;
  const [logOpen, setLogOpen] = useState(false);

  const mon = dayIso(mondayOffset), sun = dayIso(mondayOffset + 6);
  const weekVisits = a.visits.filter((x) => x.date >= mon && x.date <= sun);
  const today = a.time.filter((t) => t.date === dayIso(0)).reduce((t, e) => t + e.minutes, 0);
  const pending = a.expenses.filter((e) => e.status === "pending").length;
  const sub = [
    weekVisits.length + " visit" + (weekVisits.length === 1 ? "" : "s") + " this week",
    today ? fmtMins(today) + " logged today" : "nothing logged today yet",
    pending + " expense claim" + (pending === 1 ? "" : "s") + " waiting",
  ].join(" · ");

  return (
    <div className="ui-page is-wide tv">
      <PageHead
        title="Time & Visits"
        sub={sub}
        actions={<Btn variant="primary" icon={<Gly d={G.clock} />} onClick={() => setLogOpen(true)}>Log time</Btn>}
      >
        <Seg
          label="Time and visits views"
          value={view}
          onPick={(id) => setUi("time", { view: id })}
          items={VIEWS.map((x) => ({ id: x.id, label: x.label, count: x.id === "expenses" && pending ? pending : x.id === "planner" ? weekVisits.length : undefined }))}
        />
        {view !== "routes" && (
          <Select className="tv-staff" aria-label="Filter by staff" value={staff} onChange={(e) => setUi("time", { staff: e.target.value as StaffId | "all" })}>
            <option value="all">All staff</option>
            {a.staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
        )}
      </PageHead>

      {view === "planner" && <Planner a={a} staff={staff} />}
      {view === "log" && <TimeLog a={a} staff={staff} onAdd={() => setLogOpen(true)} />}
      {view === "capacity" && <Capacity a={a} staff={staff} />}
      {view === "expenses" && <Expenses a={a} staff={staff} />}
      {view === "routes" && <Routes a={a} />}

      {logOpen && <LogTimeDrawer a={a} onClose={() => setLogOpen(false)} />}
    </div>
  );
}

/* ── 1. weekly planner ─────────────────────────────────────────────────── */

function Planner({ a, staff }: { a: AgriState; staff: StaffId | "all" }) {
  const [week, setWeek] = useState(0);
  const [sel, setSel] = useState<string | null>(null);
  const [planning, setPlanning] = useState(false);
  const days = [0, 1, 2, 3, 4].map((i) => dayIso(mondayOffset + i + week * 7));
  const todayIso = dayIso(0);
  const rows = advisors().filter((s) => staff === "all" || s.id === staff);
  const inWeek = a.visits.filter((x) => x.date >= days[0] && x.date <= days[4] && (staff === "all" || x.staff === staff));
  const done = inWeek.filter((x) => x.status === "done").length;
  const km = inWeek.reduce((t, x) => t + x.km, 0);
  const label = week === 0 ? "This week" : week === 1 ? "Next week" : week === -1 ? "Last week" : "Week of " + dayHead(days[0]).date;

  return (
    <div className="tv-gap">
      <SectionHead
        title={label}
        meta={inWeek.length + " visits, " + done + " done, " + km.toLocaleString("en-IE") + " km round trip"}
        actions={
          <>
            <div className="tv-weeknav">
              <Btn size="sm" variant="ghost" icon={<Gly d={G.back} />} onClick={() => setWeek(week - 1)}>Previous</Btn>
              {week !== 0 && <Btn size="sm" variant="ghost" onClick={() => setWeek(0)}>This week</Btn>}
              <Btn size="sm" variant="ghost" onClick={() => setWeek(week + 1)}>Next <Gly d={G.arrow} /></Btn>
            </div>
            <Btn size="sm" icon={<Gly d={G.plus} />} onClick={() => setPlanning(true)}>Plan a visit</Btn>
          </>
        }
      />
      {rows.length === 0 ? (
        <Card><Empty icon={<Gly d={G.car} size={18} />} title="No farm visits for this person" sub="Only the advisors go out on farm visits. Pick an advisor or All staff to see the planner." /></Card>
      ) : (
        <div className="tv-scroll">
          <div className="ag-week">
            <div className="is-head is-who">Advisor</div>
            {days.map((d) => { const h = dayHead(d); return <div key={d} className={cls("is-head", d === todayIso && "is-today")}>{h.dow}<small>{d === todayIso ? "Today, " + h.date : h.date}</small></div>; })}
            {rows.map((s) => {
              const mine = inWeek.filter((x) => x.staff === s.id);
              return [
                <div key={s.id} className="is-who"><Who id={s.id} sub={mine.length ? mine.length + " visit" + (mine.length === 1 ? "" : "s") : "No visits"} /></div>,
                ...days.map((d) => {
                  const list = mine.filter((x) => x.date === d).sort((p, q) => p.start.localeCompare(q.start));
                  return (
                    <div key={s.id + d} className={cls(d === todayIso && "is-today")}>
                      {list.map((x) => {
                        const f = farmerOf(x.farmerId);
                        return (
                          <button key={x.id} type="button" className={cls("ag-visit", x.status === "done" && "is-done")} onClick={() => setSel(x.id)} title={x.purpose}>
                            <b>{f?.name ?? "Farm visit"}</b>
                            <small>{x.start} · {x.purpose}</small>
                          </button>
                        );
                      })}
                    </div>
                  );
                }),
              ];
            })}
          </div>
        </div>
      )}
      <p className="ag-faint">Click a visit to complete it or move it. Completing a visit logs the time and files the mileage claim for approval.</p>
      {sel && <VisitDrawer key={sel} a={a} id={sel} days={days} onClose={() => setSel(null)} />}
      {planning && <PlanVisitDrawer a={a} defaultDate={week === 0 ? dayIso(1) : days[0]} onClose={() => setPlanning(false)} />}
    </div>
  );
}

function VisitDrawer({ a, id, days, onClose }: { a: AgriState; id: string; days: string[]; onClose: () => void }) {
  const x = a.visits.find((y) => y.id === id);
  const f = farmerOf(x?.farmerId);
  const j = jobOf(x?.jobId);
  const [mins, setMins] = useState(String(x?.mins ?? 60));
  const [km, setKm] = useState(String(x?.km ?? 0));
  const [notes, setNotes] = useState("");
  const [billable, setBillable] = useState(j ? !j.covered : f?.contract.kind === "none");
  const [photo, setPhoto] = useState(false);
  const [who, setWho] = useState<StaffId>(x?.staff ?? "ciaran");
  const [when, setWhen] = useState(x?.date ?? dayIso(0));
  if (!x || !f) return null;
  const moveDays = [...new Set([...days, ...[0, 1, 2, 3, 4].map((i) => dayIso(mondayOffset + i + 7)), x.date])].filter((d) => d >= dayIso(0) || d === x.date).sort();

  const complete = () => {
    completeVisit(x.id, { minutes: Math.max(5, num(mins)), km: Math.max(0, num(km)), notes: notes.trim(), billable, photo });
    toast("Visit to " + f.name + " completed: " + fmtMins(Math.max(5, num(mins))) + (num(km) > 0 ? ", " + num(km) + " km claim sent for approval" : ""));
  };
  const move = () => {
    moveVisit(x.id, who, when);
    toast("Moved " + f.name + " to " + fmtDay(when) + " with " + (staffOf(who)?.first ?? "the advisor"));
  };

  return (
    <Drawer open onClose={onClose} title={f.name} sub={x.purpose} width={540}>
      <FarmerCell id={f.id} />
      <KV rows={[
        ["Advisor", staffOf(x.staff)?.name ?? "Unassigned"],
        ["When", fmtDay(x.date) + " at " + x.start + ", " + fmtMins(x.mins)],
        ["Job", j ? <JobLink job={j} /> : "Not linked to a job"],
        ["Round trip", x.km + " km, about " + eur2(Math.round(x.km * RATES.mileage * 100) / 100) + " mileage"],
        ["Status", x.status === "done" ? <Chip tone="ok" dot>Done</Chip> : <Chip tone="accent" dot>Planned</Chip>],
        ["Billing", j ? (j.covered ? "Covered by the annual contract" : "Chargeable work") : f.contract.kind === "none" ? "No contract: chargeable" : "Check with the office"],
      ]} />
      {x.status === "done" ? (
        <Card title="Visit notes">
          <p className="tv-lead">{x.notes || "No notes were added when this visit was completed."}</p>
        </Card>
      ) : (
        <>
          <Card title="Complete visit" meta="Logs the time, files the mileage claim for approval and adds the photo to the job">
            <div className="ag-form">
              <Field label="Minutes on farm"><Input type="number" min={5} step={5} value={mins} onChange={(e) => setMins(e.target.value)} /></Field>
              <Field label="Km round trip" help={"From the farm address: " + f.km + " km each way"}><Input type="number" min={0} value={km} onChange={(e) => setKm(e.target.value)} /></Field>
              <Field label="Notes" wide><Area value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="What was agreed on the farm" /></Field>
              <div className="tv-checks">
                <CheckRow checked={billable} onChange={setBillable} label="Billable time" />
                <CheckRow checked={photo} onChange={setPhoto} label="Photo captured" />
              </div>
            </div>
            <div className="tv-foot">
              <span className="ag-faint">Mileage at {eur2(RATES.mileage)}/km (illustrative)</span>
              <Btn variant="primary" icon={<Gly d={G.check} />} onClick={complete}>Complete visit</Btn>
            </div>
          </Card>
          <Card title="Move to" meta="Another day or another advisor">
            <div className="ag-form">
              <Field label="Advisor"><StaffSelect value={who} onChange={setWho} /></Field>
              <Field label="Day">
                <Select value={when} onChange={(e) => setWhen(e.target.value)}>
                  {moveDays.map((d) => { const h = dayHead(d); return <option key={d} value={d}>{h.dow} {h.date}</option>; })}
                </Select>
              </Field>
            </div>
            <div className="tv-foot">
              <span />
              <Btn onClick={move} disabled={who === x.staff && when === x.date}>Move visit</Btn>
            </div>
          </Card>
        </>
      )}
    </Drawer>
  );
}

function PlanVisitDrawer({ a, defaultDate, onClose }: { a: AgriState; defaultDate: string; onClose: () => void }) {
  const [farmerId, setFarmerId] = useState("");
  const [who, setWho] = useState<StaffId | "">("");
  const [date, setDate] = useState(defaultDate);
  const [start, setStart] = useState("10:00");
  const [mins, setMins] = useState("60");
  const [purpose, setPurpose] = useState("");
  const [jobId, setJobId] = useState("");
  const f = farmerOf(farmerId);
  const advisor: StaffId | "" = who || (f?.advisor && staffOf(f.advisor)?.kind === "advisor" ? f.advisor : "");
  const ok = !!f && !!advisor && !!date && !!purpose.trim();
  const save = () => {
    if (!f || !advisor) return;
    planVisit({ farmerId: f.id, jobId: jobId || null, staff: advisor, date, start, mins: Math.max(15, num(mins)), purpose: purpose.trim() });
    toast("Planned " + f.name + " for " + (staffOf(advisor)?.first ?? "") + " on " + fmtDay(date));
    onClose();
  };
  return (
    <Drawer open onClose={onClose} title="Plan a visit" sub="Goes on the advisor's planner and the job" width={520}>
      <div className="ag-form">
        <Field label="Farmer" wide><FarmerSelect value={farmerId} onChange={(id) => { setFarmerId(id); setJobId(""); }} /></Field>
        <Field label="Advisor" help={f?.advisor ? "Advisor on record: " + (staffOf(f.advisor)?.first ?? "") : undefined}>
          <Select value={advisor} onChange={(e) => setWho(e.target.value as StaffId)}>
            <option value="">Choose an advisor</option>
            {advisors().map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
        </Field>
        <Field label="Linked job" help="Optional"><JobSelect a={a} farmerId={farmerId} value={jobId} onChange={setJobId} /></Field>
        <Field label="Date"><Input type="date" value={date} min={dayIso(0)} onChange={(e) => setDate(e.target.value)} /></Field>
        <Field label="Start"><Input type="time" value={start} onChange={(e) => setStart(e.target.value)} /></Field>
        <Field label="Minutes on farm"><Input type="number" min={15} step={15} value={mins} onChange={(e) => setMins(e.target.value)} /></Field>
        <Field label="Round trip" help="From the farm address on file">
          <Input readOnly value={f ? f.km * 2 + " km" : ""} placeholder="Choose a farmer" />
        </Field>
        <Field label="Purpose" wide><Input value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="Site survey, scorecard walk, accounts sign-off" /></Field>
      </div>
      <div className="tv-foot">
        <span className="ag-faint">{ok ? "" : "Farmer, advisor, date and purpose are needed"}</span>
        <Btn variant="primary" disabled={!ok} onClick={save}>Plan visit</Btn>
      </div>
    </Drawer>
  );
}

/* ── 2. time log ───────────────────────────────────────────────────────── */

const fmtClock = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, "0")).join(":");
};
/** What stopTimer will record for a run of this length (the demo counts short runs generously). */
const timerLogs = (ms: number) => Math.min(240, Math.max(15, Math.round(ms / 60000) * 60 || Math.round(ms / 1000)));

function TimerCard({ a }: { a: AgriState }) {
  const t = a.timer;
  const [now, setNow] = useState(Date.now());
  const [who, setWho] = useState<StaffId>(a.roleStaff);
  const [farmerId, setFarmerId] = useState("");
  const [jobId, setJobId] = useState("");
  const [kind, setKind] = useState<TimeKind>("Office");
  const [note, setNote] = useState("");
  const runJob = jobOf(t?.jobId);
  const runFarmer = farmerOf(t?.farmerId);
  const [billable, setBillable] = useState<boolean | null>(null);

  useEffect(() => {
    if (!t) return;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [t]);

  if (t) {
    const ms = now - t.started;
    const bill = billable ?? (runJob ? !runJob.covered : runFarmer?.contract.kind === "none");
    return (
      <Card title="Timer running" meta={(staffOf(t.staff)?.name ?? "") + ", " + t.kind.toLowerCase()}>
        <div className="tv-gap">
          <div className="tv-timer"><span className="tv-live" aria-hidden="true" /><b aria-live="off">{fmtClock(ms)}</b><span className="ag-faint">logs as {fmtMins(timerLogs(ms))} (demo timer)</span></div>
          <KV rows={[["Farmer", runFarmer ? runFarmer.name : "Practice time"], ["Job", runJob ? <JobLink job={runJob} /> : "No job"]]} />
          <Field label="Note"><Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="What the time was for" /></Field>
          <div className="tv-foot">
            <CheckRow checked={bill} onChange={setBillable} label="Billable" />
            <Btn variant="primary" icon={<Gly d={G.stop} />} onClick={() => {
              const e = stopTimer(bill, note.trim() || undefined);
              setNote(""); setBillable(null);
              if (e) toast("Logged " + fmtMins(e.minutes) + (runFarmer ? " for " + runFarmer.name : ""));
            }}>Stop and log</Btn>
          </div>
        </div>
      </Card>
    );
  }
  return (
    <Card title="Timer" meta="Start it when you pick up a job, stop it when you put it down">
      <div className="ag-form">
        <Field label="Who"><StaffSelect include="all" value={who} onChange={setWho} /></Field>
        <Field label="Kind of work">
          <Select value={kind} onChange={(e) => setKind(e.target.value as TimeKind)}>{KINDS.map((k) => <option key={k}>{k}</option>)}</Select>
        </Field>
        <Field label="Farmer" help="Leave empty for practice time"><FarmerSelect value={farmerId} onChange={(id) => { setFarmerId(id); setJobId(""); }} /></Field>
        <Field label="Job"><JobSelect a={a} farmerId={farmerId} value={jobId} onChange={setJobId} /></Field>
      </div>
      <div className="tv-foot">
        <span />
        <Btn variant="primary" icon={<Gly d={G.play} />} onClick={() => { startTimer(who, farmerId || null, jobId || null, kind); toast("Timer started for " + (staffOf(who)?.first ?? "")); }}>Start timer</Btn>
      </div>
    </Card>
  );
}

function PhoneCard({ a }: { a: AgriState }) {
  const [who, setWho] = useState<StaffId>(a.roleStaff);
  const [farmerId, setFarmerId] = useState("");
  const [mins, setMins] = useState("10");
  const [note, setNote] = useState("");
  const [billable, setBillable] = useState(false);
  const ok = !!farmerId && num(mins) > 0 && !!note.trim();
  return (
    <Card title="Phone log" meta="A call with a farmer: logs the time and the call on their record">
      <div className="ag-form">
        <Field label="Who"><StaffSelect include="all" value={who} onChange={setWho} /></Field>
        <Field label="Minutes"><Input type="number" min={1} value={mins} onChange={(e) => setMins(e.target.value)} /></Field>
        <Field label="Farmer" wide><FarmerSelect value={farmerId} onChange={(id) => { setFarmerId(id); setBillable(farmerOf(id)?.contract.kind === "none"); }} /></Field>
        <Field label="What the call was about" wide><Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Entitlements question on the land sale" /></Field>
      </div>
      <div className="tv-foot">
        <CheckRow checked={billable} onChange={setBillable} label="Billable" />
        <Btn variant="primary" icon={<Gly d={G.phone} />} disabled={!ok} onClick={() => {
          logPhone(who, farmerId, Math.round(num(mins)), note.trim(), billable);
          toast("Logged a " + fmtMins(Math.round(num(mins))) + " call with " + (farmerOf(farmerId)?.name ?? "the farmer"));
          setNote(""); setFarmerId(""); setMins("10"); setBillable(false);
        }}>Log call</Btn>
      </div>
    </Card>
  );
}

function LogTimeDrawer({ a, onClose }: { a: AgriState; onClose: () => void }) {
  const [who, setWho] = useState<StaffId>(a.roleStaff);
  const [date, setDate] = useState(dayIso(0));
  const [farmerId, setFarmerId] = useState("");
  const [jobId, setJobId] = useState("");
  const [kind, setKind] = useState<TimeKind>("Office");
  const [mins, setMins] = useState("30");
  const [note, setNote] = useState("");
  const [bill, setBill] = useState<boolean | null>(null);
  const j = jobOf(jobId);
  const f = farmerOf(farmerId);
  const billable = bill ?? (j ? !j.covered : f?.contract.kind === "none");
  const ok = num(mins) > 0 && !!date;
  const save = () => {
    const m = Math.round(num(mins));
    addTime({ staff: who, farmerId: farmerId || null, jobId: jobId || null, minutes: m, kind, billable, note: note.trim() || kind + " work", source: "Manual", date });
    toast("Logged " + fmtMins(m) + (f ? " for " + f.name : " of practice time"));
    onClose();
  };
  return (
    <Drawer open onClose={onClose} title="Log time" sub="A manual entry, for work done without the timer" width={520}>
      <div className="ag-form">
        <Field label="Who"><StaffSelect include="all" value={who} onChange={setWho} /></Field>
        <Field label="Date"><Input type="date" value={date} max={dayIso(0)} onChange={(e) => setDate(e.target.value)} /></Field>
        <Field label="Farmer" help="Leave empty for practice time"><FarmerSelect value={farmerId} onChange={(id) => { setFarmerId(id); setJobId(""); setBill(null); }} /></Field>
        <Field label="Job"><JobSelect a={a} farmerId={farmerId} value={jobId} onChange={(id) => { setJobId(id); setBill(null); }} /></Field>
        <Field label="Kind of work">
          <Select value={kind} onChange={(e) => setKind(e.target.value as TimeKind)}>{KINDS.map((k) => <option key={k}>{k}</option>)}</Select>
        </Field>
        <Field label="Minutes"><Input type="number" min={5} step={5} value={mins} onChange={(e) => setMins(e.target.value)} /></Field>
        <Field label="Note" wide><Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Drafted the scorecard summary" /></Field>
        <div className="tv-checks">
          <CheckRow checked={billable} onChange={setBill} label="Billable" />
          {j && <span className="ag-faint">{j.covered ? "This job is covered by the annual contract" : "This job is chargeable"}</span>}
        </div>
      </div>
      <div className="tv-foot">
        <span />
        <Btn variant="primary" disabled={!ok} onClick={save}>Log time</Btn>
      </div>
    </Drawer>
  );
}

function TimeLog({ a, staff, onAdd }: { a: AgriState; staff: StaffId | "all"; onAdd: () => void }) {
  const mon = dayIso(mondayOffset), sun = dayIso(mondayOffset + 6);
  const mine = a.time.filter((t) => staff === "all" || t.staff === staff);
  const week = mine.filter((t) => t.date >= mon && t.date <= sun);
  const total = week.reduce((t, e) => t + e.minutes, 0);
  const bill = week.filter((t) => t.billable).reduce((t, e) => t + e.minutes, 0);
  const recent = [...mine].sort((x, y) => y.date.localeCompare(x.date)).slice(0, 30);

  // Attributable cost per farmer over the last 30 days: time at staff cost rate plus approved mileage.
  const cost = useMemo(() => {
    const since = dayIso(-30);
    const by = new Map<string, { mins: number; labour: number; mileage: number }>();
    a.time.filter((t) => t.farmerId && t.date >= since).forEach((t) => {
      const r = by.get(t.farmerId!) ?? { mins: 0, labour: 0, mileage: 0 };
      r.mins += t.minutes;
      r.labour += t.minutes / 60 * (a.staff.find((s) => s.id === t.staff)?.costRate ?? 50);
      by.set(t.farmerId!, r);
    });
    a.expenses.filter((e) => e.farmerId && e.kind === "Mileage" && e.status === "approved" && e.date >= since).forEach((e) => {
      const r = by.get(e.farmerId!) ?? { mins: 0, labour: 0, mileage: 0 };
      r.mileage += e.amount;
      by.set(e.farmerId!, r);
    });
    return [...by.entries()].map(([id, r]) => ({ id, ...r, total: r.labour + r.mileage })).sort((x, y) => y.total - x.total).slice(0, 6);
  }, [a.time, a.expenses, a.staff]);

  return (
    <div className="tv-gap">
      <div className="ui-grid is-2">
        <TimerCard a={a} />
        <PhoneCard a={a} />
      </div>

      <Card title="This week" meta={staff === "all" ? "Everyone" : staffOf(staff)?.name}>
        <div className="tv-stats">
          <Stat label="Hours logged" value={hrs(total / 60)} note={week.length + " entries"} />
          <Stat label="Billable hours" value={hrs(bill / 60)} />
          <Stat label="Billable share" value={total ? pct(bill / total) : "0%"} note="Most annual-contract work is covered, not billed" />
          <Stat label="Site visits" value={week.filter((t) => t.kind === "Site visit").length} note="Logged as time" />
        </div>
      </Card>

      <Card pad={false} title="Recent entries" meta={recent.length ? "Latest " + recent.length + ", newest first" : undefined} actions={<Btn size="sm" icon={<Gly d={G.plus} />} onClick={onAdd}>Add an entry</Btn>}>
        {recent.length === 0 ? (
          <Empty icon={<Gly d={G.clock} size={18} />} title="No time logged yet" sub="Start the timer, log a call or add an entry by hand." />
        ) : (
          <div className="ui-table" style={vars({ "--cols": "84px minmax(130px,1fr) minmax(130px,1.1fr) 76px 90px 70px 86px 84px" })}>
            <div className="ui-tr is-head">
              <span>Date</span><span>Who</span><span>Farmer</span><span>Job</span><span>Kind</span><span className="ui-td is-num">Time</span><span>Billing</span><span>Source</span>
            </div>
            {recent.map((t, i) => {
              const f = farmerOf(t.farmerId); const j = jobOf(t.jobId);
              return (
                <div key={t.id} className="ui-tr" style={vars({ "--i": Math.min(i, 12) })} title={t.note}>
                  <span className="ui-td">{fmtDay(t.date)}</span>
                  <span className="ui-td"><span className="agr-row"><StaffAv id={t.staff} size={22} />{staffOf(t.staff)?.first}</span></span>
                  <span className="ui-td">{f ? <button type="button" className="ag-link" onClick={() => openFarmer(f.id, "time")}>{f.name}</button> : <span className="ag-faint">Practice</span>}</span>
                  <span className="ui-td">{j ? <JobLink job={j} /> : <span className="ag-faint">None</span>}</span>
                  <span className="ui-td">{t.kind}</span>
                  <span className="ui-td is-num">{fmtMins(t.minutes)}</span>
                  <span className="ui-td">{t.invoiceId ? <Chip tone="ok">Invoiced</Chip> : t.billable ? <Chip tone="accent">Billable</Chip> : <Chip>Covered</Chip>}</span>
                  <span className="ui-td ag-faint">{t.source}</span>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Card pad={false} title="Cost to serve, last 30 days" meta="Staff time at cost rate plus approved mileage. An estimate for pricing, not a charge.">
        {cost.length === 0 ? (
          <Empty title="No client time in the last 30 days" />
        ) : (
          <div className="ui-table" style={vars({ "--cols": "minmax(180px,1.6fr) 80px 90px 90px 100px" })}>
            <div className="ui-tr is-head"><span>Farmer</span><span className="ui-td is-num">Hours</span><span className="ui-td is-num">Labour</span><span className="ui-td is-num">Mileage</span><span className="ui-td is-num">Total</span></div>
            {cost.map((r, i) => (
              <div key={r.id} className="ui-tr" style={vars({ "--i": i })}>
                <span className="ui-td"><FarmerCell id={r.id} /></span>
                <span className="ui-td is-num">{hrs(r.mins / 60)}</span>
                <span className="ui-td is-num">{eur(r.labour)}</span>
                <span className="ui-td is-num">{eur(r.mileage)}</span>
                <span className="ui-td is-num">{eur(r.total)}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

/* ── 3. capacity ───────────────────────────────────────────────────────── */

const VERDICT: Record<"room" | "full" | "over", [string, Tone]> = { room: ["Has room", "ok"], full: ["Nearly full", "warn"], over: ["Over capacity", "bad"] };

function Capacity({ a, staff }: { a: AgriState; staff: StaffId | "all" }) {
  const horizon = dayIso(28);
  const loads = advisors().filter((s) => staff === "all" || s.id === staff).map((s) => {
    const l = advisorLoad(s.id, a);
    const visitHours = a.visits.filter((x) => x.staff === s.id && x.status === "planned" && x.date <= horizon).reduce((t, x) => t + x.mins / 60, 0);
    return { ...l, visitHours, jobHours: Math.max(0, l.forecast - visitHours - l.travelHours) };
  });
  const scale = Math.max(...loads.map((l) => Math.max(l.available * 1.3, l.forecast * 1.05)), 1);
  const team = loads.reduce((t, l) => ({ f: t.f + l.forecast, av: t.av + l.available, room: t.room + l.headroomClients }), { f: 0, av: 0, room: 0 });

  if (!loads.length) {
    return <Card><Empty icon={<Gly d={G.user} size={18} />} title="Capacity is for the advisors" sub="The office and finance roles have no farm caseload to forecast. Pick an advisor or All staff." /></Card>;
  }
  return (
    <div className="tv-gap">
      <Card>
        <div className="tv-stats">
          <Stat label="Forecast, next four weeks" value={hrs(team.f)} />
          <Stat label="Available" value={hrs(team.av)} note="Productive hours for client work" />
          <Stat label="Utilisation" value={pct(team.f / team.av)} tone={team.f / team.av > 1 ? "bad" : team.f / team.av > 0.85 ? "warn" : undefined} />
          <Stat label="Room for" value={team.room + " clients"} note="Annual clients, about 9 h a year each" />
        </div>
      </Card>

      <Card title="Advisor load" meta="Next four weeks" actions={
        <div className="tv-legend" aria-label="Legend">
          <span><i className="is-jobs" />Jobs and routine admin</span>
          <span><i className="is-visits" />Planned visits</span>
          <span><i className="is-travel" />Travel</span>
          <span><i className="is-mark" />Available hours</span>
        </div>
      }>
        <div className="ag-cap">
          {loads.map((l, i) => {
            const [label, tone] = VERDICT[l.verdict];
            const j = l.jobHours, vh = j + l.visitHours, tr = vh + l.travelHours;
            return (
              <div key={l.staff.id} className="tv-cap-item" style={vars({ "--i": i })}>
                <div className="ag-cap-row">
                  <Who id={l.staff.id} sub={l.staff.base} />
                  <div className="ag-cap-bar" role="img" aria-label={l.staff.first + ": " + hrs(l.forecast) + " forecast against " + hrs(l.available) + " available"}>
                    <i className="is-travel" style={{ transform: "scaleX(" + tr / scale + ")" }} />
                    <i className="is-visits" style={{ transform: "scaleX(" + vh / scale + ")" }} />
                    <i className="is-jobs" style={{ transform: "scaleX(" + j / scale + ")" }} />
                    <b style={{ left: (l.available / scale) * 100 + "%" }} />
                  </div>
                  <div className="tv-cap-num">
                    <b>{pct(l.utilisation)}</b>
                    <small>{Math.round(l.forecast)} of {l.available} h</small>
                  </div>
                </div>
                <div className="agr-row">
                  <Chip tone={tone} dot>{label}</Chip>
                  <span className="ag-small">{l.openJobs} open jobs, {l.clients} clients, {l.visits} visits planned ({hrs(l.visitHours)} on farm, {hrs(l.travelHours)} driving)</span>
                  <span className="ag-small">{l.headroomClients ? "Room for about " + l.headroomClients + " more annual clients" : "No room for new annual clients"}</span>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <p className="tv-lead">
        Forecast is the hours left on each advisor's open jobs, plus planned visits, the driving to them and six hours a week of calls, email and admin, over the next four weeks, against the productive hours they have for client work.
        It is built from planned work, not monitoring: Pulse does not track activity, keystrokes or location.
      </p>
    </div>
  );
}

/* ── 4. expenses ───────────────────────────────────────────────────────── */

function Expenses({ a, staff }: { a: AgriState; staff: StaffId | "all" }) {
  const mine = a.expenses.filter((e) => staff === "all" || e.staff === staff);
  const pending = mine.filter((e) => e.status === "pending").sort((x, y) => x.date.localeCompare(y.date));
  const decided = mine.filter((e) => e.status !== "pending").sort((x, y) => y.date.localeCompare(x.date)).slice(0, 20);
  const pendTotal = pending.reduce((t, e) => t + e.amount, 0);
  const cols = "84px minmax(110px,.9fr) minmax(150px,1.2fr) minmax(170px,1.6fr) 90px 170px";

  return (
    <div className="tv-gap">
      <Card pad={false} title="Waiting for approval" meta={pending.length ? pending.length + " claims, " + eur2(Math.round(pendTotal * 100) / 100) : "Nothing waiting"}>
        {pending.length === 0 ? (
          <Empty icon={<Gly d={G.check} size={18} />} title="All claims decided" sub="New mileage from completed visits and the monthly spreadsheet lands here." />
        ) : (
          <div className="ui-table" style={vars({ "--cols": cols })}>
            <div className="ui-tr is-head"><span>Date</span><span>Who</span><span>Farmer</span><span>Claim</span><span className="ui-td is-num">Amount</span><span /></div>
            {pending.map((e, i) => (
              <div key={e.id} className="ui-tr" style={vars({ "--i": i })}>
                <span className="ui-td">{fmtDay(e.date)}</span>
                <span className="ui-td"><span className="agr-row"><StaffAv id={e.staff} size={22} />{staffOf(e.staff)?.first}</span></span>
                <span className="ui-td">{e.farmerId ? <FarmerCell id={e.farmerId} /> : <span className="ag-faint">Practice</span>}</span>
                <span className="ui-td" title={e.note}>{e.kind}{e.km ? ", " + e.km + " km" : ""}<br /><small className="ag-faint">{e.note} ({e.source})</small></span>
                <span className="ui-td is-num">{eur2(e.amount)}</span>
                <span className="ui-td is-end">
                  <span className="agr-row">
                    <Btn size="sm" variant="ghost" onClick={() => { decideExpense(e.id, false); toast("Rejected " + (staffOf(e.staff)?.first ?? "") + "'s " + e.kind.toLowerCase() + " claim"); }}>Reject</Btn>
                    <Btn size="sm" variant="primary" onClick={() => { decideExpense(e.id, true); toast("Approved " + eur2(e.amount) + " for " + (staffOf(e.staff)?.first ?? "")); }}>Approve</Btn>
                  </span>
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>

      <div className="ui-grid is-2">
        <ExcelCard a={a} />
        <AddExpenseCard a={a} />
      </div>

      <Card pad={false} title="Decided" meta="Approved and rejected claims, newest first">
        {decided.length === 0 ? (
          <Empty title="No decided claims yet" />
        ) : (
          <div className="ui-table" style={vars({ "--cols": "84px minmax(110px,.9fr) minmax(150px,1.2fr) minmax(170px,1.6fr) 90px 150px" })}>
            <div className="ui-tr is-head"><span>Date</span><span>Who</span><span>Farmer</span><span>Claim</span><span className="ui-td is-num">Amount</span><span>Decision</span></div>
            {decided.map((e, i) => (
              <div key={e.id} className="ui-tr" style={vars({ "--i": Math.min(i, 12) })}>
                <span className="ui-td">{fmtDay(e.date)}</span>
                <span className="ui-td"><span className="agr-row"><StaffAv id={e.staff} size={22} />{staffOf(e.staff)?.first}</span></span>
                <span className="ui-td">{e.farmerId ? farmerOf(e.farmerId)?.name : <span className="ag-faint">Practice</span>}</span>
                <span className="ui-td" title={e.note}>{e.kind}{e.km ? ", " + e.km + " km" : ""}: {e.note}</span>
                <span className="ui-td is-num">{eur2(e.amount)}</span>
                <span className="ui-td"><span className="agr-row">{e.status === "approved" ? <Chip tone="ok">Approved</Chip> : <Chip tone="bad">Rejected</Chip>}{e.decidedBy && <span className="ag-faint">{staffOf(e.decidedBy)?.first}</span>}</span></span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

function ExcelCard({ a }: { a: AgriState }) {
  const rows = EXCEL_ROWS.map((r) => ({ r, have: a.expenses.some((e) => e.note === r.note && e.date === r.date) }));
  const fresh = rows.filter((x) => !x.have).length;
  return (
    <Card title="Mileage December.xlsx" meta="The advisors' mileage spreadsheet. Imported rows wait for approval like any claim." actions={
      <Btn size="sm" icon={<Gly d={G.doc} />} onClick={() => { const n = importExcel(); toast(n ? "Imported " + n + " rows" : "Nothing new"); }}>Import Mileage December.xlsx</Btn>
    }>
      <div className="ui-table" style={vars({ "--cols": "70px 70px minmax(0,1fr) 60px 64px" })}>
        <div className="ui-tr is-head"><span>Date</span><span>Who</span><span>Trip</span><span className="ui-td is-num">Km</span><span className="ui-td is-num">€</span></div>
        {rows.map(({ r, have }, i) => (
          <div key={i} className="ui-tr" style={vars({ "--i": i })}>
            <span className="ui-td">{fmtDay(r.date)}</span>
            <span className="ui-td">{staffOf(r.staff)?.first}</span>
            <span className="ui-td" title={r.note}>{r.note}{have && <span className="ag-faint"> (in Pulse)</span>}</span>
            <span className="ui-td is-num">{r.km}</span>
            <span className="ui-td is-num">{eur2(r.amount)}</span>
          </div>
        ))}
      </div>
      <p className="ag-faint" style={{ margin: "10px 0 0" }}>{fresh ? fresh + " new row" + (fresh === 1 ? "" : "s") + " to import. Rows already in Pulse are skipped." : "Every row is already in Pulse."}</p>
    </Card>
  );
}

function AddExpenseCard({ a }: { a: AgriState }) {
  const [who, setWho] = useState<StaffId>(a.roleStaff);
  const [kind, setKind] = useState<Expense["kind"]>("Mileage");
  const [farmerId, setFarmerId] = useState("");
  const [jobId, setJobId] = useState("");
  const [km, setKm] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(dayIso(0));
  const mileage = kind === "Mileage";
  const value = mileage ? Math.round(num(km) * RATES.mileage * 100) / 100 : Math.round(num(amount) * 100) / 100;
  const ok = value > 0 && !!note.trim() && !!date;
  const save = () => {
    addExpense({ staff: who, farmerId: farmerId || null, jobId: jobId || null, kind, km: mileage ? Math.round(num(km)) : undefined, amount: value, note: note.trim(), source: "Pulse", date });
    toast("Claim for " + eur2(value) + " sent for approval");
    setKm(""); setAmount(""); setNote(""); setFarmerId(""); setJobId("");
  };
  return (
    <Card title="Add a claim" meta={"Mileage at " + eur2(RATES.mileage) + "/km (illustrative rate)"}>
      <div className="ag-form">
        <Field label="Who"><StaffSelect include="all" value={who} onChange={setWho} /></Field>
        <Field label="Kind">
          <Select value={kind} onChange={(e) => setKind(e.target.value as Expense["kind"])}>{EXP_KINDS.map((k) => <option key={k}>{k}</option>)}</Select>
        </Field>
        <Field label="Farmer" help="Optional"><FarmerSelect value={farmerId} onChange={(id) => { setFarmerId(id); setJobId(""); }} /></Field>
        <Field label="Job" help="Optional"><JobSelect a={a} farmerId={farmerId} value={jobId} onChange={setJobId} /></Field>
        {mileage ? (
          <Field label="Km driven" help={num(km) > 0 ? num(km) + " km at " + eur2(RATES.mileage) + " = " + eur2(value) : "The amount is worked out from the km"}>
            <Input type="number" min={0} value={km} onChange={(e) => setKm(e.target.value)} placeholder="0" />
          </Field>
        ) : (
          <Field label="Amount (€)"><Input type="number" min={0} step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" /></Field>
        )}
        <Field label="Date"><Input type="date" value={date} max={dayIso(0)} onChange={(e) => setDate(e.target.value)} /></Field>
        <Field label="Note" wide><Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Gort to Crusheen and back" /></Field>
      </div>
      <div className="tv-foot">
        <span className="ag-faint">{value > 0 ? eur2(value) + " goes to David for approval" : ""}</span>
        <Btn variant="primary" disabled={!ok} onClick={save}>Submit claim</Btn>
      </div>
    </Card>
  );
}

/* ── 5. visit planning and the Practice Analyst ────────────────────────── */

interface Pairing { region: Region; visits: Visit[]; day: string; staff: StaffId; saves: number }

function pairingFor(region: Region, list: Visit[], a: AgriState): Pairing | null {
  const dates = [...new Set(list.map((x) => x.date))].sort();
  if (dates.length < 2) return null;
  const farm = (x: Visit) => a.farmers.find((f) => f.id === x.farmerId)!;
  const separate = dates.reduce((t, d) => t + routeKm(list.filter((x) => x.date === d).map(farm)), 0);
  const together = routeKm(list.map(farm));
  const saves = round5(separate - together);
  if (saves < 10) return null;
  const anchor = list.filter((x) => x.date === dates[0]).sort((p, q) => p.start.localeCompare(q.start))[0];
  return { region, visits: list, day: dates[0], staff: anchor.staff, saves };
}

function Routes({ a }: { a: AgriState }) {
  const [active, setActive] = useState<string | null>(null);
  const from = dayIso(0), to = dayIso(14);
  const planned = a.visits.filter((x) => x.status === "planned" && x.date >= from && x.date <= to).sort((p, q) => (p.date + p.start).localeCompare(q.date + q.start));
  const byRegion = REGIONS.map((r) => {
    const list = planned.filter((x) => farmerOf(x.farmerId)?.region === r.id);
    return { r, list, pair: pairingFor(r.id, list, a) };
  });
  const places: MapPlace[] = REGIONS.map((r) => {
    const n = byRegion.find((x) => x.r.id === r.id)?.list.length ?? 0;
    return { key: r.id, name: r.id === "Gort" ? "Gort office" : r.id, at: [r.lat, r.lng], color: r.id === "Gort" || n ? "var(--accent)" : "var(--dim)", count: n };
  });
  const sites: MapSite[] = planned.flatMap((x) => { const f = farmerOf(x.farmerId); return f ? [{ name: f.name, at: [f.lat, f.lng] as [number, number], place: f.region, van: false }] : []; });

  const combine = (p: Pairing) => {
    const moves = p.visits.filter((x) => x.date !== p.day || x.staff !== p.staff);
    moves.forEach((x) => moveVisit(x.id, p.staff, p.day));
    toast("Moved " + moves.length + " " + p.region + " visit" + (moves.length === 1 ? "" : "s") + " to " + fmtDay(p.day) + " with " + (staffOf(p.staff)?.first ?? "") + ". Saves about " + p.saves + " km");
  };

  return (
    <div className="tv-gap">
      <SectionHead title="Next two weeks by area" meta={planned.length + " planned visits. Planned from the farm addresses on file. No live GPS."} />
      <div className="tv-map">
        <LiveMap label="Planned farm visits by area, next two weeks" places={places} sites={sites} active={active} onActive={setActive} height={300} />
      </div>
      <div className="tv-regions">
        {byRegion.map(({ r, list, pair }, i) => (
          <section
            key={r.id}
            className={cls("ag-region tv-region", active === r.id && "is-on")}
            style={vars({ "--i": i })}
            onClick={() => setActive(active === r.id ? null : r.id)}
          >
            <div className="ag-spread">
              <h4>{r.id}</h4>
              <Chip tone={list.length ? "accent" : "neutral"}>{list.length} visit{list.length === 1 ? "" : "s"}</Chip>
            </div>
            <span className="ag-faint">{r.km ? "About " + r.km + " km from the Gort office" : "Home patch, around the Gort office"}</span>
            {list.length === 0 ? (
              <span className="ag-small">No visits planned here in the next two weeks.</span>
            ) : (
              <div>
                {list.map((x) => {
                  const f = farmerOf(x.farmerId);
                  return (
                    <div key={x.id} className="tv-stop">
                      <StaffAv id={x.staff} size={24} />
                      <div>
                        <b>{f?.name}</b>
                        <small>{fmtDay(x.date)} {x.start}, {x.purpose}</small>
                      </div>
                      <span className="ag-num ag-faint">{x.km} km</span>
                    </div>
                  );
                })}
              </div>
            )}
            {pair && (
              <div className="tv-pair" onClick={(e) => e.stopPropagation()}>
                <p>
                  {pair.visits.length} {r.id} visits on {new Set(pair.visits.map((x) => x.date)).size} different days.
                  Combine on {fmtDay(pair.day)} with {staffOf(pair.staff)?.first}: saves about {pair.saves} km.
                </p>
                <div><Btn size="sm" variant="primary" onClick={() => combine(pair)}>Combine on {fmtDay(pair.day)}</Btn></div>
              </div>
            )}
          </section>
        ))}
      </div>
      <p className="ag-faint">Distances are road estimates from the farm addresses on file. Pulse has no live location for anyone.</p>

      <BurkeAnalyst a={a} />
    </div>
  );
}

function Econ({ label, value, note, tone }: { label: string; value: ReactNode; note?: ReactNode; tone?: Tone }) {
  return <Stat label={label} value={value} note={note} tone={tone} />;
}

function BurkeAnalyst({ a }: { a: AgriState }) {
  const now = feeCalc(BURKE_NOW);
  const rec = jobEconomics("j-burke-acres", a);
  const job = jobOf("j-burke-acres");
  const burke = a.farmers.find((f) => f.id === "f-burke");
  const decided = !!burke?.note && /Travel charge/.test(burke.note);
  const [plan, setPlan] = useState<FeeInputs>(BURKE_PLAN);
  const next = feeCalc(plan);
  const set = (k: keyof FeeInputs) => (e: { target: { value: string } }) => setPlan((p) => ({ ...p, [k]: Math.max(0, num(e.target.value)) }));
  const kmNow = BURKE_NOW.visits * BURKE_NOW.km * 2, kmNext = plan.visits * plan.km * 2;
  const hNow = BURKE_NOW.hoursOnFarm + BURKE_NOW.officeHours, hNext = plan.hoursOnFarm + plan.officeHours;

  const diff = (x: number, y: number, money = true, better: "up" | "down" = "up") => {
    const d = y - x;
    if (Math.abs(d) < 0.005) return <span className="ag-faint">No change</span>;
    const good = better === "up" ? d > 0 : d < 0;
    const txt = (d > 0 ? "+" : "-") + (money ? eur(Math.abs(d)) : Math.abs(Math.round(d * 10) / 10).toLocaleString("en-IE"));
    return <span className={good ? "tv-up" : "tv-down"}>{txt}</span>;
  };
  const rows: [string, ReactNode, ReactNode, ReactNode][] = [
    ["Fee", eur(BURKE_NOW.fee), eur(plan.fee), diff(BURKE_NOW.fee, plan.fee)],
    ["Visits", BURKE_NOW.visits, plan.visits, diff(BURKE_NOW.visits, plan.visits, false, "down")],
    ["Hours on farm and in the office", hrs(hNow), hrs(hNext), diff(hNow, hNext, false, "down")],
    ["Km driven", kmNow.toLocaleString("en-IE"), kmNext.toLocaleString("en-IE"), diff(kmNow, kmNext, false, "down")],
    ["Time on the road", hrs(now.travelHours), hrs(next.travelHours), diff(now.travelHours, next.travelHours, false, "down")],
    ["Labour at cost", eur(now.labour), eur(next.labour), diff(now.labour, next.labour, true, "down")],
    ["Mileage", eur(now.mileage), eur(next.mileage), diff(now.mileage, next.mileage, true, "down")],
  ];

  return (
    <>
      <SectionHead title="Connemara pricing" meta="Patrick Burke, Connemara Farm" />
      <AgentPanel
        agent="analyst"
        state={decided ? "complete" : "waiting"}
        title="Patrick Burke's ACRES fee barely covers the drive to Ballinaboy"
        evidence={[
          { quote: "", finding: (job ? job.ref + ": " : "") + "€600 one-off ACRES plan, paid" },
          { quote: "", finding: rec.labourHours + " h logged by Eoin over two farm visits and the write-up" },
          { quote: "", finding: rec.km + " km of approved mileage for two return trips from Gort, " + eur(rec.mileage) },
        ]}
        actions={
          <>
            {decided
              ? <Chip tone="ok" dot>Travel charge approved for new Connemara quotes</Chip>
              : <Btn variant="primary" onClick={() => { noteFeeDecision(); toast("Travel charge of €95 approved for new Connemara quotes"); }}>Approve travel charge</Btn>}
            <Btn icon={<Gly d={G.user} />} onClick={() => openFarmer("f-burke", "time")}>Open Patrick Burke</Btn>
          </>
        }
      >
        <p className="tv-lead">
          Two return trips of {BURKE_NOW.km} km each way took most of the fee. Next time, one visit on a day Eoin is already in Connemara and a €95 travel charge
          (€695 in all) would more than double what the job contributes.
        </p>
        <div className="tv-econ">
          <Econ label="Fee" value={eur(BURKE_NOW.fee)} />
          <Econ label="Labour" value={eur(now.labour)} note={hNow + " h at " + eur(BURKE_NOW.rate) + "/h"} />
          <Econ label="Mileage" value={eur(now.mileage)} note={kmNow + " km at " + eur2(BURKE_NOW.mileage)} />
          <Econ label="Contribution" value={eur(now.contribution)} note={pct(now.margin) + " of the fee"} tone={now.margin < 0.3 ? "warn" : undefined} />
        </div>
      </AgentPanel>

      <Card title="Fee calculator" meta="Change any figure. Now is the job as it ran; Proposed is one visit combined with Eoin's other Connemara visits." actions={
        <Btn size="sm" variant="ghost" onClick={() => setPlan(BURKE_PLAN)}>Reset to proposal</Btn>
      }>
        <div className="tv-calc">
          <Field label="Fee (€)" help="Includes a €95 travel charge"><Input type="number" min={0} step={5} value={plan.fee} onChange={set("fee")} /></Field>
          <Field label="Visits"><Input type="number" min={0} step={1} value={plan.visits} onChange={set("visits")} /></Field>
          <Field label="Hours on farm"><Input type="number" min={0} step={0.5} value={plan.hoursOnFarm} onChange={set("hoursOnFarm")} /></Field>
          <Field label="Office hours"><Input type="number" min={0} step={0.5} value={plan.officeHours} onChange={set("officeHours")} /></Field>
          <Field label="Km one way"><Input type="number" min={0} step={5} value={plan.km} onChange={set("km")} /></Field>
          <Field label="Cost rate (€/h)"><Input type="number" min={0} step={5} value={plan.rate} onChange={set("rate")} /></Field>
          <Field label="Mileage (€/km)" help="Illustrative"><Input type="number" min={0} step={0.05} value={plan.mileage} onChange={set("mileage")} /></Field>
        </div>
      </Card>

      <Card pad={false} title="Now and proposed" meta="Estimates of contribution: fee less attributable staff time and mileage. Not audited profit; overheads are not included.">
        <div className="ui-table" style={vars({ "--cols": "minmax(180px,1.6fr) minmax(0,1fr) minmax(0,1fr) minmax(0,1fr)" })}>
          <div className="ui-tr is-head"><span /><span className="ui-td is-num">Now</span><span className="ui-td is-num">Proposed</span><span className="ui-td is-num">Change</span></div>
          {rows.map(([k, x, y, d], i) => (
            <div key={k} className="ui-tr" style={vars({ "--i": i })}>
              <span className="ui-td">{k}</span>
              <span className="ui-td is-num">{x}</span>
              <span className="ui-td is-num">{y}</span>
              <span className="ui-td is-num">{d}</span>
            </div>
          ))}
          <div className="ui-tr tv-total">
            <span className="ui-td">Contribution</span>
            <span className="ui-td is-num">{eur(now.contribution)} ({pct(now.margin)})</span>
            <span className="ui-td is-num">{eur(next.contribution)} ({pct(next.margin)})</span>
            <span className="ui-td is-num">{diff(now.contribution, next.contribution)}</span>
          </div>
        </div>
      </Card>
    </>
  );
}
