/* Signatures (Work › Signatures): seed data for the e-sign tab.
   Re-skin per client like data.js: people, documents and wording all live here.
   Times are minutes before the page loads, so the demo always reads as recent.
   Every person, farm and figure is fictional. The documents are sample office paperwork,
   not statements of what any scheme or authority requires. */

const D = 1440, H = 60;

/* Who is signed in. Envelopes with this email show "Your turn to sign". */
export const SIGN_ME = { name: "David Tarpey", email: "david@tarpeyadvisory.ie" };

/* One colour per signer, in the order they are added. Muted enough to read on dark and light. */
export const SIGN_COLORS = ["#5b8def", "#d98a3a", "#a07ad6", "#2fa39a"];

/* Shown in the audit trail next to each signer's IP. */
export const SIGN_WHERE = "Galway, IE";

/* Closing clauses every seeded document shares. */
export const SIGN_COMMON_CLAUSES = [
  ["Notices", "Notices under this agreement are given in writing to the addresses above, or by email to the named contacts, and take effect on the next working day."],
  ["Entire agreement", "This document is the whole agreement between the parties on its subject. It replaces any earlier understanding, written or spoken."],
  ["Governing law", "This agreement is governed by the laws of Ireland. The parties submit to the jurisdiction of the Irish courts."]
];

/* Documents render as real pages. `sides` label the two signature columns; `org`/`addr` set the letterhead.
   The practice's own side always says "Tarpey", which is how a new signer is put in the right column. */
