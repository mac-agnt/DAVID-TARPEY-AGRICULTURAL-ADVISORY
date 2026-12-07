/* Agents › Org chart seed for David Tarpey | Agricultural Advisory: a farm advisory practice
   in Gort, South Galway, with advisors covering Gort, Loughrea, Kinvara, Ennis and Connemara.
   Every farmer, figure and system here is fictional demo data; the tools are simulated.

   Same schema as the org chart design, so its original data can be pasted in:
   DEPTS, ORCH, AGENTS (built with A), EX, ACT, SCENARIOS and DATA.
   Pulse adds a few optional fields, all safe to leave out:
   - DEPTS[].lead: the team lead's id when it is not the team's own id.
   - shape, tint on any agent: its AgentFace. An agent whose id is an AGENT_DEFS id
     takes that agent's real shape and tint, and Message opens its chat in Agents › Team.
   - ask on any other agent: what its Message button asks Helios instead.
   Team colours are the agent tints in FACE_TINTS, so the chart adds no new colours. */
import { AGENT_DEFS, FACE_SHAPES, FACE_TINTS } from "./data";

const TINT = Object.fromEntries(FACE_TINTS.map((t) => [t[1], { tint: t[0], color: t[2] }]));
const REAL = Object.fromEntries(AGENT_DEFS.map((a) => [a.id, a]));
/* The real agent's role when AGENT_DEFS has it, otherwise the words given here. */
const roleOf = (id, fallback) => (REAL[id] && REAL[id].role) || fallback;

/* Left to right as the practice runs: David's office, then a farmer's request from the phone to the invoice. */
export const DEPTS = [
  { id: "office", short: "Office", name: "Principal's office", lead: "briefing", ...TINT.Lemon },
  { id: "desk", short: "Desk", name: "Client Desk", lead: "desk", ...TINT.Teal },
  { id: "schemes", short: "Schemes", name: "Schemes & Deadlines", lead: "guardian", ...TINT.Mint },
  { id: "field", short: "Visits", name: "Visits & Fieldwork", ...TINT.Coral },
  { id: "insight", short: "Insight", name: "Practice Insight", lead: "analyst", ...TINT.Sky },
  { id: "billing", short: "Billing", name: "Billing & Debtors", lead: "billing", ...TINT.Tangerine },
  { id: "records", short: "Records", name: "Records & Admin", ...TINT.Violet },
];

const leadOf = (dept) => {
  const d = DEPTS.find((x) => x.id === dept);
  return d ? d.lead || d.id : dept;
};

export const STATUS = { live: "Live", idle: "Idle", approval: "Waiting on a person", planned: "Planned" };

export const ORCH = {
  id: "orch", kind: "orch", dept: null, name: "Helios", status: "live",
  role: "Routes every call, email and deadline to the right team",
  summary: "Reads every logged call, email and walk-in as it lands, works out which farmer and job it belongs to and hands it to the team that owns it. It tracks each one to done. Anything sent to a farmer, lodged with the Department or billed waits for a person.",
  triggers: ["A call or walk-in logged by the office", "Email to the office inbox", "A scheme or planning deadline comes close", "The 06:40 deadline scan and the 07:00 briefing", "A team lead escalates"],
  tools: ["Phone log", "Office email", "AgFood", "Sage", "Google Drive"],
  outputs: "A routed request with an owner, a callback time and the farmer and job it belongs to.",
  gate: "Anything sent to a farmer, lodged with the Department or billed waits for David, Áine or Bríd.",
  handoffs: [],
  shape: "wide-eyed", tint: TINT.Lime.tint,
};

/* What the orchestrator does, for its card. */
export const DUTIES = [
  ["Reads every call, email and walk-in", "M4 6h16v12H4z M4 7l8 6 8-6"],
  ["Routes each request to the team that owns it", "M16 3h5v5 M4 20 21 3 M21 16v5h-5 M15 15l6 6 M4 4l5 5"],
  ["Holds anything for a farmer or the Department for your yes", "M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z M9 12l2 2 4-4"],
];

const A = (id, dept, name, role, status, summary, triggers, tools, outputs, handoffs, gate, extra) => {
  const real = REAL[id];
  return {
    id, dept, kind: id === leadOf(dept) ? "head" : "sub", name, role, status, summary, triggers, tools, outputs,
    handoffs: handoffs || [], gate: gate || "",
    shape: (extra && extra.shape) || (real && real.shape) || "",
    tint: (extra && extra.tint) || (real && real.tint) || "",
    ...(extra || {}),
  };
};

