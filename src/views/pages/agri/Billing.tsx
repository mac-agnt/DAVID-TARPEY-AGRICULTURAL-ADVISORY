/* Billing: finished work to invoices, invoices to money. Ready to invoice, the draft review,
   the annual batch, what is outstanding, debtor follow-ups and expense approvals. Sage is the
   source of truth for invoices and Stripe payments reconcile against them; both are simulated.
   Agents propose; a person approves, logs and shares. Nothing is sent from here. */
import { useState, type CSSProperties, type ReactNode } from "react";
import BrandLogo from "../../../components/BrandLogo";
import { markOf } from "../../../components/brandMarks";
import { Btn, Card, Check, Chip, Drawer, Empty, PageHead, SectionHead, Seg, Stat, type Tone } from "../../../components/ui";
import { billingFindings } from "../../../logic/agri/agents";
import { RATES, type Expense, type FollowUp, type Invoice } from "../../../logic/agri/model";
import { dayIso } from "../../../logic/agri/seed";
import {
  addFollowUp, approveBatch, approveInvoice, balanceOf, batchRows, createBatch, debtors, decideExpense, discardDraft, draftInvoice,
  eur, eur2, farmerOf, fmtDate, fmtDay, fmtMins, invoiceOf, jobOf, readyToBill, recordPayment, scheduleChase, setUi, staffName, toast, useAgri,
  type AgriState, type Billable,
} from "../../../logic/agri/store";
import { AgentPanel, Area, FarmerCell, FarmerSelect, Field, G, Gly, Input, JobLink, KV, Select, Timeline, Who, cls } from "./bits";
import "../../../styles/agri-billing.css";

type Extras = Record<string, Billable[]>;
type Debt = ReturnType<typeof debtors>[number];
type Method = "Stripe" | "Bank transfer" | "Cheque";

const CAMPAIGN = "ACRES 2026";
const PRACTICE = { name: "David Tarpey Agricultural Advisory", place: "Gort, Co. Galway" };
const VIEW_IDS = ["ready", "drafts", "batches", "outstanding", "debtors", "expenses"];
const round2 = (n: number) => Math.round(n * 100) / 100;
const plural = (n: number, one: string, many = one + "s") => n + " " + (n === 1 ? one : many);
const sum = (xs: number[]) => xs.reduce((t, x) => t + x, 0);
const first = (name: string) => name.split(" ")[0];

/* ── shared bits ─────────────────────────────────────────────────────── */

/** A tool's own mark on its tile, or nothing when the mark is not on file. */
function ToolMark({ tool, size = 14 }: { tool: string; size?: number }) {
  const m = markOf(tool);
  if (!m) return null;
  return (
    <span className="agb-tile" style={{ background: m.tile, width: size + 10, height: size + 10 }} title={m.name}>
      <BrandLogo tool={tool} size={size} />
    </span>
  );
}

function SourceNote() {
  return (
    <p className="agb-source">
      <ToolMark tool="Sage" />
      <ToolMark tool="Stripe" />
      <span>Sage is the source of truth for invoices. Stripe payments reconcile against Sage-issued invoices. Both are simulated in this demo.</span>
    </p>
  );
}

async function copyLink(text: string) {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      toast("Payment link copied. Share it with the farmer yourself.");
      return;
    }
  } catch {
    /* fall through to the manual hint */
  }
  toast("Copy is not available here. The link is " + text);
}

function PayLink({ inv }: { inv: Invoice }) {
  if (!inv.payLink) return null;
  return (
    <div className="agr-stack" style={{ gap: 6 }}>
      <div className="agb-link">
        <ToolMark tool="Stripe" />
        <Gly d={G.link} />
        <code>{inv.payLink}</code>
        <Btn size="sm" onClick={() => copyLink(inv.payLink!)}>Copy link</Btn>
      </div>
      <span className="ag-faint">Simulated Stripe payment link. Not sent: share it with the farmer yourself.</span>
    </div>
  );
}

function InvoiceDoc({ inv }: { inv: Invoice }) {
  const f = farmerOf(inv.farmerId);
  return (
    <article className="ag-invoice" aria-label="Invoice preview">
      <div className="ag-invoice-head">
        <div>
          <b>{PRACTICE.name}</b>
          <div className="ag-small">{PRACTICE.place}</div>
        </div>
        <div className="agb-inv-meta">
          {inv.status === "draft" ? <span className="ag-draft-mark">Draft</span> : <span className="agb-sage"><ToolMark tool="Sage" size={12} />{inv.sage}</span>}
          <div>{inv.issued ? "Issued " + fmtDate(inv.issued) : "Prepared " + fmtDate(inv.created)}</div>
          {inv.due && <div>Due {fmtDate(inv.due)}</div>}
        </div>
      </div>
      <div className="agb-bill-to">
        <small>Bill to</small>
        <b>{f?.name ?? "Unknown farmer"}</b>
        {f && <div className="ag-small">{f.farm}, {f.townland}</div>}
      </div>
      <div className="ag-invoice-lines">
        {inv.lines.map((l, i) => (
          <div key={i}>
            <span>{l.label}</span>
            <span className="ag-num">{eur2(l.amount)}</span>
          </div>
        ))}
      </div>
      <div className="ag-invoice-tot">
        <span className="ag-small">Net <span className="ag-num">{eur2(inv.net)}</span></span>
        <span className="ag-small">VAT {Math.round(RATES.vat * 100)}% <span className="ag-num">{eur2(inv.vat)}</span></span>
        <b className="ag-num">{eur2(inv.total)}</b>
      </div>
    </article>
  );
}

/* ── page ────────────────────────────────────────────────────────────── */

