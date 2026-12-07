import { Menu, Seg } from "../components/ui";
import { ROLE_DEFS, setRole, staffOf, useAgri } from "../logic/agri/store";
import { usePersist } from "../components/usePersist";
import type { Ev } from "./pages/work/calendar/model";
import * as M from "./topbar/model";
import "../styles/me.css";

/* The signed-in card at the foot of the rail: who you are and how reachable you
   are. Available lets everything through; Focus holds anything that isn't urgent
   until the next meeting (or an hour); Away hands approvals to your delegate.
   The top-bar island and Team today read the same status. */

const MODES = [
  { id: "available", label: "Available" },
  { id: "focus", label: "Focus" },
  { id: "away", label: "Away" },
];

function useStatus() {
  const [status, setStatus] = usePersist<M.Status>("me:status", { mode: "available" });
  const [calEvents] = usePersist<Ev[]>("cal:events", []);
  const [filled] = usePersist<string[]>("cal:filled", []);
  const pick = (id: string) => {
    const now = Date.now();
    if (id === "focus") setStatus({ mode: "focus", until: M.focusUntil(M.myMeetings(M.eventsToday(calEvents, filled), now), now) });
    else setStatus({ mode: id as M.Mode });
  };
  return { status, pick };
}

const WORD: Record<M.Mode, string> = { available: "Available", focus: "Focus", away: "Away" };

/** Who is signed in follows the demo's current view (Management, Office manager, Advisor, Field). */
export function useMe() {
  const a = useAgri();
  const s = staffOf(a.roleStaff);
  const name = s?.name ?? M.ME.name;
  const initials = name.split(" ").map((w) => w[0]).slice(0, 2).join("");
  return { name, initials, role: s?.role ?? M.ME.role, org: "David Tarpey Agri", view: ROLE_DEFS.find((r) => r.id === a.role)! };
}

/** Avatar, name and role. The dot on the avatar is your status. */
export function MeRow() {
  const { status } = useStatus();
  const me = useMe();
  return (
    <div className="me-row">
      <div className={"me-avatar is-" + status.mode} title={WORD[status.mode]}>
        {me.initials}
      </div>
      <div className="me-who">
        <div className="me-name">{me.name}</div>
        <div className="me-role">{me.role}</div>
      </div>
    </div>
  );
}

/** Change view: a demo control that swaps whose workspace you are looking at. */
export function MeView() {
  const me = useMe();
  return (
    <Menu
      label="Change view"
      items={ROLE_DEFS.map((r) => ({ label: (r.id === me.view.id ? "✓ " : "") + r.label, onSelect: () => setRole(r.id) }))}
      trigger={(open, toggle) => (
        <button type="button" className={"me-view" + (open ? " is-open" : "")} onClick={toggle} aria-expanded={open}>
          <span>View</span>
          <b>{me.view.label}</b>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m7 10 5 5 5-5" /></svg>
        </button>
      )}
    />
  );
}

/** Available, Focus or Away, and one line on what that does right now. */
export function MeStatus() {
  const { status, pick } = useStatus();
  const note =
    status.mode === "focus"
      ? "Holding updates until " + M.clock(status.until || Date.now()) + ". Urgent still gets through."
      : status.mode === "away"
        ? M.ME.delegate + " has your approvals. Urgent still gets through."
        : "Everything reaches you as it lands.";
  return (
    <div className="me-status">
      <Seg size="sm" label="Your status" value={status.mode} onPick={pick} items={MODES} />
      <MeView />
      <p className="me-status-note" key={status.mode}>
        {note}
      </p>
    </div>
  );
}

/** The collapsed rail's avatar, with the same status dot. */
export function MeMini() {
  const { status } = useStatus();
  const me = useMe();
  return (
    <div className={"me-avatar is-mini is-" + status.mode} title={me.name + ", " + WORD[status.mode]}>
      {me.initials}
    </div>
  );
}
