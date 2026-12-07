/* Small shared parts for the practice workspaces (Client Desk, Farmers, Jobs & Schemes,
   Time & Visits, Billing, My work, the field view). Built on ui.tsx; theme tokens only. */
import type { ReactNode, SelectHTMLAttributes, InputHTMLAttributes, TextareaHTMLAttributes } from "react";
import AgentFace from "../../../components/AgentFace";
import { Avatar, Chip, type Tone } from "../../../components/ui";
import { AGENTS, type AgentKey, type Evidence } from "../../../logic/agri/agents";
import { farmerOf, openFarmer, openJob, staffOf, useAgri } from "../../../logic/agri/store";
import type { Job, Req, StaffId } from "../../../logic/agri/model";
import "../../../styles/agri.css";

export const cls = (...xs: (string | false | null | undefined)[]) => xs.filter(Boolean).join(" ");

export const Gly = ({ d, size = 14 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
export const G = {
  phone: "M6.6 3h3l1.5 4.5-2 1.3a11 11 0 0 0 6.1 6.1l1.3-2 4.5 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.6 5.2 2 2 0 0 1 6.6 3Z",
  mail: "M4 6h16v12H4z M4 7l8 6 8-6",
  doc: "M7 3h7l4 4v14H7z M13 3v5h5",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z M12 7v5l3 2",
  pin: "M12 21s-6.5-6.2-6.5-11A6.5 6.5 0 0 1 18.5 10c0 4.8-6.5 11-6.5 11Z M12 12.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Z",
  euro: "M17 6.5A6.5 6.5 0 1 0 17 17.5 M4 10h9 M4 14h9",
  check: "M5 12.5 10 17.5 19 7",
  arrow: "M5 12h14 M13 6l6 6-6 6",
  back: "M19 12H5 M11 6l-6 6 6 6",
  plus: "M12 5v14 M5 12h14",
  car: "M5 16v-4l2-5h10l2 5v4 M5 16h14 M7.5 16v2 M16.5 16v2 M7 12h10",
  camera: "M4 8h3l2-2.5h6L17 8h3v11H4z M12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z",
  play: "M8 5v14l11-7z",
  stop: "M7 7h10v10H7z",
  print: "M7 9V4h10v5 M7 17H5V9h14v8h-2 M7 14h10v6H7z",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1 M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z M4.5 20a7.5 7.5 0 0 1 15 0",
  flag: "M5 21V4 M5 4h11l-2 4 2 4H5",
  spark: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z",
};

/* ── people, farmers, agents ─────────────────────────────────────────── */

export function StaffAv({ id, size = 24 }: { id: StaffId | null | undefined; size?: number }) {
  const s = staffOf(id);
  if (!s) return <span className="ag-unassigned" style={{ width: size, height: size }} title="Unassigned">?</span>;
  return <Avatar name={s.name} color={s.tint} size={size} />;
}

export function Who({ id, sub }: { id: StaffId | null | undefined; sub?: ReactNode }) {
  const s = staffOf(id);
  return (
    <span className="ui-who">
      <StaffAv id={id} size={26} />
      <span>
        <b>{s?.name ?? "Unassigned"}</b>
        {sub !== undefined ? <small>{sub}</small> : s && <small>{s.role}</small>}
      </span>
    </span>
  );
}

export function FarmerCell({ id, sub, link = true }: { id: string | null; sub?: ReactNode; link?: boolean }) {
  useAgri();
  const f = farmerOf(id);
  if (!f) return <span className="ui-who"><span className="ag-farm-dot">+</span><span><b>{sub ?? "New caller"}</b><small>Not yet a client</small></span></span>;
  return (
    <span className="ui-who">
      <span className="ag-farm-dot" style={{ background: "color-mix(in oklab," + (staffOf(f.advisor)?.tint ?? "var(--accent)") + " 22%, var(--surface-2))" }}>{f.name.split(" ").map((w) => w[0]).join("")}</span>
      <span>
        {link ? <button type="button" className="ag-link" onClick={(e) => { e.stopPropagation(); openFarmer(f.id); }}>{f.name}</button> : <b>{f.name}</b>}
        <small>{sub ?? f.farm + ", " + f.townland.split(",").pop()!.trim()}</small>
      </span>
    </span>
  );
}

export function JobLink({ job }: { job: Job }) {
  return <button type="button" className="ag-link" onClick={(e) => { e.stopPropagation(); openJob(job.id); }}>{job.ref}</button>;
}

export function AgentBadge({ agent, state = "idle", size = 22, label = true }: { agent: AgentKey; state?: string; size?: number; label?: boolean }) {
  const a = AGENTS[agent];
  return (
    <span className="ag-agent">
      <span className="ag-agent-face" style={{ width: size, height: size }}><AgentFace shape={a.shape} tint={a.tint} state={state} size={size} /></span>
      {label && <b>{a.name}</b>}
    </span>
  );
}

/** An agent's proposal: what it found, the evidence it used and what it wants a person to confirm. */
export function AgentPanel({ agent, state = "waiting", title, children, evidence, actions, className }: {
  agent: AgentKey; state?: string; title: ReactNode; children?: ReactNode; evidence?: Evidence[]; actions?: ReactNode; className?: string;
}) {
  const a = AGENTS[agent];
  return (
    <section className={cls("ag-panel", className)} style={{ "--ag-tint": a.tint } as React.CSSProperties}>
      <header>
        <span className="ag-panel-face"><AgentFace shape={a.shape} tint={a.tint} state={state} size={34} /></span>
        <div>
          <small>{a.name}</small>
          <b>{title}</b>
        </div>
      </header>
      {children && <div className="ag-panel-body">{children}</div>}
      {evidence && evidence.length > 0 && (
        <ul className="ag-evidence" aria-label="Evidence">
          {evidence.map((e, i) => (
            <li key={i} style={{ "--i": i } as React.CSSProperties}>
              {e.quote && <q>{e.quote}</q>}
              <span>{e.finding}</span>
            </li>
          ))}
        </ul>
      )}
      {actions && <footer>{actions}</footer>}
      <p className="ag-panel-guard">Proposed by an agent. Nothing is lodged, sent or approved until a person confirms.</p>
    </section>
  );
}

/* ── status chips ────────────────────────────────────────────────────── */

export const REQ_STATUS: Record<Req["status"], [string, Tone]> = {
  new: ["New", "info"], assign: ["Awaiting assignment", "warn"], callback: ["Awaiting callback", "accent"], progress: ["In progress", "neutral"], resolved: ["Resolved", "ok"],
};
export const JOB_STATUS: Record<Job["status"], [string, Tone]> = {
  open: ["In progress", "neutral"], review: ["Awaiting review", "warn"], submitted: ["Submitted", "info"], complete: ["Complete", "ok"],
};
export const StatusChip = ({ map, k }: { map: Record<string, [string, Tone]>; k: string }) => {
  const [label, tone] = map[k] ?? [k, "neutral"];
  return <Chip tone={tone} dot>{label}</Chip>;
};

/* ── form fields: label above, helper below ──────────────────────────── */

export function Field({ label, help, children, wide }: { label: string; help?: ReactNode; children: ReactNode; wide?: boolean }) {
  return (
    <label className={cls("agr-field", wide && "is-wide")}>
      <span className="ag-field-label">{label}</span>
      {children}
      {help && <span className="ag-field-help">{help}</span>}
    </label>
  );
}
export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={cls("ag-input", p.className)} />;
export const Select = (p: SelectHTMLAttributes<HTMLSelectElement>) => <select {...p} className={cls("ag-input", p.className)} />;
export const Area = (p: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea {...p} className={cls("ag-input is-area", p.className)} />;

export function StaffSelect({ value, onChange, include = "advisors", allowNone }: { value: string; onChange: (id: StaffId) => void; include?: "advisors" | "all"; allowNone?: boolean }) {
  const a = useAgri();
  const list = a.staff.filter((s) => include === "all" || s.kind === "advisor");
  return (
    <Select value={value} onChange={(e) => onChange(e.target.value as StaffId)}>
      {allowNone && <option value="">Unassigned</option>}
      {list.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
    </Select>
  );
}

export function FarmerSelect({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const a = useAgri();
  return (
    <Select value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">Choose a farmer</option>
      {[...a.farmers].sort((x, y) => x.name.localeCompare(y.name)).map((f) => <option key={f.id} value={f.id}>{f.name}, {f.farm}</option>)}
    </Select>
  );
}

/* ── layout bits ─────────────────────────────────────────────────────── */

export function KV({ rows }: { rows: [ReactNode, ReactNode][] }) {
  return (
    <dl className="ag-kv">
      {rows.map(([k, v], i) => (
        <div key={i}><dt>{k}</dt><dd>{v}</dd></div>
      ))}
    </dl>
  );
}

export function Timeline({ items }: { items: { at: string; who: ReactNode; text: ReactNode; tone?: string }[] }) {
  return (
    <ol className="ag-timeline">
      {items.map((it, i) => (
        <li key={i} style={{ "--i": Math.min(i, 12) } as React.CSSProperties} className={it.tone ? "is-" + it.tone : undefined}>
          <span className="ag-timeline-dot" />
          <div>
            <p>{it.text}</p>
            <small>{it.who} · {it.at}</small>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** A thin share bar with no filled track behind it. */
export function Meter({ value, tone = "accent" }: { value: number; tone?: "accent" | "warn" | "bad" | "ok" }) {
  return <span className={"ag-meter is-" + tone}><i style={{ transform: "scaleX(" + Math.max(0, Math.min(1, value)) + ")" }} /></span>;
}

/** The workspace toast (bottom centre). */
export function AgriToast() {
  const a = useAgri();
  if (!a.toast) return null;
  return <div className="ag-toast" key={a.toast.id} role="status">{a.toast.text}</div>;
}
