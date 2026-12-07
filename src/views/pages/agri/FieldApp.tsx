/* The field advisor's view, built for a phone in a yard: today's visits, the farmer's details,
   finishing a visit (time, mileage, notes, a photo) and logging a call. No live GPS. */
import { useState, type CSSProperties } from "react";
import { Btn, Check, Chip } from "../../../components/ui";
import { dayIso } from "../../../logic/agri/seed";
import {
  completeVisit, farmerOf, fmtDay, fmtMins, jobOf, logPhone, setRole, staffOf, toast, useAgri,
} from "../../../logic/agri/store";
import type { Visit } from "../../../logic/agri/model";
import { Area, Field, FarmerSelect, G, Gly, Input, KV, cls } from "./bits";

type Tab = "today" | "visit" | "log";

export default function FieldApp() {
  const a = useAgri();
  const me = a.roleStaff;
  const s = staffOf(me)!;
  const [tab, setTab] = useState<Tab>("today");
  const [sel, setSel] = useState<string | null>(null);
  const mine = a.visits.filter((x) => x.staff === me && x.date >= dayIso(0)).sort((x, y) => (x.date + x.start < y.date + y.start ? -1 : 1));
  const firstDay = mine.find((x) => x.status === "planned")?.date ?? dayIso(0);
  const today = mine.filter((x) => x.date === dayIso(0));
  const shown = today.length ? today : mine.filter((x) => x.date === firstDay);
  const later = mine.filter((x) => !shown.includes(x)).slice(0, 4);
  const visit = a.visits.find((x) => x.id === sel) ?? null;

  return (
    <div className="fv-wrap">
      <div className="fv">
        <div className="fv-top">
          <span style={{ flex: 1, minWidth: 0 }}>
            <b>{tab === "visit" && visit ? farmerOf(visit.farmerId)!.name : tab === "log" ? "Log a call" : "Good " + (new Date().getHours() < 12 ? "morning" : "afternoon") + ", " + s.first}</b>
            <small>{tab === "today" ? (today.length ? today.length + " visits today" : "No visits today. Next: " + fmtDay(firstDay)) : "David Tarpey Agricultural Advisory"}</small>
          </span>
          {tab === "visit" && <Btn size="sm" variant="ghost" icon={<Gly d={G.back} />} onClick={() => setTab("today")}>Back</Btn>}
        </div>

        <div className="fv-body">
          {tab === "today" && (
            <>
              <b className="ag-small" style={{ color: "var(--ink)" }}>{today.length ? "Today" : fmtDay(firstDay)[0].toUpperCase() + fmtDay(firstDay).slice(1)}</b>
              {shown.length === 0 && <p className="ag-small">Nothing booked.</p>}
              {shown.map((x, i) => <VisitCard key={x.id} x={x} i={i} onOpen={() => { setSel(x.id); setTab("visit"); }} />)}
              {later.length > 0 && <b className="ag-small" style={{ color: "var(--ink)", marginTop: 6 }}>Coming up</b>}
              {later.map((x, i) => <VisitCard key={x.id} x={x} i={i + shown.length} onOpen={() => { setSel(x.id); setTab("visit"); }} withDay />)}
            </>
          )}
          {tab === "visit" && visit && <VisitView key={visit.id} x={visit} done={() => setTab("today")} />}
          {tab === "visit" && !visit && <p className="ag-small">Pick a visit from Today.</p>}
          {tab === "log" && <CallLog />}
        </div>

        <Btn variant="ghost" className="fv-exit" icon={<Gly d={G.back} />} onClick={() => setRole("advisor")}>Back to the desktop view</Btn>

        <nav className="fv-tabs" aria-label="Field view">
          {([["today", "Today", G.clock], ["visit", "Visit", G.pin], ["log", "Log a call", G.phone]] as [Tab, string, string][]).map(([id, label, d]) => (
            <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}><Gly d={d} size={18} />{label}</button>
          ))}
        </nav>
      </div>
    </div>
  );
}