export const AGENTS = [
  /* Principal's office */
  A("briefing", "office", "Briefing Agent", roleOf("briefing", "Reads the whole practice every morning and tells David what needs him"), "idle",
    "Reads the phone log, AgFood deadlines, Sage and the visit diary overnight and posts the 07:00 brief. This morning it put Mary O'Connell's TAMS quote, Tom Joyce's callback and the ACRES batch in front of David and left the rest alone.",
    ["Every weekday at 07:00", "A team lead escalates overnight"], ["Phone log", "AgFood", "Sage", "Visit diary"],
    "One brief with at most three things that need David, each with one action.", ["office.approvals", "office.report"]),
  A("office.approvals", "office", "Approval Router", "Sends each approval to the right person", "live",
    "Runs every request through the office rules: expense claims, write-offs and billing batches go to David, routine invoices to Bríd. Each decision is written down as the person who made it.",
    ["An approval is raised", "A request sits unanswered for four hours"], ["Approvals", "Tasks", "Office email"],
    "Each request in the right queue, with its owner and due time.", ["briefing"],
    "It routes requests. Only a person approves them.", { ask: "What needs my decision today?" }),
  A("office.report", "office", "Weekly Report", "Writes Monday's practice one-pager", "idle",
    "Pulls last week's time, fees and travel by area, flags anything that moved more than 10% and has one page ready for the Monday office meeting.",
    ["Mondays at 07:30"], ["Sage", "Time entries", "Visit diary"],
    "A one-page report filed against the week.", ["analyst"], "",
    { ask: "What slipped last week?" }),
  A("office.agreements", "office", "Agreement Renewals", "Keeps annual advisory agreements in date", "idle",
    "Tracks every annual advisory agreement. Most renew on 1 February, so it drafts the 2027 agreements for each farmer from this year's cover and sends them for signature once David has checked the fees.",
    ["Eight weeks before renewal", "A farmer's cover changes"], ["Signatures", "Sage", "Google Drive"],
    "A renewal agreement per farmer, ready for signature.", ["billing", "insight.pricing"],
    "Fee changes are set by David. The agent only drafts them.", { ask: "Which annual agreements renew in February?" }),

  /* Client Desk */
  A("desk", "desk", "Client Desk Assistant", roleOf("desk", "Logs every call, email and walk-in and keeps callbacks on time"), "live",
    "Owns every farmer request from the moment Áine logs it. Eight are open, four have no owner yet, and Tom Joyce's callback slipped yesterday. It lined up Ciarán, who is free this afternoon.",
    ["A call, email or walk-in is logged", "A callback is due within the hour"], ["Phone log", "Office email", "Visit diary"],
    "Every request with an owner, a callback time and the farmer's record attached.", ["desk.callbacks", "desk.intake", "guardian"],
    "Moving a request to another advisor needs David's or Áine's yes."),
  A("desk.intake", "desk", "Call Intake", "Turns a call note into a request", "live",
    "Reads Áine's call notes and fills in the request: which farmer, what they want, how urgent and which job it belongs to. John Fahy's call about a new shed became a planning and TAMS request in seconds.",
    ["A call is logged", "An email lands in the office inbox"], ["Phone log", "Office email", "Farmers"],
    "A filled-in request, linked to the farmer and any open job.", ["desk", "desk.newfarmers"], "",
    { ask: "What came in on the phones today?" }),
  A("desk.callbacks", "desk", "Callback Watch", "Keeps every promised callback on time", "live",
    "Watches every callback against the time the farmer was promised. Two are due today with nobody on them: Ger Moloney at 16:00 and Bernie Hehir at 14:00.",
    ["A callback is an hour from due", "A callback passes its time"], ["Phone log", "Visit diary", "Tasks"],
    "A nudge to the owner, and the overdue ones on David's brief.", ["desk", "field"], "",
    { ask: "Which callbacks are overdue?" }),
  A("desk.newfarmers", "desk", "New Farmer Check", "Gets new callers set up properly", "idle",
    "When someone new rings, it checks whether they're already a client, works out their area and the nearest advisor, and opens a farmer record. Ger Moloney from Feakle is the latest.",
    ["A caller isn't on the farmer list"], ["Farmers", "Phone log", "Google Drive"],
    "A new farmer record with an advisor suggested.", ["field", "schemes.tams"], "",
    { ask: "Who are the new farmers this month?" }),
  A("desk.texts", "desk", "Text Replies", "Answers simple texts from farmers", "planned",
    "Will answer the simple texts, like whether an application has gone in, from approved wording only, and pass anything else to the office.",
    ["A farmer texts the office"], ["Phone log", "AgFood"],
    "A reply from approved wording, or a request for the office.", ["desk"],
    "Only sends wording David has approved.", { ask: "What do farmers text us about most?" }),

  /* Schemes & Deadlines */
  A("guardian", "schemes", "Deadline Guardian", roleOf("guardian", "Watches every scheme and planning deadline and what each job is still missing"), "live",
    "Checks every open scheme and planning job against its closing date each morning. Mary O'Connell's TAMS application closes in four days and is still short its second supplier quote.",
    ["Every weekday at 06:40", "A deadline is ten days out"], ["AgFood", "Google Drive", "Jobs"],
    "A short list of jobs at risk, with what each one is missing.", ["schemes.tams", "schemes.biss", "briefing"],
    "It flags and chases. Applications are lodged by an advisor, never by an agent."),
  A("schemes.biss", "schemes", "BISS Readiness", "Tracks each BISS application to ready", "live",
    "Follows the twelve farmers in the BISS 2027 demo campaign. Two are lodged, three are waiting on David's review and seven are still gathering documents like lease agreements.",
    ["A document is filed", "A farmer's parcels change"], ["AgFood", "Google Drive", "Jobs"],
    "A readiness tracker with what each farmer still needs to send.", ["schemes.lodge", "office.approvals"], "",
    { ask: "How ready are we for BISS?" }),
  A("schemes.tams", "schemes", "TAMS Checker", "Checks each TAMS application has what it needs", "approval",
    "Checks quotes, planning and the office checklist on each TAMS job. Mary O'Connell's spreader application has one quote of two, and Tommy Greally's parlour upgrade is waiting on both.",
    ["A TAMS job is opened", "A quote or planning letter is filed"], ["Google Drive", "AgFood", "Jobs"],
    "A list of what each TAMS job is missing and who is getting it.", ["guardian", "schemes.planning"],
    "Advisors confirm each application before it is lodged.", { ask: "What's missing on Mary O'Connell's TAMS application?" }),
  A("schemes.acres", "schemes", "ACRES Tracker", "Follows ACRES plans and scorecards", "idle",
    "Keeps track of every ACRES plan, scorecard visit and review. Twelve 2026 plans are complete; Bernie Hehir's was lodged without a reviewer's sign-off.",
    ["A scorecard visit is done", "A plan is lodged"], ["AgFood", "Visit diary", "Jobs"],
    "Every ACRES job with its review and lodgement on record.", ["billing", "schemes.lodge"], "",
    { ask: "Which ACRES jobs need a review?" }),
  A("schemes.lodge", "schemes", "Lodgement Records", "Files proof of every lodgement", "live",
    "Files the AgFood acknowledgement against the job each time an advisor lodges an application, so the office can answer 'did it go in' in seconds. Two BISS acknowledgements filed on Saturday.",
    ["An advisor marks a job lodged"], ["AgFood", "Google Drive"],
    "An acknowledgement on every lodged job.", ["records"], "",
    { ask: "Which applications were lodged this week?" }),
  A("schemes.planning", "schemes", "Planning Tracker", "Follows each planning job to a decision", "idle",
    "Tracks drawings, notices and council decisions. Declan Hession's shed is short a newspaper notice and a site notice photo; Paddy Kelly's is waiting on the council.",
    ["Drawings come back", "A decision date comes close"], ["Google Drive", "Office email", "Jobs"],
    "Each planning job with its next step and who has it.", ["guardian", "records"], "",
    { ask: "Where are the planning jobs at?" }),

  /* Visits & Fieldwork */
  A("field", "field", "Visit Planner", "Plans each advisor's week by area", "live",
    "Groups farm visits by area so advisors aren't crossing the county twice. Twelve visits this week; Eoin's three in Connemara are on two days so he does one long run each time.",
    ["A visit is booked or moved", "Friday at 15:00 for next week"], ["Visit diary", "Farmers", "Tasks"],
    "Each advisor's week, with the farms in a sensible order.", ["field.notes", "field.mileage"],
    "Moving an advisor's day needs their yes."),
  A("field.notes", "field", "Visit Notes", "Turns an advisor's notes into a visit record", "live",
    "Reads the notes and photos an advisor files after a farm walk and fills in the visit record, the time on the job and any follow-up for the office.",
    ["An advisor finishes a visit"], ["Google Drive", "Visit diary", "Jobs"],
    "A visit record with time, notes and next steps.", ["insight.time", "records"], "",
    { ask: "What came out of this week's farm visits?" }),
  A("field.maps", "field", "Farm Maps", "Keeps parcel maps with each farmer", "idle",
    "Keeps each farmer's maps and parcel changes filed, and flags when rented land or commonage changes before a BISS application.",
    ["A parcel change is noted", "A map is filed"], ["AgFood", "Google Drive"],
    "An up-to-date map file on each farmer.", ["schemes.biss"], "",
    { ask: "Which farmers have parcel changes this year?" }),
  A("field.mileage", "field", "Mileage Import", "Matches mileage claims to visits", "approval",
    "Reads the mileage sheet from Excel and matches each line to a visit in the diary. Eoin's €186 for 372 km in Connemara matches two visits and is waiting on David.",
    ["The mileage sheet is updated", "Fridays at 15:00"], ["Excel", "Visit diary"],
    "Each claim matched to a visit and a job, ready for approval.", ["office.approvals", "analyst"],
    "Claims are approved by David.", { ask: "Which expense claims are waiting?" }),

  /* Practice Insight */
  A("analyst", "insight", "Practice Analyst", roleOf("analyst", "Shows where the practice makes and loses money, job by job"), "idle",
    "Works out what each job really earned: fee, advisor time, travel and expenses. Patrick Burke's ACRES job made about €150 on a €600 fee after two long trips to Ballinaboy.",
    ["A job is completed", "Mondays at 07:30"], ["Sage", "Time entries", "Excel"],
    "A contribution estimate per job, with the thin ones named.", ["briefing", "office.report"], "",
    { ask: "Are remote farms worth what we charge?" }),
  A("insight.time", "insight", "Time Capture", "Puts time on the right job", "live",
    "Collects time from visits, logged calls and office work and puts each block on a farmer and a job, so nothing is lost between the diary and Sage.",
    ["A visit is recorded", "A call is logged", "End of each day"], ["Phone log", "Visit diary", "Jobs"],
    "Time entries on every job, billable or covered.", ["analyst", "billing"], "",
    { ask: "How much time went on Tom Joyce this month?" }),
  A("insight.pricing", "insight", "Pricing Check", "Compares fees with the time jobs take", "idle",
    "Compares each fee with the time and travel it really takes, by scheme and by area, and suggests changes before agreements renew.",
    ["Before agreements renew", "A job runs well over its hours"], ["Sage", "Time entries"],
    "A short list of fees worth changing, with the numbers behind them.", ["office.agreements"],
    "Fees are set by David.", { ask: "Which fees don't cover the time?" }),
  A("insight.capacity", "insight", "Capacity", "Checks advisor hours against deadlines", "planned",
    "Will set each advisor's hours against the work due before each scheme deadline, so the crunch is visible weeks ahead.",
    ["A scheme opens", "Weekly on Monday"], ["Jobs", "Visit diary"],
    "A view of who is over or under before each deadline.", ["field"], "",
    { ask: "Who is busiest before the BISS deadline?" }),

  /* Billing & Debtors */
  A("billing", "billing", "Billing Assistant", roleOf("billing", "Finds work ready to bill and keeps debtors moving"), "approval",
    "Finds finished jobs and milestones ready to bill. Ten ACRES 2026 jobs are ready for the annual batch, €5,080 before VAT, and wait for David's yes before anything goes to Sage.",
    ["A job or milestone is done", "Fridays at 12:00"], ["Sage", "Jobs", "Time entries"],
    "Draft invoices in Sage, held until they're approved.", ["billing.invoices", "office.approvals"],
    "Invoices go out after David or Bríd approves them."),
  A("billing.invoices", "billing", "Sage Invoices", "Drafts invoices in Sage", "live",
    "Drafts each invoice in Sage with the right VAT and the Stripe payment link, so Bríd only checks and sends.",
    ["A billing batch is approved", "A one-off job is finished"], ["Sage", "Stripe"],
    "Invoices in Sage with a payment link on each.", ["billing.payments"],
    "Bríd checks every invoice before it goes.", { ask: "What was invoiced this month?" }),
  A("billing.payments", "billing", "Stripe Payments", "Matches card payments to Sage invoices", "live",
    "Matches each Stripe payment to its Sage invoice and marks it paid, so the debtors list is right every morning.",
    ["A Stripe payment comes in"], ["Stripe", "Sage"],
    "Paid invoices cleared in Sage.", ["billing.debtors"], "",
    { ask: "Who paid this week?" }),
  A("billing.debtors", "billing", "Debtor Follow-up", "Drafts friendly reminders", "idle",
    "Drafts reminders in the office's tone for anything past 30 days and notes any promise a farmer makes. Eileen Walsh is at 95 days and past her promised date.",
    ["An invoice passes 30 days", "A promised date passes"], ["Sage", "Phone log", "Office email"],
    "A reminder draft for Bríd, or a note for the advisor to raise it on a visit.", ["billing"],
    "Reminders are sent by Bríd, never by the agent.", { ask: "Who owes us money?" }),
  A("billing.vat", "billing", "VAT & ROS", "Prepares the VAT return", "idle",
    "Prepares the practice's VAT return from Sage with the workings, ready for Bríd to check and file on ROS.",
    ["Ten days before a VAT date"], ["Sage", "Revenue ROS"],
    "A draft return with the workings.", ["billing"],
    "Filed only by Bríd.", { ask: "When is the next VAT return due?" }),

  /* Records & Admin */
  A("records", "records", "Records Keeper", "Keeps every document with its farmer and job", "live",
    "Files every document in Google Drive against the right farmer and job, with a name the office can find. Bernie Hehir's Department letter was filed to her folder yesterday.",
    ["A document is uploaded or emailed in", "A job is closed"], ["Google Drive", "Office email"],
    "Every document filed against a farmer and a job.", ["records.connections"],
    "It files and names. Deleting a document needs a person."),
  A("records.connections", "records", "Connection Check", "Checks every connected tool each night", "idle",
    "Checks AgFood, Sage, Stripe, Drive, the mileage sheet, the phone log and ROS each night and confirms what came through. All seven were in order at 03:00.",
    ["Nightly at 03:00"], ["Connections"],
    "A clean bill of health in the morning brief.", ["briefing"], "",
    { ask: "Is everything connected?" }),
  A("records.access", "records", "Access Review", "Reviews who can see what", "idle",
    "Checks once a month who can open farmer records, Sage and Drive, and flags access nobody has used in 90 days.",
    ["The first of the month", "Someone joins or leaves"], ["Roles and grants", "Audit log"],
    "A short access report for David.", ["office.report"],
    "Access is removed by David, never by the agent.", { ask: "Who has access to farmer records?" }),
  A("records.data", "records", "Data Protection", "Keeps farmer data handling in order", "planned",
    "Will keep the records of what farmer data the practice holds up to date and pull together any access request within the month.",
    ["A data request arrives", "A new tool is connected"], ["Google Drive", "Audit log"],
    "Up-to-date records and a ready response pack.", ["records"],
    "Responses go out only after David reads them.", { ask: "What farmer data do we hold?" }),
];