export default function Billing({ v }: { v: any }) {
  void v;
  const a = useAgri();
  const view = VIEW_IDS.includes(a.ui.billing.view) ? a.ui.billing.view : "ready";
  const sel = a.ui.billing.sel;
  const [extras, setExtras] = useState<Extras>({});
  const [issuedHere, setIssuedHere] = useState<string[]>([]);
  const [addOpen, setAddOpen] = useState(false);

  const found = billingFindings(a);
  const extraItems = Object.values(extras).flat();
  const readyTotal = found.readyTotal + sum(extraItems.map((b) => b.amount)) + sum(found.batchOk.map((r) => r.amount));
  const drafts = a.invoices.filter((i) => i.status === "draft");
  const pendingExp = a.expenses.filter((e) => e.status === "pending");
  const readyFarmers = new Set([...found.ready.map((b) => b.farmerId), ...Object.keys(extras).filter((k) => extras[k].length)]);
  const needsChase = found.debt.filter((d) => d.age > 30 || found.broken.includes(d));

  const go = (next: string, s: string | null = null) => setUi("billing", { view: next, sel: s });
  const issued = (ids: string[]) => setIssuedHere((xs) => [...xs, ...ids.filter((id) => !xs.includes(id))]);

  const items = [
    { id: "ready", label: "Ready to invoice", count: readyFarmers.size || undefined },
    { id: "drafts", label: "Drafts", count: drafts.length || undefined },
    { id: "batches", label: "Annual batches", count: found.batchOk.length || undefined },
    { id: "outstanding", label: "Outstanding", count: found.debt.length || undefined },
    { id: "debtors", label: "Debtor follow-ups", count: needsChase.length || undefined },
    { id: "expenses", label: "Expense approvals", count: pendingExp.length || undefined },
  ];

  return (
    <div className="ui-page is-wide">
      <PageHead
        title="Billing"
        sub={eur(readyTotal) + " ready to invoice · " + plural(drafts.length, "draft") + " · " + eur(found.debtTotal) + " outstanding"}
        actions={<Btn variant="primary" icon={<Gly d={G.plus} />} onClick={() => setAddOpen(true)}>Add a chargeable service</Btn>}
      >
        <Seg label="Billing views" items={items} value={view} onPick={(id) => go(id)} />
        <SourceNote />
      </PageHead>

      {view === "ready" && <ReadyView a={a} extras={extras} setExtras={setExtras} go={go} />}
      {view === "drafts" && <DraftsView a={a} sel={sel} issuedHere={issuedHere} onIssued={issued} go={go} />}
      {view === "batches" && <BatchView a={a} issuedHere={issuedHere} onIssued={issued} go={go} />}
      {view === "outstanding" && <OutstandingView a={a} sel={sel} go={go} />}
      {view === "debtors" && <DebtorsView a={a} sel={sel} go={go} />}
      {view === "expenses" && <ExpensesView a={a} />}

      <AddServiceDrawer
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onAdd={(b) => {
          setExtras((x) => ({ ...x, [b.farmerId]: [...(x[b.farmerId] ?? []), b] }));
          setAddOpen(false);
          go("ready");
          toast(b.label + " added for " + (farmerOf(b.farmerId)?.name ?? "the farmer") + ". Draft the invoice when ready.");
        }}
      />
    </div>
  );
}

/* ── add a chargeable service (head action) ──────────────────────────── */

function AddServiceDrawer({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (b: Billable) => void }) {
  const [farmerId, setFarmerId] = useState("");
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const n = Number(amount);
  const ok = !!farmerId && !!label.trim() && n > 0;
  const submit = () => {
    if (!ok) return;
    onAdd({ key: "adhoc-" + Date.now(), farmerId, label: label.trim(), amount: round2(n), kind: "time" });
    setFarmerId("");
    setLabel("");
    setAmount("");
  };
  return (
    <Drawer open={open} onClose={onClose} title="Add a chargeable service" sub="Work outside a contract that has no milestone to carry it.">
      <div className="agr-stack">
        <div className="ag-form">
          <Field label="Farmer" wide>
            <FarmerSelect value={farmerId} onChange={setFarmerId} />
          </Field>
          <Field label="Service" wide help="As it should read on the invoice.">
            <Input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Land transfer advice" />
          </Field>
          <Field label="Amount, net of VAT" help={n > 0 ? eur2(round2(n * (1 + RATES.vat))) + " with VAT" : "VAT at 23% is added on the invoice."}>
            <Input type="number" min={0} step={5} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="240" />
          </Field>
        </div>
        <p className="ag-small">It joins the farmer's work in Ready to invoice. Nothing reaches Sage until you draft and approve the invoice.</p>
        <div className="agr-row">
          <Btn variant="primary" disabled={!ok} onClick={submit}>Add to ready items</Btn>
          <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        </div>
      </div>
    </Drawer>
  );
}

/* ── 1. Ready to invoice ─────────────────────────────────────────────── */