function VisitCard({ x, i, onOpen, withDay }: { x: Visit; i: number; onOpen: () => void; withDay?: boolean }) {
  const f = farmerOf(x.farmerId)!;
  return (
    <button type="button" className={cls("fv-visit", x.status === "done" && "is-done")} style={{ "--i": i } as CSSProperties} onClick={onOpen}>
      <span className="ag-spread"><b>{withDay ? fmtDay(x.date).charAt(0).toUpperCase() + fmtDay(x.date).slice(1) + ", " : ""}{x.start} {f.name}</b>{x.status === "done" ? <Chip tone="ok">Done</Chip> : <Chip>{fmtMins(x.mins)}</Chip>}</span>
      <span className="ag-small">{x.purpose}</span>
      <span className="ag-faint">{f.townland} · {x.km} km round trip</span>
    </button>
  );
}

function VisitView({ x, done }: { x: Visit; done: () => void }) {
  const a = useAgri();
  const f = farmerOf(x.farmerId)!;
  const j = jobOf(x.jobId);
  const [mins, setMins] = useState(String(x.mins));
  const [km, setKm] = useState(String(x.km));
  const [notes, setNotes] = useState("");
  const [photo, setPhoto] = useState(false);
  const [billable, setBillable] = useState(!(j?.covered ?? true));
  const lastComm = a.comms.find((c) => c.farmerId === f.id);
  const missing = j?.checklist.filter((c) => !c.have) ?? [];

  return (
    <>
      <div className="fv-visit" style={{ cursor: "default" }}>
        <KV rows={[["Phone", <a key="p" href={"tel:" + f.phone.replace(/\s/g, "")} className="ag-link">{f.phone}</a>], ["Herd", f.herd], ["Farm", f.farm + ", " + f.townland], ["Enterprise", f.enterprise]]} />
        {j && <span className="ag-small">For {j.ref}: {j.title}</span>}
        {missing.length > 0 && <span className="ag-small ag-warn">Collect if you can: {missing.map((c) => c.label).join(", ").toLowerCase()}</span>}
        {lastComm && <span className="ag-faint">Last contact {fmtDay(lastComm.at)}: {lastComm.summary}</span>}
      </div>
      {x.status === "done" ? (
        <p className="ag-small">Completed. {x.notes}</p>
      ) : (
        <>
          <div className="ag-form">
            <Field label="Time on farm (min)"><Input inputMode="numeric" value={mins} onChange={(e) => setMins(e.target.value)} /></Field>
            <Field label="Round trip (km)"><Input inputMode="numeric" value={km} onChange={(e) => setKm(e.target.value)} /></Field>
            <Field label="Visit notes" wide><Area value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="What was agreed, what's next" /></Field>
          </div>
          <button type="button" className={cls("fv-photo", photo && "is-taken")} onClick={() => setPhoto(!photo)}>
            <Gly d={G.camera} size={20} />{photo ? "Sample photo attached to the job" : "Capture a photo (sample)"}
          </button>
          <span className="agr-row"><Check checked={billable} label="Billable" onChange={setBillable} /><span className="ag-small">Billable time{j?.covered ? " (covered by contract)" : ""}</span></span>
          <Btn variant="primary" className="fv-big" icon={<Gly d={G.check} />} onClick={() => {
            completeVisit(x.id, { minutes: Number(mins) || x.mins, km: Number(km) || 0, notes, billable, photo });
            toast("Visit saved: time, mileage" + (photo ? ", photo" : "") + " and notes are on " + f.name.split(" ")[0] + "'s record");
            done();
          }}>Complete visit</Btn>
        </>
      )}
    </>
  );
}

function CallLog() {
  const a = useAgri();
  const [farmerId, setFarmerId] = useState("");
  const [mins, setMins] = useState("10");
  const [note, setNote] = useState("");
  const [billable, setBillable] = useState(false);
  return (
    <>
      <Field label="Farmer"><FarmerSelect value={farmerId} onChange={setFarmerId} /></Field>
      <Field label="Minutes"><Input inputMode="numeric" value={mins} onChange={(e) => setMins(e.target.value)} /></Field>
      <Field label="What was it about"><Area value={note} onChange={(e) => setNote(e.target.value)} /></Field>
      <span className="agr-row"><Check checked={billable} label="Billable" onChange={setBillable} /><span className="ag-small">Billable</span></span>
      <Btn variant="primary" className="fv-big" disabled={!farmerId || !note.trim()} onClick={() => { logPhone(a.roleStaff, farmerId, Number(mins) || 5, note.trim(), billable); toast("Call logged"); setNote(""); }}>Log call</Btn>
    </>
  );
}