/* Faces: agents without a real Pulse face take their team's tint and a shape no one else in the team has. */
const SHAPES = FACE_SHAPES.map((s) => s[0]);
DEPTS.forEach((d, di) => {
  const team = AGENTS.filter((a) => a.dept === d.id);
  const used = new Set(team.map((a) => a.shape).filter(Boolean));
  let k = di * 5;
  team.forEach((a) => {
    if (!a.tint) a.tint = d.tint;
    if (a.shape) return;
    while (used.has(SHAPES[k % SHAPES.length])) k++;
    a.shape = SHAPES[k % SHAPES.length];
    used.add(a.shape);
    k++;
  });
});

/* What each agent handles, for the inspector. */
export const EX = {
  "orch": ["Routing every call and email", "Holding anything for a farmer for a yes", "The 06:40 deadline scan"],
  "briefing": ["The 07:00 brief", "What needs David today", "Overnight changes"],
  "office.approvals": ["Expense claims", "Billing batches", "Decision history"],
  "office.report": ["Monday's one-pager", "Moves over 10%", "Time and travel by area"],
  "office.agreements": ["1 February renewals", "Cover per farmer", "Agreements for signature"],
  "desk": ["Open requests", "Owners and callbacks", "Farmers waiting"],
  "desk.intake": ["Call notes", "Emails to the office", "Linking to jobs"],
  "desk.callbacks": ["Callbacks due today", "Overdue callbacks", "Nudges to owners"],
  "desk.newfarmers": ["New callers", "Area and advisor", "New farmer records"],
  "desk.texts": ["Lodgement questions", "Approved wording", "Hand-offs to the office"],
  "guardian": ["Scheme closing dates", "Missing documents", "Planning deadlines"],
  "schemes.biss": ["BISS readiness", "Lease agreements", "Review queue"],
  "schemes.tams": ["Supplier quotes", "Planning letters", "TAMS checklists"],
  "schemes.acres": ["ACRES plans", "Scorecard visits", "Reviews"],
  "schemes.lodge": ["AgFood acknowledgements", "Lodgement dates", "Did it go in"],
  "schemes.planning": ["Drawings", "Site and newspaper notices", "Council decisions"],
  "field": ["Advisor weeks", "Visits by area", "Long trips"],
  "field.notes": ["Visit records", "Photos and notes", "Follow-ups"],
  "field.maps": ["Parcel maps", "Rented land", "Commonage"],
  "field.mileage": ["Mileage sheet", "Claims against visits", "Approval queue"],
  "analyst": ["Contribution per job", "Travel cost", "Thin jobs"],
  "insight.time": ["Time per job", "Calls and visits", "Billable or covered"],
  "insight.pricing": ["Fees against time", "By scheme and area", "Renewal suggestions"],
  "insight.capacity": ["Advisor hours", "Work before deadlines", "Busy weeks"],
  "billing": ["Work ready to bill", "Annual batches", "Milestones"],
  "billing.invoices": ["Sage invoices", "VAT", "Payment links"],
  "billing.payments": ["Stripe payments", "Matching to invoices", "Paid in Sage"],
  "billing.debtors": ["Invoices past 30 days", "Promised dates", "Reminder drafts"],
  "billing.vat": ["VAT workings", "Draft returns", "ROS dates"],
  "records": ["Drive filing", "Document names", "Farmer folders"],
  "records.connections": ["Nightly checks", "What came through", "Morning health note"],
  "records.access": ["Roles and grants", "Unused access", "Permission log"],
  "records.data": ["Data records", "Access requests", "New tools"],
};

