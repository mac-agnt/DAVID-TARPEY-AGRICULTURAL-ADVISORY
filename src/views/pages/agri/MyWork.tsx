/* My work: the advisor view. Only what this advisor owns: commitments to farmers, jobs by
   deadline, this week's visits and their own forecast load. */
import type { CSSProperties } from "react";
import { Btn, Card, Chip, Empty, PageHead, Stat } from "../../../components/ui";
import { daysLeftLabel } from "../../../logic/agri/agents";
import { TEMPLATES } from "../../../logic/agri/model";
import { dayIso, mondayOffset } from "../../../logic/agri/seed";
import {
  advisorLoad, daysUntil, farmerOf, fmtDay, fmtMins, fmtWhen, isOverdue, markCalledBack, open, openJob, openRequest, setRole, staffOf, stepBlock, toast, toggleStep, useAgri,
} from "../../../logic/agri/store";
import { FarmerCell, G, Gly, JOB_STATUS, StatusChip, cls } from "./bits";

export default function MyWork({ v: _v }: { v: unknown }) {
  const a = useAgri();
  const me = a.roleStaff;
  const s = staffOf(me)!;
  const load = advisorLoad(me, a);
  const calls = a.requests.filter((r) => r.assignee === me && r.status !== "resolved").sort((x, y) => (x.callbackDue ?? "z") < (y.callbackDue ?? "z") ? -1 : 1);
  const jobs = a.jobs.filter((j) => j.owner === me && j.status !== "complete").sort((x, y) => daysUntil(x.deadline) - daysUntil(y.deadline));
  const from = dayIso(mondayOffset), to = dayIso(mondayOffset + 6);
  const visits = a.visits.filter((x) => x.staff === me && x.date >= from && x.date <= to).sort((x, y) => (x.date + x.start < y.date + y.start ? -1 : 1));
  const mins = a.time.filter((t) => t.staff === me && t.date >= from).reduce((t, e) => t + e.minutes, 0);

  return (
    <div className="ui-page is-wide">
      <PageHead title={"My work, " + s.first} sub={calls.length + " farmers waiting on you · " + jobs.length + " open jobs · " + visits.filter((x) => x.status === "planned").length + " visits left this week"}
        actions={<Btn variant="primary" icon={<Gly d={G.phone} />} onClick={() => setRole("field")}>Open the field view</Btn>} />

      <div className="ui-grid is-4" style={{ marginBottom: 14 }}>
        <Card><Stat label="Next four weeks" value={Math.round(load.utilisation * 100) + "%"} note={load.forecast + " of " + load.available + " h forecast"} tone={load.verdict === "over" ? "bad" : load.verdict === "full" ? "warn" : "ok"} /></Card>
        <Card><Stat label="Logged this week" value={fmtMins(mins)} note="Office, visits and calls" /></Card>
        <Card><Stat label="Clients" value={load.clients} note={load.headroomClients ? "Room for about " + load.headroomClients + " more" : "No room for new clients"} /></Card>
        <Card><Stat label="Visits planned" value={load.visits} note={load.travelHours + " h travel in four weeks"} /></Card>
      </div>

      <div className="ag-split is-wide-left">
        <div className="agr-stack">
          <Card pad={false} title="Commitments to farmers" meta="Callbacks and requests you own">
            {calls.length === 0 ? <Empty title="Nobody waiting on you" /> : (
              <div className="ui-table" style={{ "--cols": "minmax(200px,1fr) minmax(160px,1.2fr) 130px 120px" } as CSSProperties}>
                {calls.map((r, i) => (
                  <div key={r.id} className="ui-tr is-click" style={{ "--i": i } as CSSProperties} onClick={() => openRequest(r.id)}>
                    <span className="ui-td"><FarmerCell id={r.farmerId} sub={r.ref} /></span>
                    <span className="ui-td">{r.summary}</span>
                    <span className={cls("ui-td", isOverdue(r) && "ag-bad")}>{r.callbackDue ? fmtWhen(r.callbackDue) : "No callback"}</span>
                    <span className="ui-td is-end" onClick={(e) => e.stopPropagation()}>
                      {r.callbackDue ? <Btn size="sm" onClick={() => { markCalledBack(r.id, "Spoke to the farmer"); toast("Callback recorded"); }}>Called back</Btn> : <Btn size="sm" variant="ghost" onClick={() => openRequest(r.id)}>Open</Btn>}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>
          <Card pad={false} title="My jobs" meta="By deadline. Tick the next step from here.">
            {jobs.length === 0 ? <Empty title="No open jobs" /> : (
              <div className="ui-table" style={{ "--cols": "minmax(200px,1.2fr) minmax(180px,1.3fr) 110px 120px" } as CSSProperties}>
                {jobs.slice(0, 14).map((j, i) => {
                  const next = j.steps.find((x) => !x.done);
                  const block = next ? stepBlock(j, next.id) : null;
                  return (
                    <div key={j.id} className="ui-tr is-click" style={{ "--i": i } as CSSProperties} onClick={() => openJob(j.id)}>
                      <span className="ui-td"><span className="ui-who"><span><b>{j.title}</b><small>{farmerOf(j.farmerId)!.name} · {j.ref} · {TEMPLATES[j.template].short}</small></span></span></span>
                      <span className="ui-td ag-small">{next ? "Next: " + next.label.toLowerCase() : "All steps done"}</span>
                      <span className={cls("ui-td", daysUntil(j.deadline) <= 5 && "ag-bad")}>{j.deadline ? daysLeftLabel(j.deadline) : <StatusChip map={JOB_STATUS} k={j.status} />}</span>
                      <span className="ui-td is-end" onClick={(e) => e.stopPropagation()}>
                        {next && !block ? <Btn size="sm" onClick={() => { toggleStep(j.id, next.id); toast("Done: " + next.label); }}>Mark done</Btn> : <Btn size="sm" variant="ghost" onClick={() => openJob(j.id)}>{block ? "Open" : "View"}</Btn>}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
        <Card title="This week's visits" actions={<Btn size="sm" variant="ghost" onClick={() => open("Time", { view: "planner", staff: me })}>Planner</Btn>}>
          {visits.length === 0 ? <Empty title="No visits this week" /> : (
            <div className="agr-stack" style={{ gap: 8 }}>
              {visits.map((x) => {
                const f = farmerOf(x.farmerId)!;
                return (
                  <div key={x.id} className={cls("ag-milestone", x.status === "done" && "is-done")} style={x.status === "done" ? { opacity: 0.6 } : undefined}>
                    <span><b>{fmtDay(x.date)} {x.start}, {f.name}</b><small>{x.purpose} · {f.townland} · {x.km} km round trip</small></span>
                    {x.status === "done" ? <Chip tone="ok">Done</Chip> : <Chip>{fmtMins(x.mins)}</Chip>}
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