function ReadyView({ a, extras, setExtras, go }: { a: AgriState; extras: Extras; setExtras: (fn: (x: Extras) => Extras) => void; go: (v: string, s?: string | null) => void }) {
  const ready = readyToBill(a);
  const [off, setOff] = useState<Set<string>>(new Set());
  const [adding, setAdding] = useState<string | null>(null);
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const batchOk = batchRows(CAMPAIGN, a).filter((r) => r.ok);

  const groups = new Map<string, Billable[]>();
  ready.forEach((b) => groups.set(b.farmerId, [...(groups.get(b.farmerId) ?? []), b]));
  Object.entries(extras).forEach(([fid, list]) => { if (list.length) groups.set(fid, [...(groups.get(fid) ?? []), ...list]); });
  const ordered = [...groups.entries()].sort((x, y) => sum(y[1].map((b) => b.amount)) - sum(x[1].map((b) => b.amount)));
  const total = sum(ordered.flatMap(([, l]) => l.map((b) => b.amount)));

  const toggle = (key: string, on: boolean) => setOff((s) => { const n = new Set(s); if (on) n.delete(key); else n.add(key); return n; });
  const timeMins = (b: Billable) => sum(a.time.filter((t) => b.timeIds?.includes(t.id)).map((t) => t.minutes));

  const evidence = [
    ...ready.filter((b) => b.kind === "time").map((b) => {
      const latest = a.time.filter((t) => b.timeIds?.includes(t.id)).sort((x, y) => y.date.localeCompare(x.date))[0];
      return { quote: latest?.note ?? "", finding: (farmerOf(b.farmerId)?.name ?? "A farmer") + " has " + fmtMins(timeMins(b)) + " of advisory time outside the annual contract" };
    }),
    ...ready.filter((b) => b.kind === "milestone").slice(0, 4).map((b) => {
      const j = jobOf(b.jobId);
      return { quote: "", finding: (j ? j.ref + ", " + (farmerOf(b.farmerId)?.name ?? "") + ": " : "") + b.label.split(" · ")[0] + " is complete, " + eur(b.amount) };
    }),
    { quote: "", finding: "Duplicate check: milestones already on an invoice, draft or issued, never appear here" },
  ];

  const draft = (fid: string, list: Billable[]) => {
    const pick = list.filter((b) => !off.has(b.key));
    const inv = draftInvoice(fid, pick);
    if (!inv) { toast("Nothing selected to draft"); return; }
    const used = new Set(pick.map((b) => b.key));
    setExtras((x) => ({ ...x, [fid]: (x[fid] ?? []).filter((b) => !used.has(b.key)) }));
    toast("Draft invoice for " + (farmerOf(fid)?.name ?? "the farmer") + " ready to review");
    go("drafts", inv.id);
  };

  const addLine = (fid: string) => {
    const n = Number(amount);
    if (!label.trim() || !(n > 0)) return;
    const b: Billable = { key: "adhoc-" + Date.now(), farmerId: fid, label: label.trim(), amount: round2(n), kind: "time" };
    setExtras((x) => ({ ...x, [fid]: [...(x[fid] ?? []), b] }));
    setLabel(""); setAmount(""); setAdding(null);
  };

  return (
    <div className="agb-ready">
      {(ready.length > 0 || batchOk.length > 0) && (
        <AgentPanel
          agent="billing"
          state="waiting"
          title={ready.length
            ? eur(sum(ready.map((b) => b.amount))) + " of finished work is not on an invoice yet, across " + plural(new Set(ready.map((b) => b.farmerId)).size, "farmer")
            : "Everything finished is invoiced, apart from the annual batch"}
          evidence={ready.length ? evidence : undefined}
          actions={batchOk.length > 0 ? <Btn size="sm" onClick={() => go("batches")}>Open the {CAMPAIGN} batch, {plural(batchOk.length, "annual fee")}</Btn> : undefined}
        >
          {ready.length > 0 && "Each farmer's items are selected. Untick anything that should wait, then draft the invoice for review."}
        </AgentPanel>
      )}

      {ordered.length === 0 ? (
        <Card>
          <Empty icon={<Gly d={G.check} size={18} />} title="Nothing waiting to be invoiced" sub="Completed milestones and extra billable time land here as soon as the work is done." />
        </Card>
      ) : (
        <>
          <SectionHead title="By farmer" meta={plural(ordered.length, "farmer") + ", " + eur(total) + " net"} />
          {ordered.map(([fid, list], gi) => {
            const f = farmerOf(fid);
            const pick = list.filter((b) => !off.has(b.key));
            return (
              <Card key={fid} className="agb-group" style={{ "--i": gi } as CSSProperties}>
                <div className="agb-group-head">
                  <FarmerCell id={fid} />
                  <div className="agr-row">
                    <Chip tone={f?.contract.kind === "annual" ? "ok" : "neutral"}>{f?.contract.kind === "annual" ? "Annual contract, " + eur(f.contract.fee) : "No annual contract"}</Chip>
                    <span className="agb-amt">{eur2(sum(pick.map((b) => b.amount)))}</span>
                  </div>
                </div>
                <div className="agb-items">
                  {list.map((b) => {
                    const j = jobOf(b.jobId);
                    const on = !off.has(b.key);
                    const adhoc = b.key.startsWith("adhoc-");
                    return (
                      <div key={b.key} className={cls("agb-item", !on && "is-off")}>
                        <Check checked={on} onChange={(n) => toggle(b.key, n)} label={"Include " + b.label} />
                        <div style={{ minWidth: 0 }}>
                          <b>{b.label.split(" · ")[0]}</b>
                          <small>
                            {b.kind === "milestone" && j && <><JobLink job={j} /><span>{j.title}</span></>}
                            {b.kind === "time" && !adhoc && <span>{plural(b.timeIds?.length ?? 0, "time entry", "time entries")} outside the contract</span>}
                            {adhoc && <>
                              <span>Chargeable service you added</span>
                              <button type="button" className="ag-link" onClick={() => setExtras((x) => ({ ...x, [fid]: (x[fid] ?? []).filter((y) => y.key !== b.key) }))}>Remove</button>
                            </>}
                          </small>
                        </div>
                        <span className="agb-amt">{eur2(b.amount)}</span>
                      </div>
                    );
                  })}
                </div>
                {adding === fid && (
                  <div className="agb-add">
                    <Field label="Service">
                      <Input autoFocus value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Herd records advice" onKeyDown={(e) => e.key === "Enter" && addLine(fid)} />
                    </Field>
                    <Field label="Amount, net">
                      <Input type="number" min={0} step={5} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="120" onKeyDown={(e) => e.key === "Enter" && addLine(fid)} />
                    </Field>
                    <Btn onClick={() => addLine(fid)} disabled={!label.trim() || !(Number(amount) > 0)}>Add</Btn>
                    <Btn variant="ghost" onClick={() => setAdding(null)}>Cancel</Btn>
                  </div>
                )}
                <div className="agb-foot">
                  {adding !== fid
                    ? <Btn variant="ghost" size="sm" icon={<Gly d={G.plus} size={12} />} onClick={() => { setAdding(fid); setLabel(""); setAmount(""); }}>Add a chargeable service</Btn>
                    : <span />}
                  <div className="agr-row">
                    <span className="ag-faint">{plural(pick.length, "item")} selected, {eur2(round2(sum(pick.map((b) => b.amount)) * (1 + RATES.vat)))} with VAT</span>
                    <Btn variant="primary" size="sm" disabled={!pick.length} onClick={() => draft(fid, list)}>Draft invoice</Btn>
                  </div>
                </div>
              </Card>
            );
          })}
        </>
      )}
    </div>
  );
}

/* ── 2. Drafts and the invoice review ────────────────────────────────── */

function DraftsView({ a, sel, issuedHere, onIssued, go }: { a: AgriState; sel: string | null; issuedHere: string[]; onIssued: (ids: string[]) => void; go: (v: string, s?: string | null) => void }) {
  const drafts = a.invoices.filter((i) => i.status === "draft");
  const recent = issuedHere.map((id) => a.invoices.find((i) => i.id === id)).filter((i): i is Invoice => !!i && i.status !== "draft").reverse();
  const current = (sel && a.invoices.find((i) => i.id === sel)) || drafts[0] || null;

  if (!drafts.length && !recent.length) {
    return (
      <Card>
        <Empty icon={<Gly d={G.doc} size={18} />} title="No drafts to review" sub="Draft an invoice from Ready to invoice or the annual batch and it waits here for approval." action={<Btn onClick={() => go("ready")}>Go to Ready to invoice</Btn>} />
      </Card>
    );
  }

  const item = (inv: Invoice, i: number) => {
    const f = farmerOf(inv.farmerId);
    return (
      <button key={inv.id} type="button" className={cls("ag-list-item", current?.id === inv.id && "is-on")} style={{ "--i": i } as CSSProperties} onClick={() => go("drafts", inv.id)}>
        <div className="ag-spread">
          <b>{f?.name ?? "Unknown farmer"}</b>
          <span className="ag-num">{eur2(inv.total)}</span>
        </div>
        <p>{inv.lines.map((l) => l.label).join(", ")}</p>
        <div className="agr-row">
          {inv.status === "draft" ? <span className="ag-draft-mark">Draft</span> : <Chip tone="ok">{inv.sage}</Chip>}
          {inv.batch && <Chip>{inv.batch} batch</Chip>}
          <small>{inv.status === "draft" ? "Prepared " + fmtDay(inv.created) : "Issued " + fmtDay(inv.issued)}</small>
        </div>
      </button>
    );
  };

  return (
    <div className="ag-split">
      <div className="agr-stack">
        {drafts.length > 0 ? <div className="ag-list">{drafts.map(item)}</div> : <p className="ag-small">No drafts left to review.</p>}
        {recent.length > 0 && (
          <>
            <span className="ag-h3">Issued this session</span>
            <div className="ag-list">{recent.map((inv, i) => item(inv, i))}</div>
          </>
        )}
      </div>
      <div className="ag-detail">
        {current ? <InvoiceReview key={current.id} a={a} inv={current} onIssued={onIssued} go={go} /> : <Card><Empty title="Pick a draft to review" /></Card>}
      </div>
    </div>
  );
}