/* What each agent is doing now. Live agents with more than one line cycle through them. */
export const ACT = {
  "orch": ["Routing Siobhán McInerney's email to Orla", "Reading the office inbox", "Holding the ACRES batch for your yes", "Filing a call note to a farmer"],
  "briefing": ["Next brief tomorrow at 07:00"],
  "office.approvals": ["Eoin's €186 mileage is with David", "Sending a Sage invoice to Bríd", "Nudging a request open four hours"],
  "office.report": ["Next report Monday at 07:30"],
  "office.agreements": ["2027 agreements due before 1 February"],
  "desk": ["Four requests need an owner", "Lining up Ciarán for Tom Joyce", "Linking a call to J-1962"],
  "desk.intake": ["Reading a call note from Áine", "Matching a caller to a farmer", "Opening a request for John Fahy"],
  "desk.callbacks": ["Bernie Hehir due at 14:00", "Ger Moloney due at 16:00", "Tom Joyce is a day overdue"],
  "desk.newfarmers": ["Setting up Ger Moloney, Feakle"],
  "guardian": ["Mary O'Connell's quote 2 is missing", "Checking the BISS closing date", "Watching the Hession planning notices"],
  "schemes.biss": ["Five of twelve ready or lodged", "Waiting on two lease agreements", "Three in David's review queue"],
  "schemes.tams": ["O'Connell application has one quote of two"],
  "schemes.acres": ["Bernie Hehir's review is unsigned"],
  "schemes.lodge": ["Filing Colm King's acknowledgement", "Checking this week's lodgements"],
  "schemes.planning": ["Hession pack is two items short"],
  "field": ["Grouping Eoin's Connemara visits", "Checking this week's twelve visits", "Planning next week by area"],
  "field.notes": ["Reading Ciarán's notes from Tubber", "Filing photos from Labane", "Adding a follow-up for the office"],
  "field.maps": ["Waiting for a parcel change"],
  "field.mileage": ["Eoin's claim is waiting on David"],
  "analyst": ["Burke job costed at about €150"],
  "insight.time": ["Putting this morning's visits on their jobs", "Adding a logged call to Tom Joyce", "Marking covered time on ACRES jobs"],
  "insight.pricing": ["Next check before renewals"],
  "billing": ["Ten ACRES jobs wait for your yes"],
  "billing.invoices": ["Drafting invoices in Sage", "Adding Stripe payment links", "Applying VAT"],
  "billing.payments": ["Watching for Stripe payments", "Matching a payment to SI-10409"],
  "billing.debtors": ["Eileen Walsh is past her promised date"],
  "billing.vat": ["Last return acknowledged on ROS"],
  "records": ["Filing Bernie Hehir's letter", "Naming a drawing from Quinn Drafting", "Checking a farmer folder"],
  "records.connections": ["All seven tools in order at 03:00"],
  "records.access": ["Next review on the 1st"],
};