export const SIGN_DOCS = {
  "annual": {
    title: "Annual Advisory Agreement 2027", ref: "DT-AA-2027-041",
    intro: "This agreement is made between David Tarpey Agricultural Advisory of Gort, Co. Galway (“the Advisor”) and John Fahy of Ballymore Farm, Craughwell (“the Farmer”). It sets out the advisory work covered for 2027 and what it costs.",
    sides: ["For David Tarpey Agricultural Advisory", "The Farmer"],
    clauses: [
      ["Work covered", "Preparing and lodging the Farmer's BISS and Eco-Scheme applications for 2027, one farm visit in the year, and advice by phone during office hours."],
      ["Fee", "€520 a year plus VAT, invoiced in February. The invoice carries a card payment link, or it can be paid by bank transfer."],
      ["Other work", "TAMS applications, planning, farm accounts and other one-off work are quoted separately and agreed before any work starts."],
      ["The Farmer's part", "The Farmer sends the documents we ask for, such as lease agreements and herd records, by the dates we give. We can't lodge an application without them."],
      ["Records", "We keep the farm records needed for this work in the Farmer's folder, and use them only for work the Farmer has agreed to."]
    ]
  },
  "planning-consent": {
    title: "Planning Consent Letter, Tubber Road Farm", ref: "DT-PL-2026-019",
    intro: "Declan Hession of Tubber Road Farm, Tubber, Gort (“the Applicant”) asks David Tarpey Agricultural Advisory (“the Agent”) to prepare and lodge a planning application for a slatted shed extension, and to deal with the planning office on the Applicant's behalf.",
    sides: ["For David Tarpey Agricultural Advisory", "The Applicant"],
    clauses: [
      ["Development", "A two-bay extension to the existing slatted shed, as shown on Quinn Drafting's drawings, revision B or later."],
      ["Drawings", "Drawings are prepared by Quinn Drafting for the Agent. The Applicant confirms the site boundary shown on the site location map."],
      ["Notices", "The Agent places the newspaper notice. The Applicant puts up the site notice on the date given and sends a photo of it to the office."],
      ["Fees", "The council's application fee is paid by the Applicant. The Agent's fee is as quoted in the letter of 3 November."],
      ["Withdrawal", "The Applicant may withdraw the application at any time by telling the Agent in writing. Work done up to then is charged at the quoted rate."]
    ]
  },
  "tams-supplier": {
    title: "TAMS Supplier Declaration", ref: "BAS-Q-4471", org: "BURREN AGRI SALES", addr: "Ennis Road, Gort",
    intro: "This declaration goes with quotation BAS-Q-4471 from Burren Agri Sales Ltd (“the Supplier”) to Mary O'Connell of Kilmore Farm, Ardrahan (“the Applicant”), for use with the Applicant's TAMS application.",
    sides: ["For Burren Agri Sales Ltd", "Received for the Applicant by David Tarpey Agricultural Advisory"],
    clauses: [
      ["Equipment", "One low emission slurry spreader, 2,500 gallon tanker with a 7.5 m trailing shoe, as described in the attached specification."],
      ["Price", "€38,400 plus VAT, delivered to Kilmore Farm and set up on the Applicant's tractor."],
      ["Validity", "The quotation holds for ninety days from the date above."],
      ["Connection", "The Supplier confirms it is not connected to the Applicant by family or business, and that the quotation was prepared on the Supplier's normal terms."],
      ["Delivery", "Delivery within eight weeks of a written order."]
    ]
  },
  "authorisation": {
    title: "Farm Data Authorisation", ref: "DT-FA-2026-112",
    intro: "This form is made by the farmer named below (“the Farmer”) for David Tarpey Agricultural Advisory (“the Advisor”), so the Advisor can prepare the Farmer's scheme applications.",
    sides: ["For David Tarpey Agricultural Advisory", "The Farmer"],
    clauses: [
      ["What it covers", "The Advisor may view the Farmer's scheme records and maps on AgFood and prepare applications the Farmer has agreed to."],
      ["What it doesn't cover", "The Advisor won't lodge anything the Farmer hasn't agreed to, and won't share the Farmer's records with anyone else without asking."],
      ["Ending it", "The Farmer can end this authorisation at any time by telling the office in writing."]
    ]
  },
  "drafting": {
    title: "Drafting Services Agreement 2027", ref: "QD-SA-2027-006", org: "QUINN DRAFTING", addr: "Main Street, Loughrea",
    intro: "This agreement is made between Quinn Drafting (“the Draftsperson”) and David Tarpey Agricultural Advisory (“the Practice”) for farm building drawings in 2027.",
    sides: ["For Quinn Drafting", "For David Tarpey Agricultural Advisory"],
    clauses: [
      ["Work", "Site location maps, plans, elevations and sections for farm buildings, to the Practice's brief for each job."],
      ["Rates", "€380 for a standard drawing set and €90 for each revision after the second. Site surveys are €150 within 40 km of Gort."],
      ["Turnaround", "Drawings within ten working days of the brief, revisions within three."],
      ["Files", "Each drawing set is sent as PDF and filed in the farmer's folder. The Practice may use the drawings for the job they were made for."]
    ]
  },
  "variation": {
    title: "Contract Variation, Agricultural Advisor", ref: "DT-HR-2026-004",
    intro: "This letter varies the contract of employment between David Tarpey Agricultural Advisory (“the Practice”) and Eoin Kilkelly (“the Employee”) dated 2 March 2021. All other terms stay the same.",
    sides: ["For David Tarpey Agricultural Advisory", "Employee"],
    clauses: [
      ["Role", "Agricultural advisor, covering Connemara and the Clifden area, effective 1 January 2027."],
      ["Base", "The Employee may start and finish farm visit days from home when the visits are west of Oughterard."],
      ["Mileage", "Business mileage is paid at the Practice's mileage rate, claimed monthly on the mileage sheet and approved by the Principal."],
      ["Training", "The Practice pays for one advisor training course a year, agreed in advance."]
    ]
  },
  "fee-quote": {
    title: "Fee Quote, Planning and TAMS", ref: "DT-FQ-2026-058",
    intro: "Fee quote from David Tarpey Agricultural Advisory to John Fahy, Ballymore Farm, for planning and a TAMS application for a four-bay slatted shed. Signing below accepts the quote.",
    sides: ["For David Tarpey Agricultural Advisory", "Accepted by the Farmer"],
    clauses: [
      ["Scope", "Site visit, drawings through Quinn Drafting, the planning application and notices, then the TAMS application once planning is granted."],
      ["Fee", "€1,450 plus VAT for planning and €650 plus VAT for the TAMS application. The council fee is extra and paid by the Farmer."],
      ["Payment", "Half the planning fee on acceptance, the rest when the application is lodged. The TAMS fee is invoiced when it is lodged."]
    ]
  }
};

