/* Records › Farmers: the directory and one record per farming client, with everything the
   practice holds about them in one place and one chronology. */
import { useMemo, useState, type CSSProperties } from "react";
import { Btn, Card, Chip, Empty, PageHead, SearchField, Seg, Stat, Tabs } from "../../../components/ui";
import { lowContribution } from "../../../logic/agri/agents";
import { TEMPLATES, TEMPLATE_ORDER, type Farmer } from "../../../logic/agri/model";
import {
  balanceOf, eur, eur2, farmerEconomics, fmtDate, fmtDay, fmtMins, fmtWhen, open, openInvoice, openRequest, setUi, staffName, useAgri,
} from "../../../logic/agri/store";
import { AgentPanel, FarmerCell, G, Gly, JOB_STATUS, JobLink, KV, REQ_STATUS, StaffAv, StatusChip, Timeline } from "./bits";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "comms", label: "Communications" },
  { id: "jobs", label: "Jobs & applications" },
  { id: "docs", label: "Documents" },
  { id: "time", label: "Time & expenses" },
  { id: "billing", label: "Billing history" },
];

export default function Farmers({ v: _v }: { v: unknown }) {
  const a = useAgri();
  const ui = a.ui.farmers;
  const f = a.farmers.find((x) => x.id === ui.sel);
  return f ? <FarmerRecord f={f} /> : <Directory />;
}

/* ── directory ─────────────────────────────────────────────────────────── */