function InvoiceReview({ a, inv, onIssued, go }: { a: AgriState; inv: Invoice; onIssued: (ids: string[]) => void; go: (v: string, s?: string | null) => void }) {
  const time = a.time.filter((t) => t.invoiceId === inv.id);
  const isDraft = inv.status === "draft";
  const approve = () => {
    const no = approveInvoice(inv.id);
    if (no) { onIssued([inv.id]); toast(no + " created in Sage (simulated)"); }
  };
  const discard = () => {
    discardDraft(inv.id);
    toast("Draft discarded. Its work is back in Ready to invoice.");
    go("drafts", null);
  };
  return (
    <>
      {!isDraft && (
        <Card title={<span className="agr-row"><ToolMark tool="Sage" />{inv.sage} created in Sage</span>} meta="Simulated. The invoice in Sage is the one that counts.">
          <div className="agr-stack">
            <KV rows={[
              ["Issued", inv.issued ? fmtDate(inv.issued) : "Not yet"],
              ["Due", inv.due ? fmtDate(inv.due) : "On receipt"],
              ["Total", <span className="ag-num">{eur2(inv.total)}</span>],
              ["Balance", inv.status === "paid" ? <Chip tone="ok">Paid in full</Chip> : <span className="ag-num">{eur2(balanceOf(inv))}</span>],
            ]} />
            <PayLink inv={inv} />
            <div className="agr-row">
              <Btn size="sm" onClick={() => go("outstanding", inv.id)}>Open in Outstanding</Btn>
            </div>
          </div>
        </Card>
      )}

      <InvoiceDoc inv={inv} />

      <Card title="What this covers" meta={isDraft ? "Each line comes from finished work on the farmer's record." : undefined}>
        <div className="agb-cover">
          {inv.lines.map((l, i) => {
            const j = jobOf(l.jobId);
            return (
              <div key={i} className="agb-cover-row">
                <div style={{ minWidth: 0 }}>
                  <b className="agb-cover-label">{l.label}</b>
                  <div className="ag-small">
                    {j ? <span className="agr-row"><JobLink job={j} /><span>{j.title}{l.milestoneId ? ", milestone " + (j.milestones.find((m) => m.id === l.milestoneId)?.status === "paid" ? "paid" : "complete") : ""}</span></span>
                      : time.length && /^Additional advisory time/.test(l.label) ? plural(time.length, "time entry", "time entries") + ", " + fmtMins(sum(time.map((t) => t.minutes))) + " by " + [...new Set(time.map((t) => staffName(t.staff)))].join(" and ")
                      : "Chargeable service added by hand"}
                  </div>
                </div>
                <span className="ag-num">{eur2(l.amount)}</span>
              </div>
            );
          })}
        </div>
      </Card>

      {isDraft && (
        <Card>
          <div className="agr-stack">
            <p className="ag-small">Approving creates the invoice in Sage with the next number and a Stripe payment link. Both are simulated. Nothing goes to the farmer from here.</p>
            <div className="agr-row">
              <Btn variant="primary" icon={<Gly d={G.check} />} onClick={approve}>Approve and create in Sage</Btn>
              <Btn variant="ghost" onClick={discard}>Discard draft</Btn>
            </div>
          </div>
        </Card>
      )}
    </>
  );
}

/* ── 3. Annual billing batch ─────────────────────────────────────────── */