/* What "From Canvas" offers. `doc` points at SIGN_DOCS. */
export const SIGN_CANVAS_PICKS = [
  { name: "Annual advisory agreement 2027.pdf", where: "Practice / Agreements", meta: "2 pages", doc: "annual" },
  { name: "Farm data authorisation.pdf", where: "Templates", meta: "2 pages", doc: "authorisation" },
  { name: "Fee quote, planning and TAMS.pdf", where: "Farmers / John Fahy, Ballymore", meta: "2 pages", doc: "fee-quote" },
  { name: "Planning consent letter.pdf", where: "Planning", meta: "2 pages", doc: "planning-consent" }
];

/* Envelopes in the Sent list, newest work first. `party` is the signature column (0 left, 1 right). */
export const SIGN_ENVELOPES = [
  { id: "env-fahy", title: "John Fahy annual advisory agreement 2027", doc: "annual", status: "waiting", sentAgo: 2 * D + 3 * H,
    message: "Hi John, your agreement for 2027, the same cover as this year. Sign where marked and Bríd will send the February invoice. David",
    signers: [
      { name: "David Tarpey", email: "david@tarpeyadvisory.ie", party: 0, me: true, state: "signed", signedAgo: 2 * D + 3 * H - 4 },
      { name: "John Fahy", email: "john.fahy@example.ie", party: 1, state: "viewed", viewedAgo: D + 2 * H }
    ] },
  { id: "env-hession", title: "Declan Hession planning consent", doc: "planning-consent", status: "waiting", sentAgo: D + 4 * H,
    message: "Declan, the consent letter for the shed extension so we can lodge it for you. Once you've signed I'll countersign. David",
    signers: [
      { name: "Declan Hession", email: "d.hession@example.ie", party: 1, state: "signed", viewedAgo: D + 2 * H, signedAgo: 18 * H },
      { name: "David Tarpey", email: "david@tarpeyadvisory.ie", party: 0, me: true, state: "waiting" }
    ] },
  { id: "env-oconnell", title: "O'Connell TAMS supplier declaration", doc: "tams-supplier", status: "draft", editedAgo: D + 5 * H,
    message: "Noreen, the declaration to go with your spreader quote for Mary O'Connell. Orla signs for the office. David",
    signers: [
      { name: "Noreen Cahill", email: "noreen@burrenagri.example.ie", party: 0, state: "waiting" },
      { name: "Orla Mannion", email: "orla@tarpeyadvisory.ie", party: 1, state: "waiting" }
    ] },
  { id: "env-murphy", title: "Kathleen Murphy farm data authorisation", doc: "authorisation", status: "draft", editedAgo: 4 * D + 2 * H, signers: [] },
  { id: "env-cunningham", title: "Brendan Cunningham annual advisory agreement 2027", doc: "annual", status: "signed", sentAgo: 6 * D,
    message: "Brendan, your 2027 agreement as we went through on the phone. David",
    signers: [
      { name: "David Tarpey", email: "david@tarpeyadvisory.ie", party: 0, me: true, state: "signed", signedAgo: 6 * D - 10 },
      { name: "Brendan Cunningham", email: "b.cunningham@example.ie", party: 1, state: "signed", viewedAgo: 5 * D + 5 * H, signedAgo: 5 * D + 4 * H }
    ] },
  { id: "env-eoin", title: "Eoin Kilkelly contract variation", doc: "variation", status: "signed", sentAgo: 12 * D,
    message: "Eoin, the variation for the Connemara base and mileage, as we agreed. David",
    signers: [
      { name: "David Tarpey", email: "david@tarpeyadvisory.ie", party: 0, me: true, state: "signed", signedAgo: 12 * D - 10 },
      { name: "Eoin Kilkelly", email: "eoin@tarpeyadvisory.ie", party: 1, state: "signed", viewedAgo: 11 * D + 6 * H, signedAgo: 11 * D }
    ] },
  { id: "env-quinn", title: "Quinn Drafting services agreement 2027", doc: "drafting", status: "signed", sentAgo: 18 * D,
    message: "Tom, the 2027 drafting agreement with the new revision rate. David",
    signers: [
      { name: "Tom Quinn", email: "tom@quinndrafting.example.ie", party: 0, state: "signed", viewedAgo: 18 * D - 40, signedAgo: 17 * D + 2 * H },
      { name: "David Tarpey", email: "david@tarpeyadvisory.ie", party: 1, me: true, state: "signed", signedAgo: 17 * D }
    ] }
];