function Directory() {
  const a = useAgri();
  const [q, setQ] = useState(a.ui.farmers.query);
  const [area, setArea] = useState("all");
  const low = new Set(lowContribution(a).map((x) => x.f.id));
  const rows = a.farmers
    .filter((f) => (area === "all" || f.region === area) && (!q || (f.name + " " + f.farm + " " + f.townland + " " + f.enterprise).toLowerCase().includes(q.toLowerCase())))
    .sort((x, y) => x.name.localeCompare(y.name));
  const annual = a.farmers.filter((f) => f.contract.kind === "annual");
  return (
    <div className="ui-page is-wide">
      <PageHead title="Farmers" sub={a.farmers.length + " clients · " + annual.length + " on annual contracts · " + eur(annual.reduce((t, f) => t + f.contract.fee, 0)) + " in annual fees"}>
        <div className="agr-row" style={{ width: "100%" }}>
          <SearchField value={q} onChange={setQ} placeholder="Search by name, farm, townland or enterprise" />
          <Seg size="sm" label="Area" value={area} onPick={setArea} items={[{ id: "all", label: "All areas" }, ...["Gort", "Loughrea", "Kinvara", "Ennis", "Clifden"].map((r) => ({ id: r, label: r === "Clifden" ? "Connemara" : r }))]} />
        </div>
      </PageHead>
      <Card pad={false}>
        {rows.length === 0 ? <Empty title="No farmers match" sub="Try a surname, a townland or an enterprise like dairy." /> : (
          <div className="ui-table" style={{ "--cols": "minmax(220px,1.5fr) minmax(140px,1fr) 150px 130px 110px 120px" } as CSSProperties}>
            <div className="ui-tr is-head"><span>Farmer</span><span>Enterprise</span><span>Advisor</span><span>Contract</span><span>Open work</span><span style={{ textAlign: "right" }}>Owed</span></div>
            {rows.map((f, i) => {
              const open = a.jobs.filter((j) => j.farmerId === f.id && j.status !== "complete").length;
              const owed = a.invoices.filter((x) => x.farmerId === f.id && x.status === "issued").reduce((t, x) => t + balanceOf(x), 0);
              return (
                <div key={f.id} className="ui-tr is-click" style={{ "--i": Math.min(i, 20) } as CSSProperties} onClick={() => setUi("farmers", { sel: f.id, tab: "overview" })}>
                  <span className="ui-td"><FarmerCell id={f.id} link={false} /></span>
                  <span className="ui-td">{f.enterprise}</span>
                  <span className="ui-td"><span className="agr-row"><StaffAv id={f.advisor} size={20} />{staffName(f.advisor).split(" ")[0]}</span></span>
                  <span className="ui-td">{f.contract.kind === "annual" ? "Annual " + eur(f.contract.fee) : <span className="agr-muted">One-off work</span>}</span>
                  <span className="ui-td">{open ? open + " job" + (open > 1 ? "s" : "") : <span className="ag-faint">None</span>}{low.has(f.id) && <> <Chip tone="warn">Low contribution</Chip></>}</span>
                  <span className="ui-td is-num">{owed ? eur2(owed) : ""}</span>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}

/* ── one farmer ────────────────────────────────────────────────────────── */

function FarmerRecord({ f }: { f: Farmer }) {
  const a = useAgri();
  const tab = TABS.some((t) => t.id === a.ui.farmers.tab) ? a.ui.farmers.tab : "overview";
  const jobs = a.jobs.filter((j) => j.farmerId === f.id);
  const reqs = a.requests.filter((r) => r.farmerId === f.id);
  const comms = a.comms.filter((c) => c.farmerId === f.id);
  const docs = a.docs.filter((d) => d.farmerId === f.id);
  const time = a.time.filter((t) => t.farmerId === f.id);
  const exps = a.expenses.filter((e) => e.farmerId === f.id);
  const invs = a.invoices.filter((i) => i.farmerId === f.id);
  const econ = farmerEconomics(f.id, a);
  const owed = invs.filter((i) => i.status === "issued").reduce((t, i) => t + balanceOf(i), 0);
  const tint = a.staff.find((s) => s.id === f.advisor)?.tint ?? "var(--accent)";

  const chronology = useMemo(() => {
    const items: { at: string; who: string; text: string; tone?: string }[] = [];
    a.activity.filter((x) => x.farmerId === f.id).forEach((x) => items.push({ at: x.at, who: x.agent ?? staffName(x.who), text: x.text, tone: x.kind === "billing" ? "accent" : x.kind === "job" ? undefined : undefined }));
    comms.forEach((c) => items.push({ at: c.at, who: staffName(c.by), text: (c.dir === "in" ? "From " + f.name.split(" ")[0] + " by " : "To " + f.name.split(" ")[0] + " by ") + c.channel.toLowerCase() + ": " + c.summary }));
    docs.forEach((d) => items.push({ at: d.at, who: staffName(d.by), text: "Document added: " + d.name }));
    invs.forEach((i) => { if (i.issued) items.push({ at: i.issued, who: "Sage (simulated)", text: i.sage + " issued, " + eur2(i.total), tone: "accent" }); i.payments.forEach((p) => items.push({ at: p.at, who: p.method, text: "Payment " + eur2(p.amount) + " against " + i.sage, tone: "ok" })); });
    const seen = new Set<string>();
    return items.sort((x, y) => (x.at < y.at ? 1 : -1)).filter((x) => { const k = x.at.slice(0, 16) + x.text; if (seen.has(k)) return false; seen.add(k); return true; });
  }, [a.activity, comms, docs, invs, f]);

  const covered = TEMPLATE_ORDER.filter((t) => f.contract.includes.includes(t));
  const chargeable = TEMPLATE_ORDER.filter((t) => !f.contract.includes.includes(t));

  return (
    <div className="ui-page is-wide">
      <div className="agr-row" style={{ marginBottom: 12 }}>
        <Btn size="sm" variant="ghost" icon={<Gly d={G.back} />} onClick={() => setUi("farmers", { sel: null })}>All farmers</Btn>
      </div>
      <div className="ag-hero">
        <span className="ag-hero-mark" style={{ background: "color-mix(in oklab," + tint + " 22%, var(--surface-2))" }}>{f.name.split(" ").map((w) => w[0]).join("")}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h2>{f.name}</h2>
          <p>{f.farm}, {f.townland} · {f.enterprise}, {f.ha ? f.ha + " ha" : "size to confirm"} · herd {f.herd}</p>
        </div>
        <span className="agr-row">
          <Btn size="sm" icon={<Gly d={G.print} />} onClick={() => window.print()}>Export service summary</Btn>
          <Btn size="sm" variant="primary" icon={<Gly d={G.plus} />} onClick={() => open("Desk", { logOpen: true })}>Log request</Btn>
        </span>
      </div>

      <div style={{ margin: "18px 0 16px" }}>
        <Tabs label="Farmer record" value={tab} onPick={(id) => setUi("farmers", { tab: id })} items={TABS.map((t) => ({ ...t, count: t.id === "jobs" ? String(jobs.length) : t.id === "docs" ? String(docs.length) : t.id === "comms" ? String(comms.length + reqs.length) : undefined }))} />
      </div>

      {tab === "overview" && (
        <div className="ag-split is-wide-left">
          <div className="agr-stack">
            <div className="ui-grid is-3">
              <Card><Stat label="Annual fee" value={f.contract.kind === "annual" ? eur(f.contract.fee) : "None"} note={f.contract.kind === "annual" ? "Renews " + f.contract.renews : "Billed per job"} /></Card>
              <Card><Stat label="Owed" value={eur2(owed)} note={invs.filter((i) => i.status === "issued").length + " open invoices"} tone={owed > 0 ? "warn" : undefined} /></Card>
              <Card><Stat label="Estimated contribution" value={econ.revenue ? Math.round(econ.margin * 100) + "%" : "n/a"} note={eur(econ.contribution) + " on " + eur(econ.revenue) + ", last 12 months"} tone={econ.revenue && econ.margin < 0.3 ? "warn" : "ok"} /></Card>
            </div>
            <Card title="Contract coverage" meta="What the annual fee includes and what is charged separately">
              <div className="ag-cover">
                <div className="is-in"><h4>Included</h4>{covered.length ? <ul>{covered.map((t) => <li key={t}>{TEMPLATES[t].label}</li>)}</ul> : <p className="ag-small" style={{ margin: 0 }}>No annual contract</p>}</div>
                <div><h4>Chargeable</h4><ul>{chargeable.map((t) => <li key={t}>{TEMPLATES[t].label}{TEMPLATES[t].milestones.length ? ", from " + eur(TEMPLATES[t].milestones.reduce((s, m) => s + m[1], 0)) : ""}</li>)}<li>Extra advisory time outside the contract</li></ul></div>
              </div>
            </Card>
            <Card title="Open work">
              {jobs.filter((j) => j.status !== "complete").length === 0 ? <span className="ag-faint">Nothing open</span> : (
                <div className="agr-stack" style={{ gap: 8 }}>
                  {jobs.filter((j) => j.status !== "complete").map((j) => (
                    <div key={j.id} className="ag-milestone"><span><b>{j.title}</b><small><JobLink job={j} /> · {staffName(j.owner)}{j.deadline ? " · due " + fmtDay(j.deadline) : ""}</small></span><StatusChip map={JOB_STATUS} k={j.status} /></div>
                  ))}
                </div>
              )}
            </Card>
            {f.note && <AgentPanel agent="analyst" state="idle" title="Note on this client">{f.note}</AgentPanel>}
          </div>
          <div className="agr-stack">
            <Card title="Details">
              <KV rows={[
                ["Advisor", staffName(f.advisor)], ["Client since", String(f.since)], ["Phone", f.phone], ["Email", f.email || "None on file"],
                ["From the office", f.km + " km one way"], ["Area", f.region === "Clifden" ? "Connemara" : f.region],
              ]} />
            </Card>
            <Card title="Chronology" meta="Calls, requests, work, documents and billing in one line">
              <Timeline items={chronology.slice(0, 10).map((x) => ({ ...x, at: fmtWhen(x.at) }))} />
              {chronology.length > 10 && <Btn size="sm" variant="ghost" onClick={() => setUi("farmers", { tab: "comms" })}>All {chronology.length} entries</Btn>}
            </Card>
          </div>
        </div>
      )}

      {tab === "comms" && (
        <div className="ag-split is-wide-left">
          <Card title="Unified chronology"><Timeline items={chronology.map((x) => ({ ...x, at: fmtWhen(x.at) }))} /></Card>
          <Card title="Client Desk requests">
            {reqs.length === 0 ? <span className="ag-faint">None</span> : (
              <div className="agr-stack" style={{ gap: 8 }}>
                {reqs.map((r) => (
                  <button key={r.id} type="button" className="ag-milestone" style={{ cursor: "pointer", textAlign: "left", font: "inherit" }} onClick={() => openRequest(r.id)}>
                    <span><b>{r.summary}</b><small>{r.ref} · {r.channel} · {fmtWhen(r.createdAt)} · {staffName(r.assignee)}</small></span><StatusChip map={REQ_STATUS} k={r.status} />
                  </button>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {tab === "jobs" && (
        <Card pad={false}>
          {jobs.length === 0 ? <Empty title="No jobs yet" /> : (
            <div className="ui-table" style={{ "--cols": "80px minmax(220px,1.6fr) 110px 140px 120px 130px" } as CSSProperties}>
              <div className="ui-tr is-head"><span>Ref</span><span>Job</span><span>Type</span><span>Owner</span><span>Deadline</span><span>Status</span></div>
              {jobs.map((j, i) => (
                <div key={j.id} className="ui-tr" style={{ "--i": i } as CSSProperties}>
                  <span className="ui-td"><JobLink job={j} /></span>
                  <span className="ui-td">{j.title}{j.linkedJobId ? <span className="ag-faint"> · linked</span> : ""}</span>
                  <span className="ui-td">{TEMPLATES[j.template].short}{j.covered ? <span className="ag-faint"> · covered</span> : ""}</span>
                  <span className="ui-td">{staffName(j.owner)}</span>
                  <span className="ui-td">{j.deadline ? fmtDay(j.deadline) : j.submission ? j.submission.ref : ""}</span>
                  <span className="ui-td"><StatusChip map={JOB_STATUS} k={j.status} /></span>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {tab === "docs" && (
        <Card pad={false} meta="Held in the farmer's Google Drive folder (simulated)">
          {docs.length === 0 ? <Empty title="No documents yet" /> : (
            <div className="ui-table" style={{ "--cols": "minmax(240px,1.8fr) 90px 130px 120px 100px" } as CSSProperties}>
              <div className="ui-tr is-head"><span>Document</span><span>Kind</span><span>Source</span><span>Added</span><span>Size</span></div>
              {docs.map((d, i) => (
                <div key={d.id} className="ui-tr" style={{ "--i": i } as CSSProperties}>
                  <span className="ui-td"><span className="agr-row"><Gly d={G.doc} />{d.name}</span></span>
                  <span className="ui-td">{d.kind}</span><span className="ui-td">{d.src}</span><span className="ui-td">{fmtDay(d.at)}</span><span className="ui-td ag-faint">{d.size}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {tab === "time" && (
        <div className="agr-stack" style={{ gap: 14 }}>
          <Card title="Estimated contribution, last 12 months" meta="Contract fee and chargeable work, less attributable labour at cost rates, approved mileage and direct expenses. An estimate for decisions, not audited profit.">
            <div className="ui-grid is-4">
              <Stat label="Fees" value={eur(econ.revenue)} />
              <Stat label="Labour at cost" value={eur(econ.labour)} note={econ.labourHours + " h"} />
              <Stat label="Mileage and expenses" value={eur(econ.mileage + econ.other)} note={econ.km + " km"} />
              <Stat label="Contribution" value={eur(econ.contribution)} note={econ.revenue ? Math.round(econ.margin * 100) + "% of fees" : ""} tone={econ.margin < 0.3 ? "warn" : "ok"} />
            </div>
          </Card>
          <div className="ag-split is-wide-left">
            <Card pad={false} title="Time">
              <div className="ui-table" style={{ "--cols": "80px 120px minmax(160px,1fr) 70px 80px" } as CSSProperties}>
                <div className="ui-tr is-head"><span>Date</span><span>Who</span><span>What</span><span>Time</span><span>Billable</span></div>
                {time.slice(0, 20).map((t, i) => (
                  <div key={t.id} className="ui-tr" style={{ "--i": i } as CSSProperties}>
                    <span className="ui-td">{fmtDay(t.date)}</span><span className="ui-td">{staffName(t.staff).split(" ")[0]}</span><span className="ui-td">{t.note}</span>
                    <span className="ui-td ag-num">{fmtMins(t.minutes)}</span><span className="ui-td">{t.billable ? <Chip tone="accent">Billable</Chip> : <span className="ag-faint">Covered</span>}</span>
                  </div>
                ))}
              </div>
            </Card>
            <Card pad={false} title="Expenses">
              {exps.length === 0 ? <Empty title="No expenses" /> : (
                <div className="ui-table" style={{ "--cols": "80px minmax(140px,1fr) 80px 90px" } as CSSProperties}>
                  <div className="ui-tr is-head"><span>Date</span><span>What</span><span style={{ textAlign: "right" }}>Amount</span><span>Status</span></div>
                  {exps.map((e, i) => (
                    <div key={e.id} className="ui-tr" style={{ "--i": i } as CSSProperties}>
                      <span className="ui-td">{fmtDay(e.date)}</span><span className="ui-td">{e.kind}{e.km ? ", " + e.km + " km" : ""}</span><span className="ui-td is-num">{eur2(e.amount)}</span>
                      <span className="ui-td"><Chip tone={e.status === "approved" ? "ok" : e.status === "pending" ? "warn" : "bad"}>{e.status === "approved" ? "Approved" : e.status === "pending" ? "Waiting" : "Rejected"}</Chip></span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

      {tab === "billing" && (
        <Card pad={false} meta="Invoices are created in Sage; payments by Stripe reconcile against them (both simulated)">
          {invs.length === 0 ? <Empty title="No invoices yet" /> : (
            <div className="ui-table" style={{ "--cols": "110px minmax(200px,1.6fr) 110px 110px 110px 110px" } as CSSProperties}>
              <div className="ui-tr is-head"><span>Invoice</span><span>For</span><span>Issued</span><span style={{ textAlign: "right" }}>Total</span><span style={{ textAlign: "right" }}>Balance</span><span>Status</span></div>
              {invs.map((i, k) => (
                <div key={i.id} className="ui-tr is-click" style={{ "--i": k } as CSSProperties} onClick={() => openInvoice(i.id)}>
                  <span className="ui-td ag-num">{i.sage ?? "Draft"}</span><span className="ui-td">{i.lines.map((l) => l.label).join(", ")}</span>
                  <span className="ui-td">{i.issued ? fmtDate(i.issued) : ""}</span><span className="ui-td is-num">{eur2(i.total)}</span><span className="ui-td is-num">{eur2(balanceOf(i))}</span>
                  <span className="ui-td"><Chip tone={i.status === "paid" ? "ok" : i.status === "draft" ? "neutral" : "warn"}>{i.status === "paid" ? "Paid" : i.status === "draft" ? "Draft" : "Open"}</Chip></span>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Printable service summary (only visible when printing). */}
      <div className="ag-print" aria-hidden="true">
        <h1>Service summary: {f.name}, {f.farm}</h1>
        <p>David Tarpey Agricultural Advisory, Gort, Co. Galway · prepared {fmtDate(new Date().toISOString())}</p>
        <p>Advisor: {staffName(f.advisor)} · Contract: {f.contract.kind === "annual" ? "annual, " + eur(f.contract.fee) + ", includes " + covered.map((t) => TEMPLATES[t].short).join(", ") : "none, billed per job"}</p>
        <table><thead><tr><th>Ref</th><th>Work</th><th>Status</th><th>Lodgement</th></tr></thead>
          <tbody>{jobs.map((j) => <tr key={j.id}><td>{j.ref}</td><td>{j.title}</td><td>{JOB_STATUS[j.status][0]}</td><td>{j.submission?.ref ?? ""}</td></tr>)}</tbody></table>
        <table><thead><tr><th>Invoice</th><th>Issued</th><th>Total</th><th>Balance</th></tr></thead>
          <tbody>{invs.filter((i) => i.sage).map((i) => <tr key={i.id}><td>{i.sage}</td><td>{i.issued ? fmtDate(i.issued) : ""}</td><td>{eur2(i.total)}</td><td>{eur2(balanceOf(i))}</td></tr>)}</tbody></table>
        <p>Time logged in the last 12 months: {econ.labourHours} hours. Fictional demo data.</p>
      </div>
    </div>
  );
}