/* Workflows the Run button plays: [agent id, what it does at that step], and the line it ends on. */
export const SCENARIOS = [
  { id: "deadline", name: "A scheme deadline comes close", done: "Done. Mary O'Connell's missing quote is at the top of your brief.", steps: [
    ["orch", "The 06:40 scan reaches J-1962: the TAMS tranche closes in four days."],
    ["guardian", "Checks the job's checklist. Supplier quotation 2 is missing."],
    ["records", "Confirms only quote 1 is filed in Mary's Drive folder."],
    ["desk", "Finds Mary's call last week: she's waiting on a second dealer."],
    ["briefing", "Puts it first in the 07:00 brief, with Orla's visit as the way to fix it."]]},
  { id: "callback", name: "A callback goes overdue", done: "Done. Ciarán is lined up for Tom Joyce. One tap from you moves it.", steps: [
    ["desk.callbacks", "Tom Joyce's callback passes 16:00 with no call logged."],
    ["desk", "Orla has it, but she's on farm visits most of the week."],
    ["field", "Checks the diary: Ciarán is back in the office this afternoon."],
    ["office.approvals", "Asks David to move it. Nothing changes until he says yes."]]},
  { id: "batch", name: "The annual billing batch", done: "Done. Ten invoices are drafted in Sage and wait for your yes.", steps: [
    ["billing", "Finds twelve completed ACRES 2026 jobs."],
    ["schemes.acres", "Bernie Hehir's has no reviewer's sign-off, so it's held back."],
    ["billing", "Michael Donohue's was already invoiced, so ten remain: €5,080."],
    ["billing.invoices", "Drafts ten Sage invoices, each with a Stripe payment link."],
    ["office.approvals", "Puts the batch in David's approvals."]]},
  { id: "mileage", name: "A mileage claim comes in", done: "Done. Eoin's claim matches two visits and waits for your yes.", steps: [
    ["field.mileage", "Reads 372 km for Eoin from the mileage sheet."],
    ["field", "Matches it to the Roundstone and Ballyconneely visits in the diary."],
    ["analyst", "Charges €186 to Máirtín Ó Conghaile's BISS job."],
    ["office.approvals", "Sends the claim to David to approve."]]},
  { id: "newfarmer", name: "A new farmer rings", done: "Done. Ger Moloney has an advisor and a callback. Nothing needs you.", steps: [
    ["orch", "Áine logs a call from Ger Moloney, Feakle, about TAMS."],
    ["desk.intake", "Turns the note into a request: TAMS help for a sheep handling unit."],
    ["desk.newfarmers", "He isn't a client yet. Opens a farmer record for him."],
    ["schemes.tams", "Checks what a TAMS job needs and the current tranche date."],
    ["field", "Suggests Ciarán, who covers that side, for the first visit."]]},
];