function BatchView({ a, issuedHere, onIssued, go }: { a: AgriState; issuedHere: string[]; onIssued: (ids: string[]) => void; go: (v: string, s?: string | null) => void }) {
  const rows = batchRows(CAMPAIGN, a);
  const [off, setOff] = useState<Set<string>>(new Set());
  const invOf = (r: (typeof rows)[number]) => a.invoices.find((i) => i.id === r.job.milestones[0]?.invoiceId);
  const eligible = rows.filter((r) => r.ok);
  const inDraft = rows.filter((r) => !r.ok && invOf(r)?.status === "draft");
  const issuedNow = rows.filter((r) => !r.ok && !!invOf(r) && invOf(r)!.status !== "draft" && issuedHere.includes(invOf(r)!.id));
  const held = rows.filter((r) => !r.ok && !inDraft.includes(r) && !issuedNow.includes(r));
  const chosen = eligible.filter((r) => !off.has(r.job.id));
  const net = sum(chosen.map((r) => r.amount));
  const vat = round2(net * RATES.vat);
  const batchDrafts = a.invoices.filter((i) => i.batch === CAMPAIGN && i.status === "draft");

  const toggle = (id: string, on: boolean) => setOff((s) => { const n = new Set(s); if (on) n.delete(id); else n.add(id); return n; });
  const all = chosen.length === eligible.length;

  const prepare = () => {
    const made = createBatch(chosen.map((r) => r.job.id), CAMPAIGN);
    toast("Prepared " + plural(made.length, "draft invoice") + " for " + CAMPAIGN + ", " + eur(sum(made.map((i) => i.net))) + " net");
  };
  const approveAll = () => {
    const ids = batchDrafts.map((i) => i.id);
    approveBatch(ids);
    onIssued(ids);
    const nos = ids.map((id) => invoiceOf(id)?.sage).filter((s): s is string => !!s);
    toast(plural(nos.length, "invoice") + " created in Sage (simulated)" + (nos.length > 1 ? ", " + nos[0] + " to " + nos[nos.length - 1] : nos.length ? ", " + nos[0] : ""));
  };

  const title = eligible.length
    ? rows.length + " " + CAMPAIGN + " annual applications are complete. " + eligible.length + " can be billed now."
    : batchDrafts.length ? plural(batchDrafts.length, "draft") + " from the " + CAMPAIGN + " batch wait for your approval"
    : "The " + CAMPAIGN + " batch is billed";

  return (
    <div className="agr-stack" style={{ gap: 14 }}>
      <AgentPanel
        agent="billing"
        state={eligible.length || batchDrafts.length ? "waiting" : "complete"}
        title={title}
        evidence={[
          { quote: "", finding: plural(rows.length, "annual application") + " in " + CAMPAIGN + " are marked complete or lodged" },
          ...(eligible.length ? [{ quote: "", finding: eligible.length + " have reviewer approval and a lodgement reference on file, total " + eur(sum(eligible.map((r) => r.amount))) + " net" }] : []),
          ...held.map((r) => ({ quote: "", finding: r.farmer.name + " (" + r.job.ref + "): " + r.reason })),
          { quote: "", finding: "Duplicate check: no milestone is billed twice" },
        ]}
      >
        {eligible.length > 0 && "All eligible rows are selected. Untick any you want to hold, then prepare the drafts. Each draft still needs your approval before it reaches Sage."}
      </AgentPanel>

      {eligible.length > 0 && (
        <Card pad={false} title="Ready for the batch" meta={plural(eligible.length, "eligible application")}>
          <div className="agb-scroll">
            <div className="ui-table" style={{ "--cols": "28px minmax(0,1.6fr) 80px minmax(0,1.1fr) minmax(0,1fr) 100px" } as CSSProperties}>
              <div className="ui-tr is-head">
                <Check checked={all} mixed={!all && chosen.length > 0} onChange={(n) => setOff(n ? new Set() : new Set(eligible.map((r) => r.job.id)))} label="Select all eligible" />
                <span className="ui-td">Farmer</span>
                <span className="ui-td">Job</span>
                <span className="ui-td">Reviewer approval</span>
                <span className="ui-td">Lodgement</span>
                <span className="ui-td is-num">Fee</span>
              </div>
              {eligible.map((r, i) => (
                <div key={r.job.id} className={cls("ui-tr", !off.has(r.job.id) && "is-selected")} style={{ "--i": i } as CSSProperties}>
                  <Check checked={!off.has(r.job.id)} onChange={(n) => toggle(r.job.id, n)} label={"Include " + r.farmer.name} />
                  <span className="ui-td"><FarmerCell id={r.farmer.id} /></span>
                  <span className="ui-td"><JobLink job={r.job} /></span>
                  <span className="ui-td">{staffName(r.job.review?.approvedBy)}{r.job.review?.approvedAt ? ", " + fmtDay(r.job.review.approvedAt) : ""}</span>
                  <span className="ui-td">{r.job.submission?.ref ?? "On file"}</span>
                  <span className="ui-td is-num">{eur2(r.amount)}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="agb-batch-foot">
            <div className="agb-totals">
              <span>Selected<b>{chosen.length} of {eligible.length}</b></span>
              <span>Net<b>{eur2(net)}</b></span>
              <span>VAT<b>{eur2(vat)}</b></span>
              <span>Total<b>{eur2(round2(net + vat))}</b></span>
            </div>
            <div className="agr-row">
              <span className="ag-faint"><Gly d={G.check} size={12} /> Duplicate check: no milestone is billed twice</span>
              <Btn variant="primary" disabled={!chosen.length} onClick={prepare}>Prepare {plural(chosen.length, "draft invoice")}</Btn>
            </div>
          </div>
        </Card>
      )}

      {batchDrafts.length > 0 && (
        <Card
          pad={false}
          title="Drafts from this batch"
          meta={plural(batchDrafts.length, "draft") + ", " + eur2(sum(batchDrafts.map((i) => i.net))) + " net, " + eur2(sum(batchDrafts.map((i) => i.total))) + " with VAT"}
          actions={<Btn variant="primary" icon={<Gly d={G.check} />} onClick={approveAll}>Approve all {batchDrafts.length} in Sage</Btn>}
        >
          <div className="ui-table" style={{ "--cols": "minmax(0,1.6fr) minmax(0,1.2fr) 90px 100px 100px" } as CSSProperties}>
            <div className="ui-tr is-head">
              <span className="ui-td">Farmer</span>
              <span className="ui-td">Line</span>
              <span className="ui-td">Status</span>
              <span className="ui-td is-num">Net</span>
              <span className="ui-td is-num">Total</span>
            </div>
            {batchDrafts.map((inv, i) => (
              <div key={inv.id} className="ui-tr is-click" style={{ "--i": i } as CSSProperties} onClick={() => go("drafts", inv.id)}>
                <span className="ui-td"><FarmerCell id={inv.farmerId} /></span>
                <span className="ui-td">{inv.lines.map((l) => l.label).join(", ")}</span>
                <span className="ui-td"><span className="ag-draft-mark">Draft</span></span>
                <span className="ui-td is-num">{eur2(inv.net)}</span>
                <span className="ui-td is-num">{eur2(inv.total)}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {held.length > 0 && (
        <Card title="Held back" meta="Left out of the batch, with the reason">
          <div>
            {held.map((r) => {
              const inv = invOf(r);
              return (
                <div key={r.job.id} className="agb-ex">
                  <FarmerCell id={r.farmer.id} />
                  <JobLink job={r.job} />
                  <div className="agr-stack" style={{ gap: 4 }}>
                    <span><Chip tone="warn">{r.reason}</Chip></span>
                    <span className="ag-small">
                      {inv?.sage ? "Already billed on " + inv.sage + ", so it stays out of this run."
                        : !r.job.review?.approvedBy ? "Lodged, but the review was never signed. Get it signed on the job and it joins the next run."
                        : "Finish the job first."}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {issuedNow.length > 0 && (
        <Card pad={false} title="Issued from this batch" meta="Payment links are in Outstanding. Not sent: share them with farmers yourself.">
          <div className="ui-table" style={{ "--cols": "minmax(0,1.6fr) 110px 110px 100px" } as CSSProperties}>
            {issuedNow.map((r, i) => {
              const inv = invOf(r)!;
              return (
                <div key={r.job.id} className="ui-tr is-click" style={{ "--i": i } as CSSProperties} onClick={() => go("outstanding", inv.id)}>
                  <span className="ui-td"><FarmerCell id={r.farmer.id} /></span>
                  <span className="ui-td">{inv.sage}</span>
                  <span className="ui-td">Due {fmtDay(inv.due)}</span>
                  <span className="ui-td is-num">{eur2(inv.total)}</span>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {!eligible.length && !batchDrafts.length && !held.length && !issuedNow.length && (
        <Card><Empty title={"No applications in " + CAMPAIGN} sub="Completed annual applications appear here, ready to bill as one batch." /></Card>
      )}
    </div>
  );
}

/* ── 4. Outstanding ──────────────────────────────────────────────────── */

const BUCKETS: { id: string; label: string; tone?: Tone }[] = [
  { id: "0-30", label: "0 to 30 days" },
  { id: "31-60", label: "31 to 60 days" },
  { id: "61-90", label: "61 to 90 days", tone: "warn" },
  { id: "90+", label: "Over 90 days", tone: "bad" },
];

const lastFollow = (inv: Invoice): FollowUp | undefined => inv.followUps[inv.followUps.length - 1];

function OutstandingView({ a, sel, go }: { a: AgriState; sel: string | null; go: (v: string, s?: string | null) => void }) {
  const debt = debtors(a);
  const open = sel ? a.invoices.find((i) => i.id === sel && i.status !== "draft") ?? null : null;
  return (
    <div className="agr-stack" style={{ gap: 14 }}>
      <div className="ui-grid is-4">
        {BUCKETS.map((b, i) => {
          const list = debt.filter((d) => d.bucket === b.id);
          const total = sum(list.map((d) => d.balance));
          return (
            <Card key={b.id} style={{ "--i": i } as CSSProperties}>
              <Stat label={b.label} value={eur(total)} note={plural(list.length, "invoice")} tone={total > 0 ? b.tone : undefined} />
            </Card>
          );
        })}
      </div>

      <Card pad={false} title="Outstanding invoices" meta={plural(debt.length, "invoice") + ", " + eur2(sum(debt.map((d) => d.balance))) + " to collect. Oldest first."}>
        {debt.length === 0 ? (
          <Empty icon={<Gly d={G.check} size={18} />} title="Nothing outstanding" sub="Every Sage invoice is paid." />
        ) : (
          <div className="agb-scroll">
            <div className="ui-table" style={{ "--cols": "96px minmax(0,1.5fr) 92px 64px 100px minmax(0,1.3fr) 100px" } as CSSProperties}>
              <div className="ui-tr is-head">
                <span className="ui-td">Sage no.</span>
                <span className="ui-td">Farmer</span>
                <span className="ui-td">Issued</span>
                <span className="ui-td is-num">Age</span>
                <span className="ui-td is-num">Balance</span>
                <span className="ui-td">Last follow-up</span>
                <span className="ui-td">Next chase</span>
              </div>
              {debt.map((d, i) => {
                const lf = lastFollow(d.inv);
                return (
                  <div key={d.inv.id} className={cls("ui-tr is-click", sel === d.inv.id && "is-selected")} style={{ "--i": i } as CSSProperties} onClick={() => go("outstanding", d.inv.id)}>
                    <span className="ui-td"><span className="ag-num">{d.inv.sage}</span></span>
                    <span className="ui-td"><FarmerCell id={d.inv.farmerId} /></span>
                    <span className="ui-td">{d.inv.issued ? fmtDate(d.inv.issued) : ""}</span>
                    <span className={cls("ui-td is-num", d.age > 90 ? "ag-bad" : d.age > 60 && "ag-warn")}>{d.age} d</span>
                    <span className="ui-td is-num">{eur2(d.balance)}</span>
                    <span className="ui-td">{lf ? lf.kind + ", " + fmtDay(lf.at) : <span className="ag-faint">None yet</span>}</span>
                    <span className="ui-td">{d.inv.nextChase ? fmtDay(d.inv.nextChase) : <span className="ag-faint">Not set</span>}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Card>

      <Drawer
        open={!!open}
        onClose={() => go("outstanding", null)}
        title={open ? (open.sage ?? "Invoice") + ", " + (farmerOf(open.farmerId)?.name ?? "") : ""}
        sub={open ? (open.status === "paid" ? "Paid in full" : eur2(balanceOf(open)) + " outstanding") : undefined}
      >
        {open && <PaymentPanel key={open.id} inv={open} go={go} />}
      </Drawer>
    </div>
  );
}

function PaymentPanel({ inv, go }: { inv: Invoice; go: (v: string, s?: string | null) => void }) {
  const bal = balanceOf(inv);
  const [amount, setAmount] = useState(String(bal));
  const [method, setMethod] = useState<Method>("Bank transfer");
  const n = Number(amount);
  const record = (amt: number, m: Method) => {
    const take = round2(Math.min(amt, balanceOf(inv)));
    if (!(take > 0)) return;
    recordPayment(inv.id, take, m);
    const left = round2(balanceOf(invoiceOf(inv.id) ?? inv));
    toast(m === "Stripe"
      ? eur2(take) + " received by Stripe on " + inv.sage + ", reconciled to the Sage invoice (simulated)" + (left <= 0 ? ". Paid in full." : "")
      : eur2(take) + " by " + m.toLowerCase() + " recorded against " + inv.sage + (left <= 0 ? ". Paid in full." : ""));
    setAmount(String(Math.max(0, left)));
  };
  return (
    <div className="agr-stack" style={{ gap: 18 }}>
      <KV rows={[
        ["Farmer", farmerOf(inv.farmerId)?.name ?? ""],
        ["Sage invoice", inv.sage ?? "Not in Sage"],
        ["Issued", inv.issued ? fmtDate(inv.issued) : ""],
        ["Due", inv.due ? fmtDate(inv.due) : ""],
        ["Total", <span className="ag-num">{eur2(inv.total)}</span>],
        ["Balance", bal > 0 ? <span className="ag-num">{eur2(bal)}</span> : <Chip tone="ok">Paid in full</Chip>],
      ]} />

      <div className="agr-stack" style={{ gap: 8 }}>
        <span className="ag-h3">Lines</span>
        <div className="agb-cover">
          {inv.lines.map((l, i) => {
            const j = jobOf(l.jobId);
            return (
              <div key={i} className="agb-cover-row">
                <span className="agr-row" style={{ minWidth: 0 }}>{l.label}{j && <JobLink job={j} />}</span>
                <span className="ag-num">{eur2(l.amount)}</span>
              </div>
            );
          })}
          <div className="agb-cover-row"><span className="ag-small">VAT {Math.round(RATES.vat * 100)}%</span><span className="ag-num">{eur2(inv.vat)}</span></div>
        </div>
      </div>

      <div className="agr-stack" style={{ gap: 8 }}>
        <span className="ag-h3">Payments</span>
        {inv.payments.length === 0 ? <span className="ag-small">No payments yet.</span> : (
          <div className="agb-cover">
            {inv.payments.map((p) => (
              <div key={p.id} className="agb-cover-row">
                <span className="agr-row">{p.method === "Stripe" && <ToolMark tool="Stripe" size={12} />}{p.method}, {fmtDay(p.at)}<span className="ag-faint">{p.ref}</span></span>
                <span className="ag-num">{eur2(p.amount)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {bal > 0 && (
        <>
          <PayLink inv={inv} />
          <div className="agr-stack" style={{ gap: 10 }}>
            <span className="ag-h3">Record a payment</span>
            <div className="ag-form">
              <Field label="Amount" help={"Balance " + eur2(bal)}>
                <Input type="number" min={0} step={0.01} value={amount} onChange={(e) => setAmount(e.target.value)} />
              </Field>
              <Field label="Method" help={method === "Stripe" ? "Reconciles to the Sage invoice (simulated)." : "Matched by hand to the bank lodgement."}>
                <Select value={method} onChange={(e) => setMethod(e.target.value as Method)}>
                  <option>Bank transfer</option>
                  <option>Stripe</option>
                  <option>Cheque</option>
                </Select>
              </Field>
            </div>
            <div className="agr-row">
              <Btn variant="primary" disabled={!(n > 0)} onClick={() => record(n, method)}>Record payment</Btn>
              <Btn onClick={() => record(bal, "Stripe")}>Simulate Stripe payment</Btn>
            </div>
          </div>
        </>
      )}

      <div className="agr-row">
        <Btn variant="ghost" size="sm" onClick={() => go("debtors", inv.id)}>Follow-ups for this invoice</Btn>
      </div>
    </div>
  );
}

/* ── 5. Debtor follow-ups ────────────────────────────────────────────── */

interface Suggestion { line: string; detail: string; date: string; tone: Tone; broken?: string }

function suggest(d: Debt): Suggestion {
  const today = dayIso(0);
  const inv = d.inv;
  const name = first(farmerOf(inv.farmerId)?.name ?? "the farmer");
  const promised = [...inv.followUps].reverse().find((f) => f.promise);
  const calls = inv.followUps.filter((f) => f.kind === "Call");
  const last = lastFollow(inv);
  if (promised?.promise && promised.promise < today)
    return { line: "Promise missed on " + fmtDay(promised.promise) + ": call, not email", detail: name + " promised to pay by " + fmtDay(promised.promise) + " and nothing has come in. A call gets a new date; another email will not.", date: dayIso(1), tone: "bad", broken: promised.promise };
  if (promised?.promise)
    return { line: "Promise to pay " + fmtDay(promised.promise) + ": hold until then", detail: "Check Stripe and the bank the day after. Chase only if nothing has arrived.", date: dayIso(Math.max(1, Math.round((new Date(promised.promise + "T12:00:00").getTime() - new Date(today + "T12:00:00").getTime()) / 86400000) + 1)), tone: "neutral" };
  if (d.age > 60 && !calls.length)
    return { line: "Over 60 days and no call on record: ring " + name, detail: "Emails have not moved it. A short call usually gets a date.", date: dayIso(1), tone: "warn" };
  if (!inv.followUps.length)
    return { line: "No reminder yet: send the payment link", detail: "Copy the Stripe link from the invoice and email it to " + name + " yourself.", date: dayIso(d.age > 30 ? 1 : 3), tone: d.age > 30 ? "warn" : "neutral" };
  return { line: "Last contact " + fmtDay(last!.at) + ": one more reminder", detail: "A second reminder with the payment link, then a call if it is still open next week.", date: dayIso(3), tone: "neutral" };
}

function DebtorsView({ a, sel, go }: { a: AgriState; sel: string | null; go: (v: string, s?: string | null) => void }) {
  const debt = debtors(a);
  const rank = (d: Debt) => { const s = suggest(d); return (s.tone === "bad" ? 3000 : s.tone === "warn" ? 2000 : 0) + d.age; };
  const list = [...debt].sort((x, y) => rank(y) - rank(x));
  const current = list.find((d) => d.inv.id === sel) ?? list[0];
  if (!current) return <Card><Empty icon={<Gly d={G.check} size={18} />} title="No debtors to follow up" sub="Every Sage invoice is paid." /></Card>;
  return (
    <div className="ag-split">
      <div className="ag-list">
        {list.map((d, i) => {
          const s = suggest(d);
          return (
            <button key={d.inv.id} type="button" className={cls("ag-list-item", current.inv.id === d.inv.id && "is-on")} style={{ "--i": i } as CSSProperties} onClick={() => go("debtors", d.inv.id)}>
              <div className="ag-spread">
                <b>{farmerOf(d.inv.farmerId)?.name ?? "Unknown farmer"}</b>
                <span className="ag-num">{eur2(d.balance)}</span>
              </div>
              <p className={s.tone === "bad" ? "ag-bad" : s.tone === "warn" ? "ag-warn" : undefined}>{s.line}</p>
              <small>{d.inv.sage}, {d.age} days{d.inv.nextChase ? ", next chase " + fmtDay(d.inv.nextChase) : ""}</small>
            </button>
          );
        })}
      </div>
      <div className="ag-detail">
        <DebtorDetail key={current.inv.id} d={current} go={go} />
      </div>
    </div>
  );
}

function DebtorDetail({ d, go }: { d: Debt; go: (v: string, s?: string | null) => void }) {
  const inv = d.inv;
  const s = suggest(d);
  const today = dayIso(0);
  const [kind, setKind] = useState<FollowUp["kind"]>(s.tone === "bad" || s.tone === "warn" ? "Call" : "Email");
  const [note, setNote] = useState("");
  const [promise, setPromise] = useState("");
  const [chase, setChase] = useState(inv.nextChase ?? s.date);
  const lf = lastFollow(inv);

  const log = () => {
    if (!note.trim()) return;
    addFollowUp(inv.id, { kind, note: note.trim(), promise: promise || undefined });
    toast(kind + " logged on " + inv.sage + (promise ? ", promise to pay " + fmtDay(promise) : ""));
    setNote(""); setPromise("");
  };
  const schedule = (date: string) => {
    if (!date) return;
    scheduleChase(inv.id, date);
    setChase(date);
    toast("Next chase on " + inv.sage + " set for " + fmtDay(date));
  };

  const history = [...inv.followUps].reverse().map((f) => {
    const broken = !!f.promise && f.promise < today;
    return {
      at: fmtDay(f.at),
      who: staffName(f.by),
      tone: broken ? "warn" : f.kind === "Call" ? "accent" : undefined,
      text: (
        <>
          <b>{f.kind}</b>: {f.note}
          {f.promise && <span className={cls("agb-promise", broken && "is-broken")}>{broken ? "Promise to pay " + fmtDay(f.promise) + " missed" : "Promise to pay " + fmtDay(f.promise)}</span>}
        </>
      ) as ReactNode,
    };
  });

  return (
    <>
      <Card>
        <div className="ag-spread" style={{ alignItems: "flex-start" }}>
          <FarmerCell id={inv.farmerId} />
          <div className="agb-inv-meta">
            <b className="ag-num agb-big">{eur2(d.balance)}</b>
            <div>{inv.sage}, issued {inv.issued ? fmtDate(inv.issued) : ""}</div>
          </div>
        </div>
        <div className="agr-row" style={{ marginTop: 12 }}>
          <Chip tone={d.age > 90 ? "bad" : d.age > 60 ? "warn" : "neutral"}>{d.age} days, {d.bucket} bucket</Chip>
          <Chip>{plural(inv.followUps.length, "follow-up")}</Chip>
          {inv.nextChase && <Chip tone="accent">Next chase {fmtDay(inv.nextChase)}</Chip>}
          <Btn variant="ghost" size="sm" onClick={() => go("outstanding", inv.id)}>Invoice and payments</Btn>
        </div>
      </Card>

      <AgentPanel
        agent="billing"
        state={s.tone === "bad" ? "attention" : "waiting"}
        title={s.line}
        evidence={[
          { quote: "", finding: eur2(d.balance) + " open for " + d.age + " days on " + inv.sage },
          ...(lf ? [{ quote: lf.note, finding: "Last contact: " + lf.kind.toLowerCase() + " by " + first(staffName(lf.by)) + ", " + fmtDay(lf.at) }] : [{ quote: "", finding: "No follow-up logged since the invoice was issued" }]),
          ...(s.broken ? [{ quote: "", finding: "Promise to pay " + fmtDay(s.broken) + " has passed with no payment recorded" }] : []),
        ]}
        actions={<Btn size="sm" onClick={() => schedule(s.date)}>Schedule the chase for {fmtDay(s.date)}</Btn>}
      >
        {s.detail}
      </AgentPanel>

      <Card title="Log a follow-up" meta="Log what you did. Pulse never contacts a farmer.">
        <div className="agr-stack">
          <div className="ag-form">
            <Field label="Kind">
              <Select value={kind} onChange={(e) => setKind(e.target.value as FollowUp["kind"])}>
                <option>Call</option>
                <option>Email</option>
                <option>Letter</option>
                <option>Note</option>
              </Select>
            </Field>
            <Field label="Promise to pay by" help="Optional. Leave blank if no date was given.">
              <Input type="date" min={today} value={promise} onChange={(e) => setPromise(e.target.value)} />
            </Field>
            <Field label="What was said or sent" wide>
              <Area value={note} onChange={(e) => setNote(e.target.value)} placeholder="Spoke to the farmer. Will pay after the mart on Friday." />
            </Field>
          </div>
          <div className="agr-row">
            <Btn variant="primary" disabled={!note.trim()} onClick={log}>Log {kind.toLowerCase()}</Btn>
          </div>
        </div>
      </Card>

      <Card title="Next chase" meta={inv.nextChase ? "Set for " + fmtDay(inv.nextChase) : "Not set"}>
        <div className="agb-add" style={{ gridTemplateColumns: "minmax(0,220px) auto", paddingTop: 0 }}>
          <Field label="Date">
            <Input type="date" min={today} value={chase} onChange={(e) => setChase(e.target.value)} />
          </Field>
          <Btn disabled={!chase} onClick={() => schedule(chase)}>Schedule next chase</Btn>
        </div>
      </Card>

      <Card title="Follow-up history" meta={plural(inv.followUps.length, "entry", "entries")}>
        {history.length ? <Timeline items={history} /> : <span className="ag-small">Nothing logged yet.</span>}
      </Card>
    </>
  );
}

/* ── 6. Expense approvals ────────────────────────────────────────────── */

function claimOf(e: Expense) {
  return e.kind + (e.km ? ", " + e.km + " km" : "");
}

function ExpensesView({ a }: { a: AgriState }) {
  const pending = a.expenses.filter((e) => e.status === "pending").sort((x, y) => y.date.localeCompare(x.date));
  const decided = a.expenses.filter((e) => e.status !== "pending").sort((x, y) => y.date.localeCompare(x.date)).slice(0, 8);
  const decide = (e: Expense, ok: boolean) => {
    decideExpense(e.id, ok);
    toast((ok ? "Approved " : "Rejected ") + first(staffName(e.staff)) + "'s " + e.kind.toLowerCase() + " claim, " + eur2(e.amount));
  };
  const cols = "minmax(0,1.5fr) 84px minmax(0,1fr) minmax(0,1.2fr) 74px 96px 84px 176px";
  return (
    <div className="agr-stack" style={{ gap: 14 }}>
      <Card pad={false} title="Waiting for approval" meta={pending.length ? plural(pending.length, "claim") + ", " + eur2(sum(pending.map((e) => e.amount))) + ". Mileage at " + eur2(RATES.mileage) + " a km." : "All claims decided"}>
        {pending.length === 0 ? (
          <Empty icon={<Gly d={G.check} size={18} />} title="No claims waiting" sub="Mileage and expense claims from the team and the Excel import land here for approval." />
        ) : (
          <div className="agb-scroll">
            <div className="ui-table" style={{ "--cols": cols } as CSSProperties}>
              <div className="ui-tr is-head">
                <span className="ui-td">Who</span>
                <span className="ui-td">Date</span>
                <span className="ui-td">Claim</span>
                <span className="ui-td">Farmer</span>
                <span className="ui-td">Job</span>
                <span className="ui-td">Source</span>
                <span className="ui-td is-num">Amount</span>
                <span className="ui-td is-end">Decision</span>
              </div>
              {pending.map((e, i) => {
                const j = jobOf(e.jobId);
                const rateOk = e.kind !== "Mileage" || !e.km || Math.abs(e.km * RATES.mileage - e.amount) < 0.01;
                return (
                  <div key={e.id} className="ui-tr" style={{ "--i": i, minHeight: 64 } as CSSProperties}>
                    <span className="ui-td"><Who id={e.staff} sub={e.note} /></span>
                    <span className="ui-td">{fmtDay(e.date)}</span>
                    <span className="ui-td">
                      {claimOf(e)}
                      {e.kind === "Mileage" && e.km ? <span className={cls("agb-sub", !rateOk && "ag-warn")}>{rateOk ? "Matches the rate" : "Differs from " + eur2(e.km * RATES.mileage)}</span> : null}
                    </span>
                    <span className="ui-td">{e.farmerId ? <FarmerCell id={e.farmerId} /> : <span className="ag-faint">No farmer</span>}</span>
                    <span className="ui-td">{j ? <JobLink job={j} /> : <span className="ag-faint">None</span>}</span>
                    <span className="ui-td">{e.source}</span>
                    <span className="ui-td is-num">{eur2(e.amount)}</span>
                    <span className="ui-td is-end">
                      <span className="agr-row" style={{ justifyContent: "flex-end", flexWrap: "nowrap" }}>
                        <Btn variant="ghost" size="sm" onClick={() => decide(e, false)}>Reject</Btn>
                        <Btn variant="primary" size="sm" onClick={() => decide(e, true)}>Approve</Btn>
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Card>

      <Card pad={false} title="Recently decided" meta={decided.length ? "Last " + plural(decided.length, "claim") : undefined}>
        {decided.length === 0 ? <Empty title="Nothing decided yet" /> : (
          <div className="agb-scroll">
            <div className="ui-table" style={{ "--cols": "minmax(0,1.4fr) 84px minmax(0,1fr) minmax(0,1.2fr) 96px 110px minmax(0,1fr)" } as CSSProperties}>
              <div className="ui-tr is-head">
                <span className="ui-td">Who</span>
                <span className="ui-td">Date</span>
                <span className="ui-td">Claim</span>
                <span className="ui-td">Farmer</span>
                <span className="ui-td is-num">Amount</span>
                <span className="ui-td">Decision</span>
                <span className="ui-td">Decided by</span>
              </div>
              {decided.map((e, i) => (
                <div key={e.id} className="ui-tr" style={{ "--i": i } as CSSProperties}>
                  <span className="ui-td"><Who id={e.staff} sub={e.note} /></span>
                  <span className="ui-td">{fmtDay(e.date)}</span>
                  <span className="ui-td">{claimOf(e)}</span>
                  <span className="ui-td">{e.farmerId ? <FarmerCell id={e.farmerId} /> : <span className="ag-faint">No farmer</span>}</span>
                  <span className="ui-td is-num">{eur2(e.amount)}</span>
                  <span className="ui-td"><Chip tone={e.status === "approved" ? "ok" : "bad"} dot>{e.status === "approved" ? "Approved" : "Rejected"}</Chip></span>
                  <span className="ui-td">{staffName(e.decidedBy)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