/* Data layer: what each team keeps in the shared database, and which agents use each table. */
export const DATA = {
  office: { name: "Office data", tables: [["Briefings", ["briefing"]], ["Approvals", ["office.approvals", "billing", "field.mileage"]], ["Reports", ["office.report", "analyst"]], ["Annual agreements", ["office.agreements", "billing"]]] },
  desk: { name: "Client data", tables: [["Farmers", ["desk", "desk.newfarmers", "desk.intake"]], ["Requests", ["desk", "desk.intake", "desk.callbacks"]], ["Call log", ["desk.intake", "insight.time"]], ["Callbacks", ["desk.callbacks", "desk"]]] },
  schemes: { name: "Scheme data", tables: [["Applications", ["schemes.biss", "schemes.tams", "schemes.acres", "schemes.lodge"]], ["Jobs", ["guardian", "schemes.biss", "schemes.tams", "billing"]], ["Deadlines", ["guardian"]], ["Planning files", ["schemes.planning", "guardian"]]] },
  field: { name: "Visit data", tables: [["Visits", ["field", "field.notes", "desk.callbacks"]], ["Farm maps", ["field.maps", "schemes.biss"]], ["Expenses", ["field.mileage", "analyst", "office.approvals"]]] },
  insight: { name: "Practice data", tables: [["Time entries", ["insight.time", "analyst", "billing"]], ["Job costings", ["analyst", "insight.pricing"]], ["Capacity", ["insight.capacity"]]] },
  billing: { name: "Financial data", tables: [["Invoices", ["billing", "billing.invoices", "billing.debtors"]], ["Payments", ["billing.payments", "billing.debtors"]], ["Debtors", ["billing.debtors", "briefing"]], ["VAT periods", ["billing.vat"]]] },
  records: { name: "Records data", tables: [["Documents", ["records", "schemes.lodge", "schemes.planning"]], ["Connections", ["records.connections"]], ["Roles & grants", ["records.access"]], ["Data records", ["records.data"]]] },
};

/* The one database underneath. */
export const DB = {
  name: "David Tarpey Advisory database",
  blurb: "One record per farmer, shared by the Gort office and the advisors around Loughrea, Kinvara, Ennis and Connemara. Every agent reads and writes here, and anything that goes to a farmer or the Department waits for a person.",
  syncs: ["AgFood", "Sage", "Stripe", "Google Drive", "Excel"],
};

/* The connectors: each tool that used to be a silo, what it holds, where that lands and who
   watches it. Re-skin them here. Every one is live in the demo: the tools are simulated.
   - id: the tool's key in the brand logo file under components/, which draws its mark.
   - last: when it last synced. note: an optional line of reassurance under what it brings in.
   - holds: what sits in the tool, with a count each (sample figures, like the rest of the seed).
   - feeds: the DATA teams it lands in. by: the agent that looks after it (an agent id, or "orch"). */
export const CONNECTORS = [
  { id: "agfood", name: "DAFM AgFood", status: "live", last: "Last read 20 minutes ago",
    brings: "Brings in scheme applications, closing dates, lodgement acknowledgements and parcel maps.",
    note: "Read only. Applications are lodged by an advisor, never by an agent.",
    holds: [["Applications", "1,846"], ["Acknowledgements", "1,702"], ["Parcel maps", "1,190"], ["Closing dates", "64"]],
    feeds: ["schemes", "field"], by: "guardian", how: "Watched by" },
  { id: "sage", name: "Sage Accounting", status: "live", last: "Last sync 5 minutes ago",
    brings: "Brings in invoices, the debtors list, client accounts and VAT. Sage stays the record for every invoice.",
    holds: [["Invoices", "5,930"], ["Client accounts", "612"], ["Open debtors", "37"], ["VAT periods", "24"]],
    feeds: ["billing", "desk"], by: "billing", how: "Kept in step by" },
  { id: "stripe", name: "Stripe", status: "live", last: "Last payment 2 days ago",
    brings: "Brings in card payments against Sage invoices, matched by the invoice number.",
    holds: [["Payments", "5,410"], ["Payment links sent", "5,880"], ["Refunds", "6"], ["Payouts", "212"]],
    feeds: ["billing"], by: "billing.payments", how: "Matched by" },
  { id: "googledrive", name: "Google Drive", status: "live", last: "Last file 12 minutes ago",
    brings: "Brings in the farmer folders: maps, quotes, drawings, letters and signed agreements.",
    holds: [["Documents", "26,480"], ["Farmer folders", "612"], ["Drawings", "1,140"], ["Signed agreements", "2,205"]],
    feeds: ["records", "schemes"], by: "records", how: "Filed by" },
  { id: "excel", name: "Excel mileage sheet", status: "live", last: "Last import 4 days ago",
    brings: "Brings in mileage and expenses from the shared sheet, line by line.",
    holds: [["Mileage lines", "2,064"], ["Expense lines", "418"], ["Advisors", "3"], ["Months", "36"]],
    feeds: ["field", "insight"], by: "field.mileage", how: "Imported by" },
  { id: "telephone", name: "Office phone system", status: "live", last: "Last call logged 14 minutes ago",
    brings: "Brings in the call log: who rang, when, and the note Áine or an advisor took.",
    note: "Call details and notes only. Nothing is recorded.",
    holds: [["Calls logged", "9,340"], ["Requests opened", "4,870"], ["Callbacks", "1,215"], ["New callers", "286"]],
    feeds: ["desk"], by: "desk", how: "Worked by" },
  { id: "ros", name: "Revenue ROS", status: "live", last: "Last read yesterday",
    brings: "Brings in the practice's VAT returns and their acknowledgements.",
    note: "Read only. Returns are filed by Bríd.",
    holds: [["VAT returns", "24"], ["Acknowledgements", "24"], ["Payment notices", "24"], ["Years", "6"]],
    feeds: ["billing"], by: "billing.vat", how: "Read by" },
];

/* What each table holds and where it comes from: [rows, the connector that feeds it or ""].
   Keyed by the table names in DATA. Sample figures; a table with no connector is made in Pulse. */
export const TABLE_ROWS = {
  "Briefings": ["214", ""], "Approvals": ["640", ""], "Reports": ["96", ""], "Annual agreements": ["486", ""],
  "Farmers": ["612", "sage"], "Requests": ["4,870", "telephone"], "Call log": ["9,340", "telephone"], "Callbacks": ["1,215", "telephone"],
  "Applications": ["1,846", "agfood"], "Jobs": ["2,310", ""], "Deadlines": ["64", "agfood"], "Planning files": ["138", "googledrive"],
  "Visits": ["3,420", ""], "Farm maps": ["1,190", "agfood"], "Expenses": ["2,482", "excel"],
  "Time entries": ["18,760", ""], "Job costings": ["2,310", ""], "Capacity": ["52", ""],
  "Invoices": ["5,930", "sage"], "Payments": ["5,410", "stripe"], "Debtors": ["37", "sage"], "VAT periods": ["24", "ros"],
  "Documents": ["26,480", "googledrive"], "Connections": ["7", ""], "Roles & grants": ["9", ""], "Data records": ["14", ""],
};
