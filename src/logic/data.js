/* Demo data and pure helpers for the Pulse prototype (David Tarpey Agricultural Advisory).
   Every name, farm, figure and deadline is fictional. Systems are simulated in the demo. */

const INK="var(--ink)", BODY="var(--body)", DIM="var(--dim)", FAINT="var(--faint)";
const LIME="var(--accent)", GREEN="var(--ok)", AMBER="var(--warn)", RED="var(--bad)", NEUTRAL="var(--neutral)";
const MONO="var(--mono)";

const ICONS = {
  navHome:"M12 3.2 3.6 9.1v10a1.5 1.5 0 0 0 1.5 1.5h13.8a1.5 1.5 0 0 0 1.5-1.5v-10L12 3.2Z M8.9 13.1h2l1-2.6 1.5 5 1.1-2.4h1.6",
  navAgents:"M12 2.4v2.3 M12 2.4a.9.9 0 1 0 0-.02 M8.2 6.5h7.6A2.2 2.2 0 0 1 18 8.7v5.1a2.2 2.2 0 0 1-2.2 2.2H8.2A2.2 2.2 0 0 1 6 13.8V8.7a2.2 2.2 0 0 1 2.2-2.2Z M9.9 10.6v1.4 M14.1 10.6v1.4 M6 10h-1.9 M18 10h1.9 M9.2 18.6h5.6 M9.2 21.2h5.6",
  navDash:"M4 5.6h7.2v5.1H4V5.6Z M13.6 5.6H20v8.6h-6.4V5.6Z M4 13.1h7.2v5.3H4v-5.3Z M13.6 16.6H20v1.8h-6.4v-1.8Z",
  navWork:"M9.4 4.4h5.2a1.4 1.4 0 0 1 1.4 1.4v1.1h2.4A1.6 1.6 0 0 1 20 8.5v9.1a1.6 1.6 0 0 1-1.6 1.6H5.6A1.6 1.6 0 0 1 4 17.6V8.5a1.6 1.6 0 0 1 1.6-1.6H8V5.8a1.4 1.4 0 0 1 1.4-1.4Z M8 6.9h8 M9.6 13.3l1.8 1.8 3.4-3.6",
  navRecords:"M12 3.6c3.9 0 7 1.1 7 2.5S15.9 8.6 12 8.6 5 7.5 5 6.1 8.1 3.6 12 3.6Z M5 6.1v5.7c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6.1 M5 11.8v5.7c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-5.7",
  navActivity:"M4.6 4.6h14.8A1.6 1.6 0 0 1 21 6.2v11.6a1.6 1.6 0 0 1-1.6 1.6H4.6A1.6 1.6 0 0 1 3 17.8V6.2a1.6 1.6 0 0 1 1.6-1.6Z M6 12.4h2.2l1.5-4.1 2.3 8 1.9-5.4 1.2 1.5H18",
  navAdmin:"M12 2.9 5 5.6v5.9c0 4 2.8 7.1 7 8.6 4.2-1.5 7-4.6 7-8.6V5.6L12 2.9Z M12 8.6a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z M8.8 16.3a3.6 3.6 0 0 1 6.4 0",
  helios:"M21 11.5a8.4 8.4 0 0 1-9 8.4 9.9 9.9 0 0 1-4-.8L3 21l1.9-4.9A8.3 8.3 0 0 1 4 11.5 8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5Z M8 12h1.6l1.2-2.6 1.6 5 1.4-2.4H16",
  inbox:"M3 13h4l1.5 3h7l1.5-3h4 M3 13l2.4-7A2 2 0 0 1 7.3 4.6h9.4a2 2 0 0 1 1.9 1.4L21 13v4.4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V13Z",
  work:"M6 4.6h12a1.6 1.6 0 0 1 1.6 1.6v12.2A1.6 1.6 0 0 1 18 20H6a1.6 1.6 0 0 1-1.6-1.6V6.2A1.6 1.6 0 0 1 6 4.6Z M8.4 10.4l1.9 1.9 3.9-3.9 M8.4 15.6h7.2",
  approvals:"M12 3.6 19.5 6v6.1c0 4-3.1 6.9-7.5 8.3-4.4-1.4-7.5-4.3-7.5-8.3V6L12 3.6Z M9.2 12.2l2 2 3.6-3.7",
  insights:"M4.5 19.5V13 M9.7 19.5V7.5 M14.9 19.5v-8 M20 19.5V5",
  people:"M12 12.5a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2Z M5 20.2c.9-3.1 3.6-4.9 7-4.9s6.1 1.8 7 4.9",
  orgs:"M4.5 20V6.4A1.4 1.4 0 0 1 5.9 5h6.2a1.4 1.4 0 0 1 1.4 1.4V20 M13.5 10.5h4.6A1.4 1.4 0 0 1 19.5 12v8 M3 20h18 M7.5 8.5h2.5 M7.5 12h2.5 M7.5 15.5h2.5",
  teams:"M9 12a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 12Z M16.5 12.5a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z M2.6 19.6c.8-2.8 3.2-4.4 6.4-4.4s5.6 1.6 6.4 4.4 M17 15.4c2.2.4 3.7 1.8 4.3 4.2",
  locations:"M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15.4 12 21 12 21Z M12 12.8a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z",
  visits:"M8 4v3 M16 4v3 M4.5 9.5h15 M6.4 6h11.2A1.9 1.9 0 0 1 19.5 8v10a1.9 1.9 0 0 1-1.9 1.9H6.4A1.9 1.9 0 0 1 4.5 18V8A1.9 1.9 0 0 1 6.4 6Z M9 13.5l1.6 1.6 3.4-3.4",
  autos:"M18.5 8.5A5 5 0 0 0 8.9 7.3 3.8 3.8 0 0 0 6 14.6 M8 17.5l3.2 3.2 M11.2 20.7l3.2-3.2 M11.2 20.7V9.6",
  health:"M3 12.5h3.4l2-5 3 10 2.2-5H21",
  modules:"M6.6 4.4h10.8a2.2 2.2 0 0 1 2.2 2.2v10.8a2.2 2.2 0 0 1-2.2 2.2H6.6a2.2 2.2 0 0 1-2.2-2.2V6.6a2.2 2.2 0 0 1 2.2-2.2Z M4.4 9.6h15.2 M9.6 19.6V9.6",
  agents:"M8.5 3.6h7A2.4 2.4 0 0 1 17.9 6v5.6a2.4 2.4 0 0 1-2.4 2.4h-7A2.4 2.4 0 0 1 6.1 11.6V6a2.4 2.4 0 0 1 2.4-2.4Z M9.6 8.2h.01 M14.4 8.2h.01 M12 14v2.6 M7.6 20.4h8.8 M12 16.6c-2.4 0-4.4 1.7-4.4 3.8h8.8c0-2.1-2-3.8-4.4-3.8Z",
  dash:"M4.4 4.4h6v6h-6v-6Z M13.6 4.4h6v3.6h-6V4.4Z M13.6 11.6h6v8h-6v-8Z M4.4 14h6v5.6h-6V14Z",
  files:"M5 7.2a1.8 1.8 0 0 1 1.8-1.8h3l1.8 2.2h5.6A1.8 1.8 0 0 1 19 9.4v7.4a1.8 1.8 0 0 1-1.8 1.8H6.8A1.8 1.8 0 0 1 5 16.8V7.2Z",
  pulseLine:"M2.5 12.5h3.6l2.1-6.4 3.2 12.2 2.6-8.4 1.8 2.6h5.7",
  records:"M6.4 3.6h7.4l4.2 4.2v12.6H6.4V3.6Z M13.4 3.8v4.2h4.2 M9 12.4h6 M9 16h4",
  tree:"M4.5 6h5 M4.5 12h5 M4.5 18h5 M12.5 6h7 M12.5 12h7 M12.5 18h7",
  graph:"M7 7.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Z M17.6 10.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Z M9.4 21.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Z M8.6 6.4l7.6 2.6 M15.8 11.4l-5.6 5.2",
  bell:"M6 8.5a6 6 0 0 1 12 0c0 6.5 2.6 8.5 2.6 8.5H3.4S6 15 6 8.5Z M10.3 20.5a1.94 1.94 0 0 0 3.4 0",
  billing:"M6.5 3.6h11a1 1 0 0 1 1 1v15.8l-2.4-1.5-2.3 1.5-2.3-1.5-2.3 1.5-2.2-1.5-2.5 1.5V4.6a1 1 0 0 1 1-1Z M9 8.5h6 M9 12h6 M9 15.5h3.4",
  desk:"M4 13.5h4.2l1.4 2.6h4.8l1.4-2.6H20 M4 13.5 6.3 6a1.6 1.6 0 0 1 1.5-1.1h8.4A1.6 1.6 0 0 1 17.7 6L20 13.5v4.4a1.6 1.6 0 0 1-1.6 1.6H5.6A1.6 1.6 0 0 1 4 17.9v-4.4Z M9.5 9h5",
  jobs:"M9 4.6h6a1.2 1.2 0 0 1 1.2 1.2v1H19a1.4 1.4 0 0 1 1.4 1.4v10.4A1.4 1.4 0 0 1 19 20H5a1.4 1.4 0 0 1-1.4-1.4V8.2A1.4 1.4 0 0 1 5 6.8h2.8v-1A1.2 1.2 0 0 1 9 4.6Z M7.8 12.5l2.4 2.4 4.6-4.6",
  time:"M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17Z M12 7.5V12l3 2",
  tractor:"M6.5 19.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z M17.5 19.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z M4 13.6V9.5h6l1.6 4 M10 9.5 9.2 5H6 M11.6 13.5h6.9l1-3.5H13",
  brief:"M3.5 17.5h17 M7 17.5a5 5 0 0 1 10 0 M12 5v2.6 M5.4 9.9l1.8 1.3 M18.6 9.9l-1.8 1.3 M9 20.5h6"
};

/* Ontology stays first and is never removed (PulseLogic enforces this too). */
const REC_SECTIONS = [
  {id:"ontology", label:"Ontology", blurb:"How every record connects: entities, predicates and the paths between them."},
  {id:"files", label:"Files", blurb:"Farmer documents from Google Drive: maps, drawings, letters and statements, indexed where Helios can read them."},
  {id:"contacts", label:"Contacts", blurb:"Every farmer, advisor and outside contact the practice deals with."},
  {id:"data", label:"Data", blurb:"The tools that used to be silos, the one database they feed, and each team's tables."},
  {id:"farmers", label:"Farmers", blurb:"Every farming client: advisor, services, jobs, time, billing and contribution in one record."}
];

/* [name, role, email, organisation, tag, colour]. Staff first: Metrics reads the first four as the team. */
const CONTACTS = [
  ["Ciarán Hynes","Senior agricultural advisor","ciaran@tarpeyadvisory.ie","David Tarpey Agricultural Advisory","staff","var(--accent)"],
  ["Orla Mannion","Agricultural advisor","orla@tarpeyadvisory.ie","David Tarpey Agricultural Advisory","staff","#9fd6f0"],
  ["Eoin Kilkelly","Agricultural advisor, Connemara","eoin@tarpeyadvisory.ie","David Tarpey Agricultural Advisory","staff","#a8e0c0"],
  ["Áine Coen","Office manager","aine@tarpeyadvisory.ie","David Tarpey Agricultural Advisory","staff","#c8b4f0"],
  ["Bríd Moran","Finance administrator","brid@tarpeyadvisory.ie","David Tarpey Agricultural Advisory","staff","#e6c78a"],
  ["Tom Quinn","Draftsperson","tom@quinndrafting.example","Quinn Drafting","supplier","#c8b4f0"],
  ["Mary O'Connell","Dairy farmer, 64 cows","mary.oconnell@example.ie","Kilmore Farm","client","#9fd6f0"],
  ["Tom Joyce","Suckler and sheep farmer","tom.joyce@example.ie","Castletaylor Farm","client","#a8e0c0"],
  ["Declan Hession","Beef finishing","d.hession@example.ie","Tubber Road Farm","client","#e6c78a"],
  ["John Fahy","Suckler beef, 48 cows","john.fahy@example.ie","Ballymore Farm","client","#c8b4f0"],
  ["Patrick Burke","Hill sheep, 210 ewes","p.burke@example.ie","Connemara Farm","watch","#e6c78a"],
  ["Paddy Kelly","Suckler farmer, 40 cows","paddy.kelly@example.ie","Kilchreest Farm","watch","#e2a08c"],
  ["Eileen Walsh","Suckler farmer, 22 cows","eileen.walsh@example.ie","Moyard Farm","watch","#e2a08c"]
];

const FILE_TREE = [
  {type:"folder", id:"f-farmers", name:"Farmers", depth:0},
  {type:"file", id:"fl-1", name:"Fahy farm map and folio.pdf", depth:1, parent:"f-farmers", indexed:true,
   path:"Farmers / John Fahy", title:"Fahy farm map and folio",
   facts:[["TYPE","PDF · 4 pages"],["ADDED","3 Nov 2025"],["INDEXED","All 4 pages"],["OWNER","Ciarán Hynes"]],
   body:["The folio and land map for Ballymore Farm, Craughwell: 62 ha across six parcels, with the two rented parcels marked separately.",
     "John mentioned this map when he rang about a new slatted shed, so it is the starting point for the site location map in any planning pack."],
   links:[["John Fahy","person"],["Ballymore Farm","org"]]},
  {type:"file", id:"fl-2", name:"Burke ACRES plan 2026.pdf", depth:1, parent:"f-farmers", indexed:true,
   path:"Farmers / Patrick Burke", title:"Burke ACRES plan 2026",
   facts:[["TYPE","PDF · 18 pages"],["ADDED","18 Oct 2026"],["INDEXED","All 18 pages"],["OWNER","Eoin Kilkelly"]],
   body:["The ACRES plan for Connemara Farm, Ballinaboy: hill sheep on 140 ha, including the commonage boundary agreed on the second visit.",
     "The job was a one-off €600 fee. Two trips from Gort made it the lowest-margin job of the year, which is why it shows up in Client profitability."],
   links:[["Patrick Burke","person"],["Connemara Farm","org"]]},
  {type:"folder", id:"f-schemes", name:"Schemes", depth:0},
  {type:"file", id:"fl-3", name:"O'Connell TAMS application draft.pdf", depth:1, parent:"f-schemes", indexed:true,
   path:"Schemes / TAMS / Mary O'Connell", title:"O'Connell TAMS application draft",
   facts:[["TYPE","PDF · 9 pages"],["ADDED","3 Dec 2026"],["INDEXED","All 9 pages"],["OWNER","Orla Mannion"]],
   body:["Draft application for a low emission slurry spreader on Kilmore Farm, Ardrahan. Quote 1 from the dealer in Gort is attached.",
     "Supplier quotation 2 is still missing. The tranche closes in four days, so Deadline Guardian has flagged the job.",
     "Nothing is lodged until David has reviewed the draft. The submission is only marked confirmed once the AgFood acknowledgement is filed here."],
   links:[["Mary O'Connell","person"],["Kilmore Farm","org"]]},
  {type:"file", id:"fl-4", name:"O'Connell spreader quote 1.pdf", depth:1, parent:"f-schemes", indexed:true,
   path:"Schemes / TAMS / Mary O'Connell", title:"O'Connell spreader quote 1",
   facts:[["TYPE","PDF · 2 pages"],["ADDED","1 Dec 2026"],["INDEXED","Both pages"],["OWNER","Orla Mannion"]],
   body:["Quotation from the dealer in Gort for a trailed spreader with a dribble bar. Valid for 60 days.",
     "A second, comparable quote is needed for the application. Mary is waiting on another dealer."],
   links:[["Mary O'Connell","person"],["Kilmore Farm","org"]]},
  {type:"file", id:"fl-5", name:"Hehir Department letter.pdf", depth:1, parent:"f-schemes", indexed:true,
   path:"Schemes / Inspections / Bernie Hehir", title:"Hehir Department letter",
   facts:[["TYPE","PDF · 1 page"],["ADDED","6 Dec 2026"],["INDEXED","1 page"],["OWNER","Áine Coen"]],
   body:["A letter about a land eligibility inspection on Ruan Farm. Bernie dropped it into the office and Áine scanned it to her folder.",
     "There is a request on the client desk for an advisor to go through it with her this week."],
   links:[["Ruan Farm","org"]]},
  {type:"folder", id:"f-planning", name:"Planning", depth:0},
  {type:"file", id:"fl-6", name:"Hession slatted shed: elevations rev B.pdf", depth:1, parent:"f-planning", indexed:true,
   path:"Planning / Declan Hession", title:"Hession slatted shed: elevations rev B",
   facts:[["TYPE","PDF · 3 pages"],["ADDED","4 Dec 2026"],["INDEXED","All 3 pages"],["OWNER","Ciarán Hynes"]],
   body:["Revised elevations from Quinn Drafting for the slatted shed extension at Tubber Road Farm. Rev B changes the gable.",
     "The planning pack still needs the site notice photo and the newspaper notice before it can be lodged."],
   links:[["Declan Hession","person"],["Tom Quinn","person"],["Tubber Road Farm","org"]]},
  {type:"file", id:"fl-7", name:"Kelly planning lodgement receipt 26-0418.pdf", depth:1, parent:"f-planning", indexed:true,
   path:"Planning / Paddy Kelly", title:"Kelly planning lodgement receipt 26-0418",
   facts:[["TYPE","PDF · 1 page"],["ADDED","4 Nov 2026"],["INDEXED","1 page"],["OWNER","Ciarán Hynes"]],
   body:["Galway County Council receipt for the cattle shed and dungstead application at Kilchreest Farm.",
     "The decision is pending. A TAMS application can start once it comes through."],
   links:[["Paddy Kelly","person"],["Kilchreest Farm","org"]]},
  {type:"folder", id:"f-finance", name:"Finance", depth:0},
  {type:"file", id:"fl-8", name:"SI-10418 Paddy Kelly.pdf", depth:1, parent:"f-finance", indexed:true,
   path:"Finance / Invoices", title:"SI-10418 Paddy Kelly",
   facts:[["TYPE","PDF · 1 page"],["VALUE","€799.50"],["AGE","74 days"],["OWNER","Bríd Moran"]],
   body:["Survey and drawings for the Kilchreest cattle shed: €650 plus VAT, issued from Sage.",
     "Bríd has sent one reminder and made one call. Paddy said he will pay when the planning decision comes."],
   links:[["Paddy Kelly","person"],["Kilchreest Farm","org"]]},
  {type:"file", id:"fl-9", name:"Mileage November.xlsx", depth:1, parent:"f-finance", indexed:false,
   path:"Finance / Mileage", title:"Mileage November",
   facts:[["TYPE","XLSX · 3 sheets"],["ADDED","1 Dec 2026"],["INDEXED","Not indexed"],["OWNER","Bríd Moran"]],
   body:["The advisors' mileage and expense sheet for November. Pulse imported 14 rows from it; three are waiting on approval.",
     "Spreadsheets are stored but not indexed by default. The figures Helios quotes come from the imported rows, not from this file."],
   links:[["Eoin Kilkelly","person"],["Orla Mannion","person"]]}
];

const ONTO_NODES = [
  ["Farmer","entity",500,300,1,"Every farming client: farm, herd number, region, advisor and annual contract."],
  ["Advisor","entity",300,190,1,"Staff who do the work: advisors, the office and finance, scoped by role."],
  ["Request","entity",700,190,1,"A call, email, text or walk-in on the client desk, with an owner and a callback time."],
  ["Time entry","entity",250,430,1,"Hours against a farmer and a job, from the office, the phone or a visit."],
  ["Job","entity",690,430,1,"Scheme work, planning, accounts or advice, with steps, a checklist and fee milestones."],
  ["Application","entity",850,320,0,"A scheme submission with its reference. Marked confirmed by a person, with the AgFood acknowledgement attached."],
  ["Invoice","ledger",390,95,0,"Issued in Sage, the source of truth. Invoice and debtor status are simulated in this demo."],
  ["Payment","ledger",620,95,0,"A Stripe payment matched to a Sage invoice. Simulated in this demo."],
  ["Visit","module",860,470,0,"A farm visit with its advisor and mileage, from the calendar and the mileage sheet."],
  ["Document","entity",140,300,0,"Maps, drawings, letters and statements from the farmer's Drive folder. Indexed pages are what Helios can read."],
  ["advises","predicate",395,240,0,"Advisor → Farmer."],
  ["raised by","predicate",605,240,0,"Request → Farmer."],
  ["logged by","predicate",360,370,0,"Time entry → Advisor."],
  ["done for","predicate",600,370,0,"Job → Farmer."],
  ["attached to","predicate",140,372,0,"Document → anything."]
];

const ONTO_EDGES = [
  [500,300,300,190],[500,300,700,190],[500,300,250,430],[500,300,690,430],
  [500,300,850,320],[500,300,390,95],[500,300,620,95],[500,300,140,300],
  [300,190,250,430],[700,190,860,470],[690,430,850,320],[690,430,860,470],
  [300,190,140,300],[390,95,620,95]
];

const REC_TEMPLATES = [
  ["Field sheet","Records","Labelled fields in a grid. The default for a farmer, advisor or area.",
   "M5 5.5h14v13H5v-13Z M5 10h14 M12 10v8.5","grid"],
  ["Contact card","Records","A portrait, key fields and every linked record in one compact panel.",
   "M12 11.5a3.4 3.4 0 1 0 0-6.8 3.4 3.4 0 0 0 0 6.8Z M5.5 19c.8-3 3.3-4.7 6.5-4.7s5.7 1.7 6.5 4.7","card"],
  ["Directory","Records","A sortable table of many records at once, built for lists.",
   "M4.5 6.5h15 M4.5 12h15 M4.5 17.5h15 M4.5 6.5h.01 M4.5 12h.01 M4.5 17.5h.01","rows"],
  ["Timeline","Case work","Ordered events with who did what and when. Good for a case or a claim.",
   "M12 3.5v17 M12 7.5h6 M12 13h-6 M12 18h6","timeline"],
  ["Kanban board","Case work","Cards in columns by status. For anything that moves through stages.",
   "M5 5h4.5v14H5V5Z M9.75 5h4.5v9h-4.5V5Z M14.5 5H19v6h-4.5V5Z","kanban"],
  ["Checklist","Case work","Ticked steps in order, with an owner and a due date on each.",
   "M5 6.5h2l1.4 1.4L11 5.5 M5 12.5h2l1.4 1.4 2.6-2.4 M5 18.5h2l1.4 1.4 2.6-2.4 M15 6.5h4 M15 12.5h4 M15 18.5h4","checklist"],
  ["Ledger","Finance","Rows and running totals. For anything with amounts and dates.",
   "M4 6h16 M4 12h16 M4 18h16 M9 3.5v17","ledger"],
  ["Invoice","Finance","Line items, totals and a status, built to be sent rather than just stored.",
   "M7 3.5h10v17H7v-17Z M9.5 8h5 M9.5 11.5h5 M9.5 15h3","invoice"],
  ["Document","Notes","Long-form text with linked records pulled out down the side.",
   "M7 3.5h7l5 5v12H7v-17Z M14 3.7v5h5 M10 13h6 M10 16.5h4","document"],
  ["Gallery","Notes","A wall of images and files with a caption on each, for a farm or a job.",
   "M4.5 6h6v6h-6V6Z M13.5 6h6v6h-6V6Z M4.5 14h6v4h-6v-4Z M13.5 14h6v4h-6v-4Z","gallery"],
  ["Map & locations","Ops","A pinboard of places, with the record's fields beside each pin.",
   "M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15.4 12 21 12 21Z M12 12.8a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z","map"],
  ["Schedule","Ops","A calendar of bookings against this record, with recurring rules.",
   "M8 4v3 M16 4v3 M4.5 9.5h15 M6.4 6h11.2A1.9 1.9 0 0 1 19.5 8v10a1.9 1.9 0 0 1-1.9 1.9H6.4A1.9 1.9 0 0 1 4.5 18V8A1.9 1.9 0 0 1 6.4 6Z","schedule"]
];
const REC_TEMPLATE_CATS = ["All","Records","Case work","Finance","Notes","Ops"];

/* ---- admin hub ---- */
/* ---- admin hub: 13 settings areas in five groups ---- */
const PEOPLE = [
  ["Áine Coen","Office manager","aine@tarpeyadvisory.ie","Gort office","active","Admin","4 min ago"],
  ["Bríd Moran","Finance administrator","brid@tarpeyadvisory.ie","Gort office","active","Manager","20 min ago"],
  ["Ciarán Hynes","Senior agricultural advisor","ciaran@tarpeyadvisory.ie","Gort and Loughrea","active","Manager","12 min ago"],
  ["Orla Mannion","Agricultural advisor","orla@tarpeyadvisory.ie","Kinvara and Ennis","active","Standard","48 min ago"],
  ["Eoin Kilkelly","Agricultural advisor","eoin@tarpeyadvisory.ie","Connemara","active","Standard","2 h ago"],
  ["Tom Quinn","Draftsperson · Quinn Drafting","tom@quinndrafting.example","Outside the office","external","External","3 days ago"]
];
const ROLE_LEVELS = ["Admin","Manager","Standard","External"];
const PERM_KEYS = [["view","View records"],["edit","Edit records"],["approve","Approve payments"]];
const GRANT_DEFS = [
  ["view","View records","Read anything in scope"],
  ["edit","Edit records","Create and change records"],
  ["approve","Approve decisions","Say yes to parked work"],
  ["pay","Release payments","Send money out"],
  ["export","Export data","Download and share out"],
  ["agents","Manage agents","Create and grant agents"],
  ["settings","Change settings","Modules, roles, integrations"],
  ["audit","Read the audit log","Every action, everyone"]
];
const ROLE_SCOPES = ["All records","Their area","Assigned only"];
const DEFAULT_PERMS = {Admin:{view:true,edit:true,approve:true}, Manager:{view:true,edit:true,approve:true},
  Standard:{view:true,edit:true,approve:false}, External:{view:true,edit:false,approve:false}};
/* Every system in this demo is simulated: the figures are sample data and nothing reaches a live
   account. Status text says so; nothing is shown as failing. */
const INTEGRATIONS = [
  {name:"DAFM / AgFood", blurb:"Scheme application status read into each job. Simulated in this demo. A submission is only marked confirmed by a person, with the AgFood acknowledgement attached.", tint:"#2e8b57", status:"simulated", statusKind:"ok",
   glyph:"M6.4 3.6h7.4l4.2 4.2v12.6H6.4V3.6Z M13.4 3.8v4.2h4.2 M9 13.2l2 2 4-4",
   lastSync:"Sample data", usage:"26 applications tracked", auth:"Demo only", scopes:["Read status"]},
  {name:"Sage Accounting", blurb:"The source of truth for invoices and debtors. Pulse drafts invoices for Bríd to check. Creating them in Sage and reading debtor status are simulated in this demo.", tint:"#00d639", status:"simulated", statusKind:"ok",
   glyph:"M4 8 12 4.5 20 8 12 11.5 4 8Z M4 13 12 16.5 20 13 M4 18 12 21.5 20 18",
   lastSync:"Sample data", usage:"10 invoices in the demo", auth:"Demo only", scopes:["Read","Draft"]},
  {name:"Stripe", blurb:"Card payments taken against Sage-issued invoices and matched back to them. Simulated in this demo: no card is charged.", tint:"#635bff", status:"simulated", statusKind:"ok",
   glyph:"M4 7h16v10H4V7Z M4 10.5h16 M7 14.5h4",
   lastSync:"Sample data", usage:"7 payments matched", auth:"Demo only", scopes:["Read payments"]},
  {name:"Google Drive", blurb:"Each farmer's folder of maps, drawings, letters and statements, filed against the record and indexed for Helios. Sample files in this demo.", tint:"#1fa463", status:"simulated", statusKind:"ok",
   glyph:"M5 7.2a1.8 1.8 0 0 1 1.8-1.8h3l1.8 2.2h5.6A1.8 1.8 0 0 1 19 9.4v7.4a1.8 1.8 0 0 1-1.8 1.8H6.8A1.8 1.8 0 0 1 5 16.8V7.2Z",
   lastSync:"Sample data", usage:"24 farmer folders", auth:"Demo only", scopes:["Read","File"]},
  {name:"Excel mileage sheets", blurb:"The monthly mileage and expense sheet, imported row by row so each claim reaches approval with its visit attached. Sample sheet in this demo.", tint:"#1d6f42", status:"simulated", statusKind:"ok",
   glyph:"M4 6h16 M4 12h16 M4 18h16 M9 3.5v17",
   lastSync:"Sample data", usage:"14 rows from November", auth:"File import", scopes:["Import"]},
  {name:"Office telephone", blurb:"Call metadata and notes from the office phone, turned into requests on the client desk. Sample calls only: compatibility with the office system is not yet checked.", tint:"#f0994b", status:"sample data", statusKind:"warn",
   glyph:"M5 4.5h3.6l1.8 4.4-2.3 1.4a10.4 10.4 0 0 0 5.6 5.6l1.4-2.3 4.4 1.8V19a1.5 1.5 0 0 1-1.6 1.5A15.6 15.6 0 0 1 3.5 6.1 1.5 1.5 0 0 1 5 4.5Z",
   lastSync:"Sample data", usage:"Sample calls only", auth:"Not checked", scopes:["Read call details"]},
  {name:"Revenue ROS", blurb:"An optional export of the reviewed farm accounts summary, ready for tax return preparation. Pulse never files anything with Revenue.", tint:"#00796b", status:"export only", statusKind:"ok",
   glyph:"M12 4v11 M7.5 10.5 12 15l4.5-4.5 M5 19.5h14",
   lastSync:"On request", usage:"Reviewed exports only", auth:"No connection", scopes:["Export"]}
];

/* Background catalogue. Each entry is pure CSS so a tile is the real thing at
   thumbnail size, not a picture of it. */
const BG_DEFS = [
  {id:"bloom", name:"Bloom", cat:"Signature",
   css:"background:radial-gradient(60% 48% at 50% 34%, var(--accent-faint), transparent 72%), radial-gradient(44% 38% at 16% 84%, rgba(255,255,255,.05), transparent 70%)",
   thumb:"background:radial-gradient(62% 58% at 46% 34%, var(--accent-soft), transparent 74%), radial-gradient(50% 46% at 82% 84%, rgba(255,255,255,.08), transparent 72%), var(--surface-2)"},
  {id:"mist", name:"Mist", cat:"Signature",
   css:"background:radial-gradient(52% 44% at 24% 22%, rgba(255,255,255,.07), transparent 70%), radial-gradient(56% 46% at 80% 76%, rgba(255,255,255,.05), transparent 72%)",
   thumb:"background:radial-gradient(58% 52% at 24% 22%, rgba(255,255,255,.16), transparent 72%), radial-gradient(60% 54% at 82% 78%, rgba(255,255,255,.10), transparent 74%), var(--surface-2)"},
  {id:"grid", name:"Grid", cat:"Signature",
   css:"background-image:linear-gradient(var(--border) 1px, transparent 1px),linear-gradient(90deg, var(--border) 1px, transparent 1px);background-size:56px 56px;mask-image:radial-gradient(62% 56% at 50% 46%, #000, transparent 78%);-webkit-mask-image:radial-gradient(62% 56% at 50% 46%, #000, transparent 78%)",
   thumb:"background-color:var(--surface-2);background-image:linear-gradient(var(--border-strong) 1px, transparent 1px),linear-gradient(90deg, var(--border-strong) 1px, transparent 1px);background-size:14px 14px"},
  {id:"none", name:"None", cat:"Signature", css:"", thumb:"background:var(--surface-2)"},

  {id:"aurora", name:"Aurora", cat:"Gradient",
   css:"background:radial-gradient(70% 52% at 18% 8%, var(--bloom-a), transparent 66%), radial-gradient(64% 48% at 84% 22%, var(--bloom-b), transparent 68%), radial-gradient(70% 60% at 50% 104%, var(--bloom-c), transparent 70%);filter:blur(24px)",
   thumb:"background:radial-gradient(72% 60% at 16% 6%, var(--bloom-a), transparent 68%), radial-gradient(66% 54% at 86% 24%, var(--bloom-b), transparent 70%), radial-gradient(74% 66% at 50% 108%, var(--bloom-c), transparent 72%), var(--surface-2)"},
  {id:"horizon", name:"Horizon", cat:"Gradient",
   css:"background:linear-gradient(180deg, transparent 0%, var(--accent-faint) 58%, transparent 100%), radial-gradient(90% 40% at 50% 72%, var(--accent-soft), transparent 70%)",
   thumb:"background:linear-gradient(180deg, var(--surface-2) 0%, var(--accent-faint) 58%, var(--surface-2) 100%), radial-gradient(90% 44% at 50% 74%, var(--accent-soft), transparent 70%)"},
  {id:"dusk", name:"Dusk", cat:"Gradient",
   css:"background:linear-gradient(200deg, var(--bloom-c) -10%, transparent 46%), linear-gradient(20deg, var(--bloom-b) -10%, transparent 52%);opacity:.5",
   thumb:"background:linear-gradient(200deg, var(--bloom-c) -12%, transparent 48%), linear-gradient(20deg, var(--bloom-b) -12%, transparent 54%), var(--surface-2)"},
  {id:"ember", name:"Ember", cat:"Gradient",
   css:"background:radial-gradient(60% 70% at 84% 96%, var(--bloom-a), transparent 64%), radial-gradient(50% 60% at 10% 96%, var(--bloom-c), transparent 66%)",
   thumb:"background:radial-gradient(64% 76% at 84% 100%, var(--bloom-a), transparent 66%), radial-gradient(54% 66% at 8% 100%, var(--bloom-c), transparent 68%), var(--surface-2)"},

  {id:"mesh", name:"Mesh", cat:"Abstract",
   css:"background-image:radial-gradient(var(--border-strong) 1px, transparent 1px);background-size:22px 22px;mask-image:radial-gradient(70% 62% at 50% 46%, #000, transparent 76%);-webkit-mask-image:radial-gradient(70% 62% at 50% 46%, #000, transparent 76%)",
   thumb:"background-color:var(--surface-2);background-image:radial-gradient(var(--border-strong) 1px, transparent 1px);background-size:8px 8px"},
  {id:"contour", name:"Contour", cat:"Abstract",
   css:"background:repeating-radial-gradient(circle at 30% 110%, transparent 0 22px, var(--border) 22px 23px);mask-image:radial-gradient(80% 70% at 40% 80%, #000, transparent 78%);-webkit-mask-image:radial-gradient(80% 70% at 40% 80%, #000, transparent 78%)",
   thumb:"background:repeating-radial-gradient(circle at 26% 116%, var(--surface-2) 0 9px, var(--border-strong) 9px 10px)"},
  {id:"weave", name:"Weave", cat:"Abstract",
   css:"background:repeating-linear-gradient(48deg, transparent 0 16px, var(--border) 16px 17px), repeating-linear-gradient(-48deg, transparent 0 16px, var(--border) 16px 17px);opacity:.7",
   thumb:"background-color:var(--surface-2);background-image:repeating-linear-gradient(48deg, transparent 0 7px, var(--border-strong) 7px 8px), repeating-linear-gradient(-48deg, transparent 0 7px, var(--border-strong) 7px 8px)"},
  {id:"halo", name:"Halo", cat:"Abstract",
   css:"background:repeating-radial-gradient(circle at 50% 50%, transparent 0 46px, var(--accent-line) 46px 47px);mask-image:radial-gradient(60% 60% at 50% 50%, #000, transparent 72%);-webkit-mask-image:radial-gradient(60% 60% at 50% 50%, #000, transparent 72%)",
   thumb:"background:repeating-radial-gradient(circle at 50% 50%, var(--surface-2) 0 11px, var(--accent-line) 11px 12px)"},
  {id:"drift", name:"Drift", cat:"Abstract",
   css:"background:conic-gradient(from 210deg at 32% 38%, var(--bloom-b), transparent 38%), conic-gradient(from 20deg at 76% 70%, var(--bloom-a), transparent 34%);filter:blur(30px);opacity:.6",
   thumb:"background:conic-gradient(from 210deg at 32% 38%, var(--bloom-b), transparent 38%), conic-gradient(from 20deg at 76% 70%, var(--bloom-a), transparent 34%), var(--surface-2)"},
  {id:"scan", name:"Scanlines", cat:"Abstract",
   css:"background:repeating-linear-gradient(0deg, var(--border) 0 1px, transparent 1px 7px);mask-image:linear-gradient(180deg, #000, transparent 88%);-webkit-mask-image:linear-gradient(180deg, #000, transparent 88%)",
   thumb:"background-color:var(--surface-2);background-image:repeating-linear-gradient(0deg, var(--border-strong) 0 1px, transparent 1px 5px)"}
];

const THEMES = [
  {id:"dark", label:"Dark", group:"Dark", bg:"#0b0c0b", surface:"#1a1c19", ink:"#f2f3ef", accent:"#c8f04b"},
  {id:"indigo", label:"Indigo", group:"Dark", bg:"#0a0b13", surface:"#1a1b26", ink:"#f0f1fa", accent:"#8b93ff"},
  {id:"slate", label:"Slate", group:"Dark", bg:"#100e0c", surface:"#211c17", ink:"#f4f0ea", accent:"#e8a14a"},
  {id:"plum", label:"Plum", group:"Dark", bg:"#100a10", surface:"#20151f", ink:"#f6eef4", accent:"#f077b0"},
  {id:"ember", label:"Ember", group:"Dark", bg:"#0b0b0b", surface:"#1c1714", ink:"#f7f3ef", accent:"#f4561a"},
  {id:"harbour", label:"Pasture dark", group:"Dark", bg:"#101713", surface:"#19231D", ink:"#E9EFE9", accent:"#8FBD9D"},
  {id:"cargo", label:"Cargo", group:"Dark", bg:"#0a0a0a", surface:"#1a1c1a", ink:"#f2f5f2", accent:"#4ade80"},
  {id:"ocean", label:"Ocean", group:"Dark", bg:"#080e12", surface:"#141f25", ink:"#eaf4f8", accent:"#4fd4d0"},
  {id:"graphite", label:"Graphite", group:"Dark", bg:"#111112", surface:"#212124", ink:"#f4f4f5", accent:"#f4f4f5"},
  {id:"light", label:"Pasture", group:"Light", bg:"#F5F6F2", surface:"#FFFFFF", ink:"#19251E", accent:"#315B43"},
  {id:"warm", label:"Warm paper", group:"Light", bg:"#faf5ec", surface:"#fffdf9", ink:"#2a2016", accent:"#c9683f"},
  {id:"mist", label:"Mist", group:"Light", bg:"#eef1f4", surface:"#ffffff", ink:"#141e20", accent:"#0e9f6e"},
  {id:"sand", label:"Sand", group:"Light", bg:"#f6f1e6", surface:"#fffdf7", ink:"#221d12", accent:"#7d5fd6"}
];

const ADMIN_ICONS = {
  people:"M12 12.5a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2Z M5 20.2c.9-3.1 3.6-4.9 7-4.9s6.1 1.8 7 4.9",
  teams:"M9 12a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 12Z M16.5 12.5a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z M2.6 19.6c.8-2.8 3.2-4.4 6.4-4.4s5.6 1.6 6.4 4.4 M17 15.4c2.2.4 3.7 1.8 4.3 4.2",
  structure:"M4.5 20V6.4A1.4 1.4 0 0 1 5.9 5h6.2a1.4 1.4 0 0 1 1.4 1.4V20 M13.5 10.5h4.6A1.4 1.4 0 0 1 19.5 12v8 M3 20h18 M7.5 8.5h2.5 M7.5 12h2.5",
  shield:"M12 3.6 19.5 6v6.1c0 4-3.1 6.9-7.5 8.3-4.4-1.4-7.5-4.3-7.5-8.3V6L12 3.6Z M9.2 12.2l2 2 3.6-3.7",
  agent:"M2 12h4l2.5-6 3.5 12 3-8 2 2h5",
  flow:"M18.5 8.5A5 5 0 0 0 8.9 7.3 3.8 3.8 0 0 0 6 14.6 M8 17.5l3.2 3.2 M11.2 20.7l3.2-3.2 M11.2 20.7V9.6",
  plug:"M9 3.5v5 M15 3.5v5 M6.5 8.5h11v3a5.5 5.5 0 0 1-11 0v-3Z M12 17v3.5",
  modules:"M6.6 4.4h10.8a2.2 2.2 0 0 1 2.2 2.2v10.8a2.2 2.2 0 0 1-2.2 2.2H6.6a2.2 2.2 0 0 1-2.2-2.2V6.6a2.2 2.2 0 0 1 2.2-2.2Z M4.4 9.6h15.2 M9.6 19.6V9.6",
  health:"M3 12.5h3.4l2-5 3 10 2.2-5H21",
  lock:"M6.5 10.5h11a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19v-7a1.5 1.5 0 0 1 1.5-1.5Z M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3",
  audit:"M8 3.5h8l3.5 3.5v13a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 6 3.5h2Z M9 12h6 M9 16h4",
  brand:"M12 3.5 14.6 9l6.4.6-4.8 4.2 1.4 6.2-5.6-3.3-5.6 3.3 1.4-6.2L3 9.6 9.4 9 12 3.5Z",
  bell:"M6 8.5a6 6 0 0 1 12 0c0 6.5 2.6 8.5 2.6 8.5H3.4S6 15 6 8.5Z M10.3 20.5a1.94 1.94 0 0 0 3.4 0",
  data:"M4.5 7.5c0-1.7 3.4-3 7.5-3s7.5 1.3 7.5 3-3.4 3-7.5 3-7.5-1.3-7.5-3Z M4.5 7.5v9c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-9 M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"
};

const ADMIN_CARDS = [
  {id:"people", group:"ORGANISATION", title:"People & access", icon:"people", tint:"#6ad0f0",
   blurb:"Invite, suspend and offboard the people who use Pulse.",
   tags:["6 people","4 teams","1 office"], badge:"1 waiting", badgeKind:"warn",
   footer:"Sign-ins checked 4 minutes ago", action:"Review 1 invite",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Add, invite or remove staff","",""],["Create teams","4 teams"],["Assign managers","2 reporting lines"],
     ["Set locations","Gort office · Loughrea · Kinvara · Ennis · Clifden"],["Suspend accounts","none suspended"],["View last sign-in","6 people"]]},
  {id:"teams", group:"ORGANISATION", title:"Roles & permissions", icon:"shield", tint:"var(--accent)",
   blurb:"Permission templates, and exactly what each person can reach.",
   tags:["4 roles","48 permissions","3 scopes"],
   heroLabel:"THE QUESTION THIS ANSWERS", heroAction:"Show me what someone can access",
   heroText:"Pick a person and see every farmer record, action and export they can reach, resolved through their grants rather than guessed from the menus.",
   footer:"Preview Pulse as another user", action:"Open preview",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Create permission templates","4 in use"],["View, edit, export and delete access","per permission"],
     ["Restrict by team, area or assigned advisor","3 scopes"],["Set approval limits","€250 threshold"],["Preview Pulse as another user",""]]},
  {id:"structure", group:"ORGANISATION", title:"Company structure", icon:"structure", tint:"#f0c04b",
   blurb:"Who reports to whom, where they work and when.",
   tags:["1 office","5 areas","EUR"],
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Company details","David Tarpey Agricultural Advisory"],["Departments","3"],["Teams","4"],["Locations","Gort office and 5 areas"],
     ["Reporting lines","5"],["Working hours","08:30 to 17:30, Mon to Fri"],["Holidays","Irish public holidays"],
     ["Default currency and timezone","EUR · Europe/Dublin"]]},

  {id:"agents", group:"CONTROL", title:"Agents & AI controls", icon:"agent", tint:"var(--accent)",
   blurb:"What agents may read, what they may do, and where they must stop.",
   tags:["5 agents","Helios on top","€0.41 spent"],
   heroLabel:"GLOBAL CONTROL", heroAction:"Pause every agent",
   heroText:"One switch stops every agent at once. Anything mid-run finishes its current step and then holds.",
   footer:"Agents never lodge with the Department, approve money or contact a farmer on their own", action:"Review limits",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Create approved agent roles","5 approved"],["Control which data agents can read","by permission"],
     ["Control which actions agents can take","read · write · external"],["Set approval requirements","all write tools", true],
     ["Set spending and usage limits","€20/month cap"],["Manage agent memory and retention","90 days"]]},
  {id:"wf", group:"CONTROL", title:"Workflow controls", icon:"flow", tint:"#9d8cf5",
   blurb:"The guardrails for anything that runs on its own.",
   tags:["David only","2 approval rules","Retry twice"],
   footer:"Recurring runs live in Work, on the Calendar", action:"Open Work",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Who can create workflows","Admins only"],["Maximum autonomy","proposes, never sends", true],
     ["Scheme submissions","always lodged by a person", true],["Approval rules","2 configured"],["Failure handling","retry twice, then notify"],
     ["Usage limits","100 runs/day"],["Global pause","all workflows", true],["Default notification settings","inbox only"]]},
  {id:"notif", group:"CONTROL", title:"Notifications", icon:"bell", tint:"#f0994b",
   blurb:"Which events reach people, on which channel, and when not to.",
   tags:["Inbox","Email","Quiet 19:00 to 07:00"],
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Which events trigger notifications","12 of 18 events"],["Email","", true],["Text message","", true],
     ["Mobile push","", false],["In-app","", true],["Escalation rules","after 4 hours unread"],
     ["Quiet hours","19:00 to 07:00"],["Daily and weekly summaries","07:00 daily"]]},

  {id:"integrations", group:"SYSTEMS", title:"Integrations", icon:"plug", tint:"#6ad0f0",
   blurb:"AgFood, Sage, Stripe, Drive and the rest, and which way data flows.",
   tags:["7 systems","Simulated in this demo","No live accounts"],
   footer:"Every connection runs on sample data in this demo", action:"Open integrations",
   listLabel:"CONNECTIONS",
   rows:[["DAFM / AgFood","status import, simulated"],["Sage Accounting","invoices and debtors, simulated"],["Stripe","payments, simulated"],["Google Drive","farmer folders, sample files"],
     ["Excel mileage sheets","file import"],["Office telephone","sample calls, not yet checked"],["Revenue ROS","reviewed export only"]]},
  {id:"modules", group:"SYSTEMS", title:"Modules & configuration", icon:"modules", tint:"#f0c04b",
   blurb:"Turn modules on, and make Pulse speak the practice's own words.",
   tags:["5 installed","1 available","2 renamed terms"],
   heroLabel:"TERMINOLOGY", heroAction:"Edit terminology",
   heroText:"Organisation reads as Farmer, and Task reads as Job, everywhere in the interface, including what Helios says back to you.",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Enable or disable modules","5 installed"],["Rename business terminology","2 overridden"],
     ["Create custom fields","7 fields"],["Configure statuses","5 sets"],["Edit record types","10 types"],
     ["Set required information","per record type"],["Manage form layouts","4 layouts"]]},
  {id:"health", group:"SYSTEMS", title:"Data health", icon:"health", tint:"#e2705c",
   blurb:"What Pulse found in the data, and the fix for each.",
   tags:["7 issue types","49 records affected"], badge:"2 fixes ready", badgeKind:"warn",
   footer:"Last scanned 12 minutes ago", action:"Fix 2 automatically",
   listLabel:"ISSUES FOUND",
   trend:[88,79,71,66,58,53,49],
   bySeverity:[["High","3",RED],["Medium","8",AMBER],["Low","38",DIM]],
   issues:[["Missing herd numbers","3","high","Three new clients have no herd number yet","Review"],
     ["Duplicate farmer records","6","medium","Same herd number on two records","Fix automatically"],
     ["Farmers with no advisor","2","medium","A new enquiry and one farm transfer","Assign"],
     ["Mileage rows with no farmer","9","low","From the November sheet","Review"],
     ["Out-of-date contact details","14","low","Not confirmed in over two years","Fix automatically"],
     ["Documents not filed to a farmer","11","low","Drive uploads with no folder match","Review"],
     ["Records needing review","4","low","Flagged by an agent as inconsistent","Review"]],
   rows:[]},

  {id:"security", group:"GOVERNANCE", title:"Security", icon:"lock", tint:"#8fa6ff",
   blurb:"Sign-in, sessions, devices and the keys that reach the API.",
   tags:["SSO on","2FA enforced","1 API key"], badge:"1 advisory", badgeKind:"warn",
   footer:"1 security recommendation open", action:"Review",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Single sign-on","Google Workspace", true],["Two-factor authentication","enforced", true],
     ["Login policies","30-day session"],["Active sessions","9"],["Approved devices","11"],
     ["IP restrictions","off", false],["Security alerts","on", true],["API keys","1 active"],
     ["Data retention rules","7 years"]]},
  {id:"audit", group:"GOVERNANCE", title:"Audit log", icon:"audit", tint:"#9d8cf5",
   blurb:"A locked history of who changed what. Searchable, exportable, never editable.",
   tags:["Append-only","7-year retention"],
   footer:"Nobody can edit or delete entries", action:"Export",
   listLabel:"WHAT IS RECORDED",
   rows:[["Permission changes","6 this month"],["Staff access","38"],["Data exports","4"],
     ["Integration changes","2"],["Agent actions","612"],["Deleted records","1"],["Admin changes","9"]]},
  {id:"datamgmt", group:"GOVERNANCE", title:"Data management", icon:"data", tint:"#5fe0a8",
   blurb:"Import, export, restore and, carefully, delete.",
   tags:["Backup 02:00","30-day restore"],
   footer:"Last backup completed 02:00 today", action:"Run backup",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Import data","CSV, Excel, Sage export"],["Export data","full or per module"],["Backup status","healthy · 02:00 daily"],
     ["Restore previous versions","30 days available"],["Merge records","6 candidates"],
     ["Data retention","7 years"],["Delete company data","requires two admins"]]},

  {id:"brand", group:"EXPERIENCE", title:"Branding", icon:"brand", tint:"var(--accent)",
   blurb:"Logo, accent colour, templates and how agents appear.",
   tags:["Pasture green","2 templates"],
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Company logo","tarpey-mark.svg"],["Pulse accent colour","#315B43"],
     ["Email templates","3"],["Document templates","2"],["Agent appearance","12 faces · 8 colours"],
     ["Farmer-facing portal branding","off", false]]},
  {id:"appearance", group:"EXPERIENCE", title:"Appearance & themes", icon:"brand", tint:"#6ad0f0",
   blurb:"Pick a light or dark theme for how Pulse looks to you.",
   tags:["13 themes","9 dark","4 light"],
   listLabel:"THEMES", rows:[]}
];

/* How each Settings row is changed, keyed by the row's label in ADMIN_CARDS.
   A list = pick one from a menu (include the row's current value). "text" = type it in.
   A row with no entry here is shown as a fact and can't be edited. Re-skin with the rows. */
const ADMIN_CHOICES = {
  "Set approval limits": ["€100 threshold", "€250 threshold", "€500 threshold", "€1,000 threshold"],
  "Company details": "text",
  "Working hours": "text",
  "Holidays": ["Irish public holidays", "UK bank holidays", "No holidays set"],
  "Default currency and timezone": ["EUR · Europe/Dublin", "GBP · Europe/London", "USD · America/New_York"],
  "Set spending and usage limits": ["€10/month cap", "€20/month cap", "€40/month cap", "No cap"],
  "Manage agent memory and retention": ["30 days", "90 days", "1 year", "Until deleted"],
  "Who can create workflows": ["Admins only", "Managers only", "Everyone"],
  "Failure handling": ["retry once, then notify", "retry twice, then notify", "notify at once"],
  "Usage limits": ["50 runs/day", "100 runs/day", "500 runs/day"],
  "Default notification settings": ["inbox only", "inbox and email", "inbox and text"],
  "Escalation rules": ["after 1 hour unread", "after 4 hours unread", "after 1 day unread", "never"],
  "Quiet hours": ["18:00 to 08:00", "19:00 to 07:00", "22:00 to 06:00", "off"],
  "Daily and weekly summaries": ["07:00 daily", "08:00 daily", "Mondays 08:00", "off"],
  "Login policies": ["8-hour session", "7-day session", "30-day session", "90-day session"],
  "Data retention rules": ["1 year", "3 years", "7 years", "10 years"],
  "Data retention": ["1 year", "3 years", "7 years", "10 years"],
  "Export data": ["full or per module", "full only", "admins only"],
  "Pulse accent colour": "text"
};

const ADMIN_GROUPS = [
  ["ORGANISATION", "repeat(3,1fr)"],
  ["CONTROL", "repeat(3,1fr)"],
  ["SYSTEMS", "repeat(3,1fr)"],
  ["GOVERNANCE", "repeat(3,1fr)"],
  ["EXPERIENCE", "repeat(3,1fr)"]
];

/* ---- activity feeds ---- */
/* Sources. Every external system here is simulated in the demo. Aliases cover the names other seeds use. */
const SRC_TINT = {AgFood:"#5fe0a8", "DAFM / AgFood":"#5fe0a8", Pulse:"var(--accent)", Sage:"#6ad0f0", "Sage Accounting":"#6ad0f0",
  Stripe:"#8fa6ff", Drive:"#f0c04b", "Google Drive":"#f0c04b", Excel:"#7fd8a4", Phone:"#f0994b", "Office telephone":"#f0994b",
  ROS:"#c8b4f0", "Revenue ROS":"#c8b4f0", Agent:"var(--accent)"};
const SRC_ABBR = {AgFood:"AF", "DAFM / AgFood":"AF", Pulse:"PL", Sage:"SG", "Sage Accounting":"SG",
  Stripe:"ST", Drive:"GD", "Google Drive":"GD", Excel:"XL", Phone:"PH", "Office telephone":"PH",
  ROS:"RO", "Revenue ROS":"RO", Agent:"AI"};

const DATA_EVENTS = [
  ["New client enquiry logged","Ger Moloney from Feakle asked about TAMS for a sheep handling unit.","Áine Coen","Ger Moloney","Phone","completed"],
  ["Invoice status imported","SI-10431 for Michael Donohue read from Sage, sample data.","Sage import","Kilcolgan Farm","Sage","completed"],
  ["Payment matched","A Stripe payment matched to SI-10409 for Patrick Burke, sample data.","Stripe import","Connemara Farm","Stripe","completed"],
  ["Drawing filed","Hession elevations rev B from Quinn Drafting saved to the farmer's Drive folder.","Ciarán Hynes","Tubber Road Farm","Drive","completed"],
  ["Mileage sheet imported","14 rows from Mileage November.xlsx. Three are waiting on approval.","Excel import","Gort office","Excel","completed"],
  ["Scheme status imported","AgFood status for two BISS applications read in, sample data.","AgFood import","Roundstone Hill","AgFood","completed"],
  ["Email received","Siobhán McInerney asked about adding two rented parcels for 2027.","s.mcinerney@example.ie","Crusheen Dairy","Pulse","completed"],
  ["Call logged","Gerard Keane wants his fertiliser and slurry records checked before an inspection.","Áine Coen","Quin Abbey Farm","Phone","completed"],
  ["Bank statements uploaded","Murphy 2026 statements added to the farm accounts job.","Ciarán Hynes","Ballinderreen Dairy","Drive","completed"]
];

const PEOPLE_EVENTS = [
  ["David approved a mileage claim","€40 for Orla's Crusheen farm walk.","David Tarpey","Crusheen Dairy","Pulse","completed"],
  ["Áine assigned a request","Paddy Kelly's planning query to Ciarán, callback today at 15:00.","Áine Coen","Kilchreest Farm","Pulse","completed"],
  ["Eoin recorded a lodgement","Colm King's BISS application, with the AgFood acknowledgement attached.","Eoin Kilkelly","Ballyconneely Farm","Pulse","completed"],
  ["Ciarán updated a job","Hession planning pack moved on after drawings rev B came back.","Ciarán Hynes","Tubber Road Farm","Pulse","completed"],
  ["Bríd logged a collection call","Paddy Kelly will pay SI-10418 when the planning decision comes.","Bríd Moran","Kilchreest Farm","Pulse","completed"],
  ["Bríd resolved a request","Kathleen Murphy's 2025 accounts summary sent for her bank.","Bríd Moran","Ballinderreen Dairy","Pulse","completed"],
  ["Review requested","Paddy Kelly's BISS application is ready for David's review.","Ciarán Hynes","Kilchreest Farm","Pulse","awaiting"],
  ["Expense waiting","€38.50 of A1 drawing prints for the Hession planning pack.","Ciarán Hynes","Tubber Road Farm","Pulse","awaiting"]
];

const AI_EVENTS = [
  ["Deadline Guardian swept every open job","Two deadlines inside a fortnight have documents missing.","Deadline Guardian","2 farms","Agent","working"],
  ["Client Desk Assistant structured a call","Gerard Keane's call became a request with a callback for tomorrow.","Client Desk Assistant","Quin Abbey Farm","Phone","working"],
  ["Practice Analyst costed a job","Patrick Burke's ACRES plan: €150 contribution, a 25% margin.","Practice Analyst","Connemara Farm","Agent","working"],
  ["Billing Assistant found work to bill","10 completed ACRES jobs ready, €5,080 net.","Billing Assistant","ACRES 2026","Agent","working"],
  ["Agent paused for review","Follow-up drafts for three debtors wait for Bríd before anything is sent.","Billing Assistant","3 farms","Agent","awaiting"],
  ["Helios answered a question","Who has room this week: Ciarán has, Orla is near full.","Helios","Advisors","Agent","working"],
  ["Callback flagged","Tom Joyce's callback passed its time. Ciarán is free this afternoon.","Client Desk Assistant","Castletaylor Farm","Agent","completed"],
  ["Briefing Agent posted the morning brief","Four things need David. The rest is moving.","Briefing Agent","David Tarpey","Agent","completed"]
];

const STREAM_DEFS = [
  {id:"data", title:"New data", sub:"Information entering Pulse", pool:DATA_EVENTS, every:3200,
   tint:"#6ad0f0", icon:"M4.5 7.5c0-1.7 3.4-3 7.5-3s7.5 1.3 7.5 3-3.4 3-7.5 3-7.5-1.3-7.5-3Z M4.5 7.5v9c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-9 M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"},
  {id:"people", title:"Staff activity", sub:"Decisions people made", pool:PEOPLE_EVENTS, every:6400,
   tint:"#f0c04b", icon:"M12 12.5a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2Z M5 20.2c.9-3.1 3.6-4.9 7-4.9s6.1 1.8 7 4.9"},
  {id:"ai", title:"AI activity", sub:"Agents at work", pool:AI_EVENTS, every:4600,
   tint:"var(--accent)", icon:"M2 12h4l2.5-6 3.5 12 3-8 2 2h5"}
];

/* The side rail. Order is locked (PulseLogic puts it back): Home, Briefing, then the Dashboards
   group (Overview, one dashboard per ASPECT_DEFS area, then any added with Add dashboard), then
   the Workspace group (Agents, Approvals, Records, Work, Activity). Re-skin the labels, icons and
   the two group titles here. Records and Work nest their own tabs from REC_SECTIONS and WORK_SECTIONS. */
const NAV = [
  {label:"Home", icon:"helios", page:"Home"},
  {label:"Briefing", icon:"brief", page:"Brief"},
  {section:"Dashboards"},
  {label:"Overview", icon:"navDash", page:"Dashboard"},
  {section:"Workspace"},
  {label:"Agents", icon:"navAgents", page:"Agents"},
  {label:"Approvals", icon:"approvals", page:"Approvals"},
  {label:"Records", icon:"navRecords", page:"Records"},
  {label:"Work", icon:"navWork", page:"Work"},
  {label:"Activity", icon:"pulseLine", page:"Activity", live:true}
];

/* The signed-in owner: the rail card and the top bar read this. While they are
   Away, delegate takes their approvals. */
const OWNER = {name:"David Tarpey", initials:"DT", role:"Principal", org:"David Tarpey Agricultural Advisory", delegate:"Áine Coen"};

/* The top-bar island and its Today card.
   needs: what only the owner can do, most important first. key = an ITEMS key, so acting
   here clears the inbox item (and the Approvals entry when approval is set). subject names
   the record in short, for the line that confirms what was done.
   raised = minutes ago. due = {in: minutes from now} or {day: days from today, at: "HH:MM"};
   with no deadline give stat instead, the one number that matters.
   act: done = handled with that label, ask = a question for Helios, open = a page.
   busy shows while a done action runs. critical items still reach the owner in Focus or Away.
   updates: for your information. They never badge the island.
   arrival: one live update the island shows once, delay seconds after the app opens. */
/* `by` on a need is the AGENT_DEFS id of the agent that raised it: its face shows on the item.
   The four keys map to real records in src/logic/agri (bridge.ts): keep them and their order. */
const NOTIFY = {
  needs: [
    {key:"deadline", by:"guardian", subject:"O'Connell TAMS", title:"Mary O'Connell's TAMS application: a supplier quote is missing",
     meta:"Quote 1 is on file. The second comparable quote is not, and Orla is on visits this week.",
     tone:"warn", critical:true, raised:150, due:{day:4, at:"17:00"}, dueLabel:"Tranche closes",
     act:{label:"Chase Mary", done:"Chase logged", busy:"Logging a chase for Áine to ring Mary"}, open:{page:"Jobs", label:"Open in Jobs & Schemes"}},
    {key:"callback", by:"desk", subject:"Tom Joyce callback", title:"Tom Joyce's callback is overdue",
     meta:"Assigned to Orla, who is on farm visits until Thursday. Ciarán is free this afternoon.",
     tone:"warn", raised:960, stat:{n:"1 day", u:"late"},
     act:{label:"Give it to Ciarán", done:"Reassigned to Ciarán", busy:"Moving the callback to Ciarán for 17:00"}, open:{page:"ClientDesk", label:"Open Client Desk"}},
    {key:"expense", by:"analyst", subject:"Eoin's mileage", title:"Approve Eoin's mileage claim",
     meta:"€186 for 372 km, Connemara visits",
     tone:"accent", raised:240, stat:{n:"€186", u:"mileage"},
     act:{label:"Approve", done:"Approved"}, open:{page:"TimeVisits", label:"Open Time & Visits"}},
    {key:"batch", by:"billing", subject:"ACRES billing batch", title:"10 ACRES jobs ready to bill",
     meta:"Completed and reviewed. Drafts go to Bríd to check before anything reaches Sage.",
     tone:"accent", raised:180, stat:{n:"€5,080", u:"net"},
     act:{label:"Prepare batch", done:"Batch prepared"}, open:{page:"Billing", label:"Open Billing"}}
  ],
  updates: [
    {id:"u-mention", who:"Ciarán Hynes", person:"ciaran", text:"mentioned you on the Hession shed drawings, rev B", ago:52,
     open:{page:"Jobs"}},
    {id:"u-helios", who:"Helios", text:"noticed Orla's week is close to full while Ciarán has room", ago:124,
     ask:"Who has capacity this week?"},
    {id:"u-brief", who:"Briefing Agent", text:"posted your morning brief. Four things need you.", at:"07:00",
     open:{page:"Brief"}}
  ],
  arrival: {id:"u-orla", who:"Orla Mannion", person:"orla", text:"Finished the Crusheen farm walk. Notes are on Siobhán McInerney's record.",
    delay:40, open:{page:"Records", extra:{recSection:"farmers"}}}
};

/* Top-bar presence: who is working today. who = a CAL_PEOPLE key (calendarData.js),
   seen = minutes since they were last active in Pulse, where = where they are today.
   Each person's next commitment comes from the calendar seed. */
const TEAM_TODAY = [
  {who:"aine", role:"Office manager", where:"Gort office", seen:4},
  {who:"ciaran", role:"Senior agricultural advisor", where:"Gort office", seen:12},
  {who:"orla", role:"Agricultural advisor", where:"On farm visits, Kinvara and Ennis", seen:48},
  {who:"eoin", role:"Agricultural advisor", where:"Connemara", seen:120},
  {who:"brid", role:"Finance administrator", where:"Gort office", seen:20}
];

/* Real places for the maps, as [lat, lng]. Re-skin per client.
   places: where each location sits (the names in LOCATIONS and the Operations legend).
   sites: this week's farm visits per area, [name, lat, lng, onWay]; onWay = an advisor is heading there now.
   Farms and coordinates come from src/logic/agri/seed.ts. */
const GEO = {
  places: {
    "Gort office": [53.0661, -8.8197],
    "Loughrea": [53.1967, -8.5673],
    "Kinvara": [53.1393, -8.9373],
    "Ennis": [52.8436, -8.9864],
    "Clifden": [53.4889, -10.0194]
  },
  sites: {
    "Gort office": [
      ["Hession, Tubber", 53.0167, -8.8869],
      ["O'Connell, Kilmore", 53.1571, -8.8031, true],
      ["Greally, Labane", 53.1478, -8.8356]
    ],
    "Loughrea": [
      ["Kelly, Kilchreest", 53.1599, -8.6359, true],
      ["Dolan, Kiltullagh", 53.2802, -8.6503],
      ["Ward, Bullaun", 53.2499, -8.5304]
    ],
    "Kinvara": [
      ["Flaherty, Doorus", 53.1702, -9.0103]
    ],
    "Ennis": [
      ["McInerney, Crusheen", 52.9389, -8.8956, true],
      ["Keane, Quin", 52.8203, -8.8639]
    ],
    "Clifden": [
      ["Ó Conghaile, Roundstone", 53.3961, -9.9188],
      ["King, Ballyconneely", 53.4317, -10.0697, true],
      ["Walsh, Moyard", 53.5375, -9.9989]
    ]
  }
};

/* Inbox items follow the real InboxItem shape: what happened, why it matters, what I can do.
   Keys match NOTIFY.needs and the agricultural records in src/logic/agri/bridge.ts. */
const ITEMS = {
  deadline:{kind:"Alert", importance:"high", icon:ICONS.jobs, age:"2h",
    title:"Mary O'Connell's TAMS application: supplier quote 2 missing",
    why:"The tranche closes in 4 days. Deadline Guardian found the checklist one quote short.",
    detail:"Quote 1 from the dealer in Gort is in her Drive folder. Orla is on visits this week, so a chase from the office keeps it moving. Chasing logs a request for Áine to ring Mary today. Nothing is lodged with the Department until you have reviewed the application.",
    actionLabel:"Chase Mary", secondaryLabel:"Open the job", group:"Alerts",
    fields:[{k:"Job",v:"J-1962"},{k:"Scheme",v:"TAMS"},{k:"Advisor",v:"Orla Mannion"},{k:"Missing",v:"Supplier quotation 2"}],
    history:[{when:"6 days ago",text:"Quote 1 received from the dealer in Gort"},{when:"Today 07:00",text:"Deadline Guardian flagged the missing quote"}]},
  callback:{kind:"Task", importance:"high", icon:ICONS.desk, age:"1d",
    title:"Tom Joyce's callback is overdue",
    why:"It was due yesterday at 16:00. Orla is on farm visits until Thursday.",
    detail:"Tom is selling 12 ha to a neighbour and wants to know what happens to his entitlements and ACRES before he signs. Ciarán is free this afternoon. Reassigning gives Ciarán the callback for 17:00 today.",
    actionLabel:"Give it to Ciarán", secondaryLabel:"Leave with Orla", group:"Work",
    fields:[{k:"Request",v:"CD-3109"},{k:"Farmer",v:"Tom Joyce, Castletaylor"},{k:"Assigned to",v:"Orla Mannion"},{k:"Callback due",v:"Yesterday 16:00"}],
    history:[{when:"3 days ago",text:"Áine logged the call and assigned it to Orla"},{when:"2 days ago",text:"Orla: on farm visits all week, will try him Thursday"},{when:"Yesterday 16:05",text:"Client Desk Assistant flagged it overdue"}]},
  expense:{kind:"Approval", importance:"normal", icon:ICONS.time, age:"4d",
    title:"Eoin's mileage claim: €186",
    why:"372 km at €0.50 for the Roundstone and Ballyconneely visits, imported from the mileage sheet.",
    detail:"The trips match the visits on the calendar and Máirtín Ó Conghaile's BISS job. Approving records your decision; Bríd pays it with the usual expenses run.",
    actionLabel:"Approve", secondaryLabel:"Query it", group:"Approvals",
    fields:[{k:"Claimant",v:"Eoin Kilkelly"},{k:"Distance",v:"372 km"},{k:"Rate",v:"€0.50 per km"},{k:"Source",v:"Excel mileage sheet"}],
    history:[{when:"4 days ago",text:"Imported from the November mileage sheet"},{when:"Today 07:00",text:"Practice Analyst matched it to the calendar visits"}]},
  batch:{kind:"Task", importance:"normal", icon:ICONS.billing, age:"3h",
    title:"10 ACRES jobs ready to bill",
    why:"Annual ACRES advisory is lodged and reviewed on ten farms: €5,080 net, before VAT.",
    detail:"Bernie Hehir's job is held back because its review was never signed, and Michael Donohue's is already invoiced. Preparing the batch drafts the invoices for Bríd to check before they go to Sage. Nothing is sent to farmers.",
    actionLabel:"Prepare batch", secondaryLabel:"See the ten", group:"Work",
    fields:[{k:"Campaign",v:"ACRES 2026"},{k:"Jobs",v:"10 of 12"},{k:"Value",v:"€5,080 net"},{k:"Held back",v:"2"}],
    history:[{when:"Today 07:00",text:"Billing Assistant found 10 completed jobs"},{when:"Last month",text:"Michael Donohue's fee invoiced as SI-10431"}]}
};
const ORDER = ["deadline","callback","expense","batch"];

/* Helios's answers. Figures match the agricultural seed (src/logic/agri/seed.ts). Anything that
   writes or contacts a farmer is a proposal that waits for a person here to confirm it. */
const ANSWERS = {
  deadlines:{tool:"jobs_deadlines_find", effect:"read",
    text:"Two jobs have a deadline inside the next fortnight with something still missing. Mary O'Connell's TAMS application is the tight one: the tranche closes in 4 days and the second supplier quote is not in. Declan Hession's planning pack is 12 days out and needs the site notice photo and the newspaper notice. Just outside the fortnight, five BISS applications due in 21 days still have documents to collect.",
    cols:["Job","Farmer","Closes","Missing"],
    rows:[["TAMS spreader","Mary O'Connell","4 days","Quote 2"],["Shed planning","Declan Hession","12 days","Site notice, newspaper"],["BISS 2027 (demo)","5 farmers","21 days","Parcels, leases"]],
    actions:[["Log a chase for Mary",1],["Open Jobs & Schemes",0]]},
  callbacks:{tool:"desk_requests_find", effect:"read",
    text:"One callback is overdue and three more are due today. Tom Joyce's was due yesterday at 16:00 and sits with Orla, who is on farm visits until Thursday. Ciarán is free this afternoon, so he is the obvious one to take it.",
    cols:["Farmer","About","When","With"],
    rows:[["Tom Joyce","Entitlements on a land sale","1 day late","Orla"],["Bernie Hehir","Inspection letter","Today 14:00","Unassigned"],["Paddy Kelly","Planning update","Today 15:00","Ciarán"],["Ger Moloney","TAMS, new caller","Today 16:00","Unassigned"]],
    actions:[["Give Tom Joyce to Ciarán",1],["Open Client Desk",0]]},
  cost:{tool:"practice_cost_to_serve", effect:"read",
    text:"Patrick Burke cost the most to serve for what he paid. His ACRES plan was a €600 one-off fee. It took 4 hours of Eoin's time at €50 an hour and €250 of mileage over two trips to Ballinaboy, so it contributed €150, a 25% margin. Connemara work runs thinner across the board because of the travel. These are illustrative figures from the demo records.",
    cols:["Patrick Burke, ACRES plan","Amount"],
    rows:[["Fee","€600"],["Labour, 4 h at €50","€200"],["Mileage, 500 km","€250"],["Contribution","€150, 25%"]],
    actions:[["Compare Connemara clients",1],["Open Patrick Burke",0]]},
  ready:{tool:"billing_ready_find", effect:"read",
    text:"€7,300 net of completed work is ready to invoice. Most of it is the ACRES batch: ten jobs, €5,080. Paddy Kelly's planning milestone is also ready, but he already owes €799.50 on SI-10418, so you may want to hold it until that is paid. Drafts go to Bríd to check before anything reaches Sage.",
    cols:["Work","Farmer","Net","Type"],
    rows:[["ACRES 2026","10 farmers","€5,080","Batch"],["Planning lodged","Paddy Kelly","€850","Milestone"],["Survey and drawings","Declan Hession","€650","Milestone"],["Farm accounts","Gerard Keane","€480","Milestone"],["Succession advice","Anne Ward","€240","Milestone"]],
    actions:[["Prepare the ACRES batch",1],["Open Billing",0]]},
  capacity:{tool:"advisors_capacity", effect:"read",
    text:"Ciarán has room this week and Orla is close to full. Orla has five farm visits across Kinvara and Ennis on top of her callbacks, which is why Tom Joyce's slipped. Eoin's week is mostly travel in Connemara. Capacity here means booked work against each advisor's productive hours, not time at a desk.",
    cols:["Advisor","Visits this week","Capacity used","Area"],
    rows:[["Ciarán Hynes","3","74%","Gort and Loughrea"],["Orla Mannion","5","96%","Kinvara and Ennis"],["Eoin Kilkelly","4","83%","Connemara"]],
    actions:[["Move Tom Joyce's callback to Ciarán",1],["Open Time & Visits",0]]},
  debt:{tool:"sage_debtors_read", effect:"read",
    text:"Three invoices are past 30 days, €1,685.10 in all. Eileen Walsh's SI-10411 is the oldest at 95 days; she promised to pay after her ACRES payment and that date has passed. Paddy Kelly's SI-10418 for €799.50 is at 74 days and he says he will pay when the planning decision comes. Liam Dolan's SI-10422 is at 41 days with one reminder sent. Debtor status is simulated from Sage in this demo.",
    cols:["Farmer","Invoice","Balance","Age"],
    rows:[["Eileen Walsh","SI-10411","€295.20","95 days"],["Paddy Kelly","SI-10418","€799.50","74 days"],["Liam Dolan","SI-10422","€590.40","41 days"]],
    actions:[["Draft follow-ups for Bríd",1],["Open Billing",0]]},
  chase:{tool:"desk_followup_draft", effect:"write", confirm:true,
    confirmSummary:"Draft a reminder email to Eileen Walsh for SI-10411 (€295.20, 95 days) with the payment link, and log a follow-up for Bríd. Nothing is sent until Bríd reviews it.",
    text:"Drafted and parked for Bríd. This is a write action, so nothing goes to Eileen until someone here confirms it, and confirming replays these exact details rather than anything new.",
    actions:[["Confirm the draft",1],["Edit draft",0]]},
  sync:{tool:"core_operations_health", effect:"read",
    text:"Every connection in this demo runs on sample data. AgFood status, Sage invoices and debtors, and Stripe payments are simulated, so nothing here reaches a live account. Drive holds sample farmer folders, the mileage sheet is a sample import, and the office phone link has not been checked against the real system yet.",
    actions:[["Open Integrations",1],["Show the import log",0]]},
  fallback:{tool:"core_search", effect:"read",
    text:"I can answer that from the records you have access to. Everything I read goes through a registered tool with a declared permission, and anything that writes, bills or contacts a farmer waits for a person here to confirm it.",
    actions:[["Show me what you can do",0]]}
};

// Turns a plain-English filter name into a full dashboard area: the "primitive
// vibe-coding" bit. No real backend, just a seeded generator so the same phrase
// always produces the same numbers, with direction and vocabulary nudged by
// keywords in the text (growth trends up, risk trends down, an area, cost,
// advisor, scheme or client word picks which metrics show). Figures are illustrative.
function synthesizeCustomArea(name){
  const trimmed = (name || "").trim();
  if (!trimmed) return null;
  let seed = 0;
  for (let i = 0; i < trimmed.length; i++) seed = (seed * 31 + trimmed.charCodeAt(i)) >>> 0;
  const rnd = (n) => (((seed >>> (n % 24)) ^ (seed << ((n * 7) % 13))) >>> 0) % 997 / 997;
  const low = trimmed.toLowerCase();
  const has = (...words) => words.some(w => low.indexOf(w) > -1);
  const growth = has("growth","new client","grow","renewal","more","season");
  const risk = has("risk","issue","delay","late","overdue","missing","lapsed","debt","decline","inspection");
  const dir = risk ? -1 : (growth ? 1 : (rnd(2) > 0.45 ? 1 : -1));

  let vocab = "generic";
  if (has("galway","clare","connemara","gort","loughrea","kinvara","ennis","clifden","region","area","county"))
    vocab = "region";
  else if (has("cost","mileage","spend","margin","profit","expense")) vocab = "cost";
  else if (has("advisor","staff","capacity","hours","visit","team")) vocab = "people";
  else if (has("scheme","tams","acres","biss","eco","planning","application","deadline","accounts")) vocab = "ops";
  else if (has("client","farmer","contract","renewal","callback","desk")) vocab = "customer";

  const V = {
    region:   {labels:["Clients served","Jobs completed","Fees billed","Farm visits"], unit:"JOBS, 30 DAYS"},
    cost:     {labels:["Cost to serve","Contribution margin","Mileage","Hours logged"], unit:"EUR, 30 DAYS"},
    people:   {labels:["Advisor hours","Capacity used","Farm visits","Jobs per advisor"], unit:"HOURS"},
    ops:      {labels:["Applications open","Lodged on time","Missing documents","Awaiting review"], unit:"APPLICATIONS"},
    customer: {labels:["Active clients","Callbacks on time","Requests logged","Contract renewals"], unit:"CLIENTS"},
    generic:  {labels:["Volume","Rate","Cost","Coverage"], unit:"ACTIVITY, 30 DAYS"}
  }[vocab];

  const months = ["Dec","Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov"];
  let v0 = 40 + Math.floor(rnd(1) * 220);
  const chart = months.map((m, i) => {
    v0 = Math.max(8, Math.round(v0 * (1 + dir * (0.03 + rnd(i + 3) * 0.07))));
    return [m, v0, String(v0)];
  });
  const metrics = V.labels.map((label, i) => {
    const val = 20 + Math.floor(rnd(i + 5) * 400);
    const pct = 2 + Math.round(rnd(i + 9) * 18);
    const up = dir > 0 ? rnd(i + 12) > 0.25 : rnd(i + 12) > 0.7;
    const bars = [0,1,2,3,4,5,6,7,8].map(k => 0.3 + rnd(i * 3 + k) * 0.7);
    return [label, i === 1 ? pct + "%" : String(val), (up ? "+" : "−") + pct + (i === 1 ? "pt" : "%"), up ? "up" : "down", "vs last month", bars];
  });
  const capName = trimmed.replace(/\b\w/g, c => c.toUpperCase());
  const split = [
    [capName + ", direct", String(Math.round(v0 * 0.5)), "48%", 1],
    ["Existing work", String(Math.round(v0 * 0.3)), "31%", 0],
    ["Everything else", String(Math.round(v0 * 0.2)), "21%", 0]
  ];
  const table = [1,2,3].map(w => [capName + ", week " + w, String(20 + Math.floor(rnd(20 + w) * 200)),
    (dir > 0 ? "+" : "−") + (3 + Math.floor(rnd(23 + w) * 14)) + "%", "Tagged from records mentioning “" + low + "”"]);
  table.push(["Everything else", String(20 + Math.floor(rnd(30) * 200)), "0%", "Baseline"]);
  return {
    id: trimmed, label: capName, color: "var(--accent)", owner: "CUSTOM DASHBOARD",
    description: "Built from “" + trimmed + "” in plain words, out of the records Pulse already reads. Illustrative figures. Rename it to tighten it up.",
    kind: "columns", chartTitle: capName + " over time", chartUnit: V.unit,
    chart, splitTitle: "Where “" + low + "” shows up", split,
    tableCols: ["Item","Value","Change","Note"], table,
    metrics, legend: [capName, "Existing work", "Other"]
  };
}

function pickAnswer(q){
  const s = q.toLowerCase();
  if (/draft|chase|remind|follow.?up|send|email/.test(s)) return ANSWERS.chase;
  if (/callback|call back|ring back|phone|client desk/.test(s)) return ANSWERS.callbacks;
  if (/ready to (bill|invoice)|to invoice|to bill|unbilled|billing batch|batch|what can we bill/.test(s)) return ANSWERS.ready;
  if (/debt|debtor|owe|owing|unpaid|aged|outstanding|paddy|eileen|dolan|si-10/.test(s)) return ANSWERS.debt;
  if (/cost|profit|margin|servic|contribution|burke|expensive|mileage/.test(s)) return ANSWERS.cost;
  if (/capacity|room|free|busy|workload|who has|available|full/.test(s)) return ANSWERS.capacity;
  if (/deadline|risk|tranche|tams|acres|biss|eco|scheme|fortnight|due|missing|lodg|submission/.test(s)) return ANSWERS.deadlines;
  if (/invoice|bill/.test(s)) return ANSWERS.ready;
  if (/sync|integration|sage|stripe|agfood|dafm|drive|ros|connect|health/.test(s)) return ANSWERS.sync;
  return ANSWERS.fallback;
}

/* [farm, type, balance, oldest, status]. Balances are simulated from Sage. */
const ORGS = [
  ["Kilchreest Farm","Client","€799.50","74 days","watch"],
  ["Moyard Farm","Client","€295.20","95 days","watch"],
  ["Kiltullagh Tillage","Client","€590.40","41 days","watch"],
  ["Kilmore Farm","Client","€0.00","None due","active"],
  ["Tubber Road Farm","Client","€0.00","None due","active"],
  ["Quinn Drafting","Supplier","€0.00","None due","active"]
];
const TEAMS = [
  ["Advisors","3 members","Ciarán Hynes","core:job:update"],
  ["Office","1 member","Áine Coen","core:request:assign"],
  ["Finance","1 member","Bríd Moran","core:invoice:view"],
  ["Management","1 member","David Tarpey","all core permissions"]
];
const LOCATIONS = [
  ["Gort office","Gort, Co. Galway","Office, finance and David","main office"],
  ["Loughrea","East Galway","Ciarán Hynes","advisor area"],
  ["Kinvara","South Galway coast","Orla Mannion","advisor area"],
  ["Ennis","North Clare","Orla Mannion","advisor area"],
  ["Clifden","Connemara","Eoin Kilkelly","advisor area"]
];

/* Helios is the orchestrator (orgData.js). These are the agents under it. Ids are used by
   NOTIFY.needs `by`, briefData.js and orgData.js: desk, guardian, analyst, billing, briefing.
   Every agent proposes; a person lodges, approves, bills and contacts farmers. */
const AGENT_DEFS = [
  {id:"round", name:"Weekly office round", shape:"rim-capsule", tint:"#1b2430", state:"working", group:true,
   members:["guardian","desk","billing"], role:"Deadline Guardian, Client Desk Assistant and Billing Assistant on the same Monday list",
   when:"09:10", preview:"billing assistant: the ACRES batch is ready when you are.",
   thread:[
     {kind:"stamp", text:"Today 09:02"},
     {kind:"routine", text:"Ran routine", routine:"Weekly office round"},
     {kind:"agent", from:"guardian", text:"one deadline inside a week: Mary O'Connell's TAMS, 4 days out, supplier quote 2 missing."},
     {kind:"agent", from:"desk", text:"one callback is late, Tom Joyce's. Orla is out on visits; Ciarán has room this afternoon."},
     {kind:"agent", from:"billing", text:"ten ACRES jobs are complete and reviewed. €5,080 net is ready to bill."},
     {kind:"user", text:"do the callback first"},
     {kind:"agent", from:"desk", text:"it's ready to move to Ciarán with a callback for 17:00. say yes in the island and it's his. i won't ring Tom myself."},
     {kind:"agent", from:"billing", text:"the ACRES batch is ready when you are. Bríd checks every draft before it goes near Sage."}
   ]},
  {id:"briefing", name:"Briefing Agent", shape:"crown-pebble", tint:"#191c1f", state:"complete", role:"Reads the whole practice every morning and tells David what needs him",
   when:"07:02", preview:"four things need you today. the rest is moving.",
   thread:[
     {kind:"stamp", text:"Today 07:00"},
     {kind:"routine", text:"Ran routine", routine:"Morning brief"},
     {kind:"agent", text:"morning brief:", lines:[
       {k:"Deadlines", v:"Mary O'Connell's TAMS closes in 4 days, quote 2 missing"},
       {k:"Client desk", v:"Tom Joyce's callback is a day late"},
       {k:"Billing", v:"10 ACRES jobs ready, €5,080 net"}]},
     {kind:"agent", text:"four things need you today: the TAMS quote, Tom Joyce's callback, Eoin's mileage claim and the ACRES batch. everything else is moving."},
     {kind:"user", text:"what's the TAMS one"},
     {kind:"agent", text:"Mary has one dealer quote in. the second is with another dealer and the tranche closes in 4 days. Deadline Guardian has it, and a chase from the office is the quickest fix."}
   ]},
  {id:"desk", name:"Client Desk Assistant", shape:"offset-pebble", tint:"#10282a", state:"waiting", role:"Turns call notes into structured requests and keeps every callback on time",
   when:"08:47", preview:"tom joyce's callback is a day late. ciarán is free.",
   thread:[
     {kind:"stamp", text:"Yesterday 16:05"},
     {kind:"agent", text:"Tom Joyce's callback was due at 16:00 and Orla is on farm visits until Thursday. he's selling 12 ha and wants to know about his entitlements before he signs."},
     {kind:"user", text:"who's free"},
     {kind:"agent", text:"Ciarán has nothing booked this afternoon. i can move it to him with a callback at 17:00, but the call itself stays with a person."},
     {kind:"stamp", text:"Today 08:47"},
     {kind:"agent", text:"turned Gerard Keane's call about his nitrates records and Siobhán McInerney's email about rented parcels into requests. both are on the desk, waiting for an advisor."}
   ]},
  {id:"guardian", name:"Deadline Guardian", shape:"shield", tint:"#2a2118", state:"working", role:"Watches approaching deadlines, missing information and submissions not yet confirmed",
   when:"07:00", preview:"o'connell tams: 4 days, quote 2 missing.",
   thread:[
     {kind:"stamp", text:"Today 07:00"},
     {kind:"routine", text:"Ran routine", routine:"Deadline sweep"},
     {kind:"agent", text:"J-1962, Mary O'Connell's TAMS application: the tranche closes in 4 days and supplier quotation 2 is missing. Orla is out on visits this week."},
     {kind:"agent", text:"Declan Hession's planning pack is 12 days out and still needs the site notice photo and the newspaper notice."},
     {kind:"user", text:"chase mary"},
     {kind:"agent", text:"logged a chase on the client desk for Áine to ring her today. nothing is lodged with the Department until you've reviewed it, and a submission is only marked confirmed once the AgFood acknowledgement is attached."}
   ]},
  {id:"analyst", name:"Practice Analyst", shape:"control-cube", tint:"#241b2e", state:"thinking", role:"Works out what each client costs to serve, where the margin is and who has capacity",
   when:"Mon", preview:"burke's acres plan made 25%. orla is near full.",
   thread:[
     {kind:"stamp", text:"Monday 11:20"},
     {kind:"agent", text:"Patrick Burke's ACRES plan earned €600 and cost €450 to deliver: 4 hours of Eoin's time and €250 of mileage to Ballinaboy. that's a 25% margin, the lowest this year."},
     {kind:"user", text:"what about orla's week"},
     {kind:"agent", text:"Orla has 5 farm visits booked and is at about 96% of her productive hours. Ciarán is at 74%, so he's the one with room for new work."},
     {kind:"agent", text:"Eoin's mileage claim for €186 matches his Connemara visits on the calendar. it's waiting on your yes."}
   ]},
  {id:"billing", name:"Billing Assistant", shape:"executive-capsule", tint:"#16241f", state:"waiting", role:"Finds completed work that isn't billed, prepares invoice drafts and follows up debtors",
   when:"07:05", preview:"ten acres jobs ready. three follow-ups parked for bríd.",
   thread:[
     {kind:"stamp", text:"Today 07:05"},
     {kind:"routine", text:"Ran routine", routine:"Ready-to-bill check"},
     {kind:"agent", text:"10 completed ACRES jobs are ready for the annual batch, €5,080 net. Bernie Hehir's is held back because the review was never signed, and Michael Donohue's is already invoiced."},
     {kind:"agent", text:"preparing the batch drafts invoices for Bríd to check. nothing goes to Sage or to farmers until she does."},
     {kind:"user", text:"and the debtors"},
     {kind:"agent", text:"three past 30 days: Eileen Walsh at 95 days, Paddy Kelly at 74 days for €799.50, Liam Dolan at 41 days. i've drafted follow-ups and parked them for Bríd."}
   ]}
];

/* Dashboard figures are illustrative: they show the shape of the practice, not its books. */
const KPI_DEFS = {
  revenue:{label:"Fees billed", value:"€31,240", delta:"+3.8%", dir:"up", hint:"30 days, illustrative", hero:true},
  cash:{label:"Cash collected", value:"€27,860", delta:"+5.1%", dir:"up", hint:"30 days"},
  overdue:{label:"Aged debt", value:"€4,180", delta:"+€310", dir:"down", hint:"over 60 days"},
  margin:{label:"Contribution margin", value:"34%", delta:"+1pt", dir:"up", hint:"after labour and mileage"},
  jobs:{label:"Jobs completed", value:"86", delta:"+12", dir:"up", hint:"30 days"},
  nps:{label:"Callbacks on time", value:"81%", delta:"+4pt", dir:"up", hint:"of callbacks due"},
  pipeline:{label:"Ready to bill", value:"€7,300", delta:"+€5,080", dir:"up", hint:"completed, not invoiced"},
  utilisation:{label:"Advisor capacity", value:"84%", delta:"+5pt", dir:"down", hint:"of productive hours booked"}
};

const ASPECT_DEFS = [
  {id:"desk", label:"Client Desk", color:"var(--accent)", owner:"ÁINE COEN", description:"Calls, emails, texts and walk-ins, and whether callbacks happen when promised. Illustrative figures.",
   kind:"columns", chartTitle:"Requests logged by month", chartUnit:"REQUESTS",
   chart:[["Dec",118,"118"],["Jan",126,"126"],["Feb",149,"149"],["Mar",188,"188"],["Apr",214,"214"],["May",176,"176"],["Jun",131,"131"],["Jul",122,"122"],["Aug",109,"109"],["Sep",154,"154"],["Oct",171,"171"],["Nov",163,"163"]],
   splitTitle:"How requests came in",
   split:[["Phone","92","56%",1],["Email","38","23%",0],["Walk-in","17","11%",0],["Text","16","10%",0]],
   tableCols:["Advisor","Requests","Change","On time"],
   table:[["Orla Mannion","51","+14.2%","68%"],["Ciarán Hynes","48","+6.7%","92%"],["Office","35","+2.9%","97%"],["Eoin Kilkelly","29","−3.3%","86%"]],
   metrics:[["Requests logged","163","+9","up","30 days",[.5,.56,.6,.54,.62,.66,.7,.74,.78]],
     ["Callbacks on time","81%","+4pt","up","of callbacks due",[.6,.62,.6,.66,.68,.7,.72,.76,.8]],
     ["Time to first reply","3.2 h","−0.6 h","up","working hours",[.8,.76,.72,.7,.66,.62,.6,.56,.52]],
     ["Open requests","14","+3","down","not yet resolved",[.3,.34,.36,.4,.42,.46,.5,.56,.6]]]},
  {id:"schemes", label:"Schemes & deadlines", color:"#9fd6f0", owner:"DAVID TARPEY", description:"BISS, ACRES, Eco-Scheme, TAMS and planning: what is open, what is missing and what is lodged. Deadlines here are demo dates.",
   kind:"funnel", funnel:[["Jobs opened","142","Last 30 days",142],["Documents complete","118","83% of opened",118],["Reviewed","104","88% of complete",104],["Lodged and confirmed","97","93% of reviewed",97]],
   chartTitle:"Applications lodged by month", chartUnit:"APPLICATIONS",
   chart:[["Dec",31,"31"],["Jan",22,"22"],["Feb",38,"38"],["Mar",74,"74"],["Apr",121,"121"],["May",164,"164"],["Jun",48,"48"],["Jul",26,"26"],["Aug",19,"19"],["Sep",41,"41"],["Oct",63,"63"],["Nov",97,"97"]],
   splitTitle:"Lodged by scheme, last 30 days",
   split:[["BISS","41","42%",1],["ACRES","34","35%",0],["TAMS","12","12%",0],["Planning and other","10","11%",0]],
   tableCols:["Job","Farmer","Closes","Missing"],
   table:[["J-1962 TAMS","Mary O'Connell","In 4 days","Supplier quotation 2"],["J-1931 Planning","Declan Hession","In 12 days","Site notice photo, newspaper notice"],["J-1915 BISS","Brendan Cunningham","In 21 days","Parcel changes, leases"],["J-1969 TAMS","Tommy Greally","In 26 days","Both quotes, planning exemption"]],
   metrics:[["Lodged and confirmed","97","+12","up","30 days, with acknowledgement",[.4,.46,.5,.48,.56,.6,.66,.72,.8]],
     ["At risk this fortnight","2","+1","down","deadline close, documents missing",[.2,.2,.3,.3,.4,.4,.5,.6,.7]],
     ["Missing documents","13","+4","down","across open jobs",[.3,.36,.34,.42,.46,.5,.58,.64,.72]],
     ["Awaiting review","5","−1","up","before lodging",[.7,.66,.62,.6,.58,.54,.5,.48,.44]]]},
  {id:"advisors", label:"Advisors & capacity", color:"#e6c78a", owner:"DAVID TARPEY", description:"Hours, farm visits and how much of each advisor's productive time is already booked. About work delivered, not time at a desk.",
   kind:"stacked", legend:["Ciarán Hynes","Orla Mannion","Eoin Kilkelly"],
   stacked:[["Dec",[96,104,92]],["Jan",[108,112,101]],["Feb",[121,126,114]],["Mar",[132,138,124]],["Apr",[138,144,130]],["May",[134,141,128]],["Jun",[112,118,106]],["Jul",[98,104,96]],["Aug",[94,99,90]],["Sep",[116,122,111]],["Oct",[124,134,118]],["Nov",[128,141,120]]],
   chartTitle:"Advisor hours by month", chartUnit:"HOURS",
   chart:[["Dec",292,"292"],["Jan",321,"321"],["Feb",361,"361"],["Mar",394,"394"],["Apr",412,"412"],["May",403,"403"],["Jun",336,"336"],["Jul",298,"298"],["Aug",283,"283"],["Sep",349,"349"],["Oct",376,"376"],["Nov",389,"389"]],
   splitTitle:"Where the hours went",
   split:[["Office and applications","168","43%",1],["Farm visits","142","37%",0],["Phone and email","52","13%",0],["Review","27","7%",0]],
   tableCols:["Advisor","Hours","Capacity","Area"],
   table:[["Orla Mannion","141","96%","Kinvara and Ennis"],["Ciarán Hynes","128","74%","Gort and Loughrea"],["Eoin Kilkelly","120","83%","Connemara"]],
   metrics:[["Advisor hours","389","+3.5%","up","30 days",[.5,.54,.58,.56,.6,.64,.62,.68,.7]],
     ["Capacity used","84%","+5pt","down","of productive hours booked",[.6,.62,.64,.66,.7,.72,.76,.8,.84]],
     ["Farm visits","46","+7","up","30 days",[.4,.44,.5,.48,.56,.6,.64,.7,.76]],
     ["Billable share","71%","+2pt","up","of advisor hours",[.6,.62,.62,.64,.66,.66,.68,.7,.71]]]},
  {id:"billing", label:"Billing & debtors", color:"#7fd8a4", owner:"BRÍD MORAN", description:"Fees invoiced, cash collected and how old the debt is. Sage is the source of truth; its figures are simulated in this demo.",
   kind:"area", chartTitle:"Fees invoiced by month", chartUnit:"EUR",
   chart:[["Dec",18,"€18k"],["Jan",24,"€24k"],["Feb",41,"€41k"],["Mar",36,"€36k"],["Apr",29,"€29k"],["May",33,"€33k"],["Jun",22,"€22k"],["Jul",19,"€19k"],["Aug",21,"€21k"],["Sep",27,"€27k"],["Oct",30,"€30k"],["Nov",31,"€31k"]],
   splitTitle:"Debt by age",
   split:[["0 to 30 days","€8,420","56%",1],["31 to 60 days","€2,410","16%",0],["61 to 90 days","€2,980","20%",0],["Over 90 days","€1,200","8%",0]],
   tableCols:["Farmer","Balance","Invoice","Oldest"],
   table:[["Eileen Walsh","€295.20","SI-10411","95 days"],["Paddy Kelly","€799.50","SI-10418","74 days"],["Liam Dolan","€590.40","SI-10422","41 days"],["Brendan Cunningham","€393.60","SI-10427","18 days"],["Michael Donohue","€553.50","SI-10431","12 days"]],
   metrics:[["Fees invoiced","€31,240","+3.8%","up","30 days",[.5,.56,.5,.62,.58,.66,.64,.7,.74]],
     ["Cash collected","€27,860","+5.1%","up","30 days, Stripe and bank",[.5,.52,.56,.6,.58,.64,.68,.7,.76]],
     ["Aged debt over 60 days","€4,180","+€310","down","illustrative",[.3,.34,.36,.38,.4,.44,.46,.5,.54]],
     ["Ready to bill","€7,300","+€5,080","up","completed, not invoiced",[.2,.24,.3,.34,.4,.5,.6,.76,.9]]]},
  {id:"profit", label:"Client profitability", color:"#c8b4f0", owner:"DAVID TARPEY", description:"What each farmer and each area contributes after advisor time and mileage. Illustrative figures from the demo records.",
   kind:"rows", rows:[["Gort","€3.6k, 41% margin",36],["Loughrea","€2.4k, 36% margin",24],["Kinvara","€1.9k, 35% margin",19],["Ennis","€1.9k, 33% margin",19],["Clifden","€1.1k, 22% margin",11]],
   chartTitle:"Contribution by month", chartUnit:"EUR",
   chart:[["Dec",6,"€6k"],["Jan",8,"€8k"],["Feb",14,"€14k"],["Mar",12,"€12k"],["Apr",10,"€10k"],["May",11,"€11k"],["Jun",7,"€7k"],["Jul",6,"€6k"],["Aug",7,"€7k"],["Sep",9,"€9k"],["Oct",10,"€10k"],["Nov",11,"€11k"]],
   splitTitle:"Contribution by area",
   split:[["Gort","€3,600","33%",1],["Loughrea","€2,400","22%",0],["Kinvara","€1,900","17%",0],["Ennis","€1,900","17%",0],["Clifden","€1,100","10%",0]],
   tableCols:["Farmer","Fee","Contribution","Margin"],
   table:[["Kathleen Murphy","€680","€352","52%"],["Colm King","€420","€118","28%"],["Tom Joyce","€450","€120","27%"],["Patrick Burke","€600","€150","25%"],["Eileen Walsh","€420","€96","23%"]],
   metrics:[["Contribution","€10,900","+2.4%","up","30 days, after labour and mileage",[.4,.44,.5,.46,.52,.56,.6,.62,.66]],
     ["Contribution margin","34%","+1pt","up","of fees",[.5,.52,.5,.54,.56,.56,.58,.6,.62]],
     ["Jobs costed","64","+9","up","30 days",[.3,.36,.4,.44,.5,.56,.6,.66,.7]],
     ["Mileage cost","€2,140","−€180","up","30 days at €0.50 a km",[.7,.68,.66,.62,.6,.58,.56,.54,.5]]]}
];

/* Metrics: what each area's day-by-day activity grid counts, and about how many a
   day, keyed by ASPECT_DEFS id. A new area without an entry counts "records". */
const ASPECT_ACTIVITY = {
  desk:{grid:"Requests logged", unit:"requests", week:"Requests by weekday", rate:7},
  schemes:{grid:"Applications lodged", unit:"applications", week:"Lodged by weekday", rate:3.2},
  advisors:{grid:"Farm visits", unit:"visits", week:"Visits by weekday", rate:2.2},
  billing:{grid:"Payments received", unit:"payments", week:"Payments by weekday", rate:2.6},
  profit:{grid:"Jobs costed", unit:"jobs", week:"Jobs costed by weekday", rate:3}
};

/* Add dashboard: one-tap ideas, named the way the owner talks. Each becomes a live dashboard
   built by synthesizeCustomArea. Re-skin per client. */
const DASHBOARD_IDEAS = ["Connemara clients", "TAMS applications", "Farm accounts season", "Mileage costs", "Contract renewals"];

const FILTER_GROUPS = [
  {title:"AREA", items:["Client Desk","Schemes & deadlines","Advisors & capacity","Billing & debtors","Client profitability"]},
  {title:"SPINE", items:["Region","Advisor","Farmer","Scheme","Job"]},
  {title:"TIME", items:["This week","This month","This quarter","Year to date"]}
];

/* Recurring work. owner = an AGENT_DEFS name (Agents shows the runs under that agent) or a person. */
const OPS_DEFS = [
  {id:"o1", name:"Weekly practice report", kind:"report", owner:"Practice Analyst", ownerKind:"agent", initials:"PA",
   trigger:"Mon, 08:00", triggerKind:"schedule", next:"Next Monday", last:"Sent to David", status:"healthy", rate:98, on:true,
   what:"Pulls last week's numbers from every dashboard, writes a short commentary and sends David one page before the Monday office round.",
   why:"The week used to start with everyone reading figures off their own spreadsheets.",
   saved:"4 hours a month",
   steps:[["Trigger","Every Monday at 08:00"],["Find","Last week's figures across all five dashboards"],["Check","Flag anything that moved more than 10%"],["Draft","Write the one-page commentary"],["Send","Email David"],["Update","File the report against the week"]],
   runs:[["Mon 08:00","58s","ok","1 recipient","€0.03"],["Mon 30 Nov 08:00","1m 02s","ok","1 recipient","€0.03"],["Mon 23 Nov 08:00","55s","ok","1 recipient","€0.03"]]},
  {id:"o2", name:"Debtor follow-ups", kind:"automation", owner:"Billing Assistant", ownerKind:"agent", initials:"BA",
   trigger:"Daily, 09:00", triggerKind:"schedule", next:"Tomorrow", last:"3 drafts waiting", status:"approval", rate:96, on:true,
   what:"Finds Sage invoices past 30 days, leaves out anything with a payment promise still in date, drafts a polite reminder and parks it for Bríd.",
   why:"Chasing happened in bursts, so the oldest debt got the least attention.",
   saved:"6 hours a month",
   steps:[["Trigger","Every weekday at 09:00"],["Find","Sage invoices older than 30 days"],["Check","Leave out promises still in date"],["Draft","Write a reminder with the payment link"],["Approval","Bríd reviews each draft","gate"],["Send","Email the farmer"],["Update","Log the follow-up on the invoice"]],
   runs:[["Today 09:00","38s","ok","3 drafts parked","€0.02"],["Yesterday 09:00","41s","ok","1 sent after review","€0.02"],["Fri 09:00","36s","ok","No new drafts","€0.01"]]},
  {id:"o3", name:"Call note to request", kind:"automation", owner:"Client Desk Assistant", ownerKind:"agent", initials:"CD",
   trigger:"A call is logged", triggerKind:"event", next:"Event-based", last:"4 structured today", status:"healthy", rate:99, on:true,
   what:"Turns the office's call notes into a structured request: farmer, what they need, urgency and a suggested callback time.",
   why:"Call notes lived on paper and sticky notes, so callbacks were easy to lose.",
   saved:"10 hours a month",
   steps:[["Trigger","A call or email is logged"],["Find","Match the caller to a farmer record"],["Draft","Write the request and suggest an owner"],["Update","Put it on the client desk for Áine to assign"]],
   runs:[["Today 08:47","5s","ok","1 request","€0.01"],["Today 08:12","6s","ok","1 request","€0.01"],["Yesterday 15:30","5s","ok","1 new caller","€0.01"]]},
  {id:"o4", name:"Deadline sweep", kind:"routine", owner:"Deadline Guardian", ownerKind:"agent", initials:"DG",
   trigger:"Daily, 07:00", triggerKind:"schedule", next:"Tomorrow 07:00", last:"2 flagged", status:"healthy", rate:100, on:true,
   what:"Checks every open job against its deadline and checklist, and flags anything close with documents missing or a submission not yet confirmed.",
   why:"A missing quote found the day before a tranche closes is too late to fix.",
   saved:"8 hours a month",
   steps:[["Trigger","Every day at 07:00"],["Find","Open jobs with a deadline"],["Check","Missing documents and unconfirmed submissions"],["Update","Flag the job and tell the advisor"]],
   runs:[["Today 07:00","14s","ok","2 flagged","€0.01"],["Yesterday 07:00","13s","ok","1 flagged","€0.01"],["Sat 07:00","12s","ok","None due","€0.01"]]},
  {id:"o5", name:"Morning brief", kind:"routine", owner:"Briefing Agent", ownerKind:"agent", initials:"BR",
   trigger:"Weekdays, 07:00", triggerKind:"schedule", next:"Tomorrow", last:"Delivered 07:02", status:"healthy", rate:100, on:true,
   what:"Reads the whole practice overnight and tells David the few things that need him.",
   why:"David was ringing the office every morning to find out what was going on.",
   saved:"9 hours a month",
   steps:[["Trigger","Every weekday at 07:00"],["Find","Overnight changes across deadlines, the desk and billing"],["Check","Drop anything already handled"],["Draft","Write the brief"],["Send","Post it to Home and the Briefing page"]],
   runs:[["Today 07:00","21s","ok","1 brief","€0.02"],["Fri 07:00","19s","ok","1 brief","€0.02"],["Thu 07:00","23s","ok","1 brief","€0.02"]]},
  {id:"o6", name:"Ready-to-bill check", kind:"task", owner:"Billing Assistant", ownerKind:"agent", initials:"BA",
   trigger:"Daily, 07:05", triggerKind:"schedule", next:"Tomorrow 07:05", last:"10 jobs ready", status:"healthy", rate:97, on:true,
   what:"Finds completed, reviewed work that has not been invoiced and groups it into batches or milestones for Bríd.",
   why:"Finished ACRES and planning work was sitting unbilled for weeks.",
   saved:"5 hours a month",
   steps:[["Trigger","Every day at 07:05"],["Find","Completed jobs and milestones not yet invoiced"],["Check","Review signed off, not covered by the annual contract"],["Approval","Bríd checks the drafts","gate"],["Update","Create the drafts in Sage"]],
   runs:[["Today 07:05","18s","ok","10 jobs","€0.02"],["Fri 07:05","16s","ok","2 milestones","€0.01"]]},
  {id:"o7", name:"Sage invoice status import", kind:"automation", owner:"Billing Assistant", ownerKind:"agent", initials:"BA",
   trigger:"Hourly", triggerKind:"schedule", next:"On the hour", last:"Sample data", status:"healthy", rate:100, on:true,
   what:"Reads invoice and payment status from Sage and matches Stripe payments to their invoices. Simulated in this demo.",
   why:"Re-keying payments was the biggest source of mismatched balances.",
   saved:"6 hours a month",
   steps:[["Trigger","Every hour"],["Find","Invoices changed in Sage"],["Check","Match Stripe payments to invoices"],["Update","Refresh each farmer's balance"]],
   runs:[["Today 09:00","4s","ok","Sample data","€0.00"],["Today 08:00","3s","ok","Sample data","€0.00"]]},
  {id:"o8", name:"Callback check", kind:"routine", owner:"Client Desk Assistant", ownerKind:"agent", initials:"CD",
   trigger:"Daily, 16:00", triggerKind:"schedule", next:"Today 16:00", last:"1 flagged", status:"healthy", rate:98, on:true,
   what:"Looks at every callback due today and flags any that will be missed, with who else is free to take it.",
   why:"Callbacks slipped when an advisor was out on visits all day.",
   saved:"3 hours a month",
   steps:[["Trigger","Every day at 16:00"],["Find","Callbacks due today and not done"],["Check","Who is free from the calendar"],["Update","Flag it to David and the office"]],
   runs:[["Yesterday 16:00","6s","ok","1 flagged","€0.01"],["Fri 16:00","5s","ok","None late","€0.00"]]},
  {id:"o9", name:"Mileage sheet import", kind:"task", owner:"Bríd Moran", ownerKind:"person", initials:"BM",
   trigger:"1st of the month", triggerKind:"schedule", next:"1 Jan", last:"14 rows, 3 to approve", status:"approval", rate:100, on:true,
   what:"Imports the advisors' mileage and expense sheet, matches each trip to a farm visit and sends claims to David for approval.",
   why:"Claims arrived as one spreadsheet with no link to the visits behind them.",
   saved:"3 hours a month",
   steps:[["Trigger","First of the month"],["Find","New rows in the mileage sheet"],["Check","Match trips to calendar visits"],["Approval","David approves each claim","gate"]],
   runs:[["1 Dec","9s","ok","14 rows","€0.01"],["1 Nov","8s","ok","11 rows","€0.01"]]},
  {id:"o10", name:"Overnight backup check", kind:"automation", owner:"Helios", ownerKind:"agent", initials:"HE",
   trigger:"Daily, 03:00", triggerKind:"schedule", next:"Tonight", last:"All clean", status:"healthy", rate:100, on:true,
   what:"Confirms every nightly backup completed and the restore test passed, and raises an alert only if one needs a look.",
   why:"A backup only counts if someone checks it every day.",
   saved:"2 hours a month",
   steps:[["Trigger","Every day at 03:00"],["Check","Every backup job completed"],["Check","Last restore test passed"],["Send","Alert only if a job needs a look"]],
   runs:[["Today 03:00","7s","ok","4 jobs","€0.00"],["Yesterday 03:00","8s","ok","4 jobs","€0.00"]]},
  {id:"o11", name:"Month-end debtor pack", kind:"report", owner:"Billing Assistant", ownerKind:"agent", initials:"BA",
   trigger:"1st, 07:00", triggerKind:"schedule", next:"1 Jan 07:00", last:"Delivered 1 Dec", status:"healthy", rate:95, on:true,
   what:"Assembles the month-end pack: fees invoiced, cash collected, aged debt and the contribution by area.",
   why:"Month end meant two days of copying between Sage exports and spreadsheets.",
   saved:"8 hours a month",
   steps:[["Trigger","First of the month at 07:00"],["Find","Last month's invoices and payments"],["Check","Reconcile against Sage"],["Draft","Write the commentary"],["Send","Email the pack to David and Bríd"]],
   runs:[["1 Dec 07:00","2m 48s","ok","1 pack","€0.06"],["1 Nov 07:00","2m 51s","ok","1 pack","€0.06"]]}
];

const OPS_FILTERS = [
  ["all","All"], ["routine","Agent routines"], ["automation","Automations"],
  ["report","Scheduled reports"], ["task","Recurring tasks"], ["approval","Needs approval"]
];

const WORK_SECTIONS = [
  {id:"tasks", label:"Tasks", blurb:"Everything assigned to you or the team, in one permission-filtered list.",
   views:["All tasks","Due tasks","Review","Done"], filters:["Due date","Any status","Anyone","Any due date"]},
  {id:"canvas", label:"Canvas", blurb:"Pages, sheets, trackers and files in one place, filed by farmer and team.",
   views:[], filters:[]},
  {id:"signatures", label:"Signatures", blurb:"Send a PDF, place the fields, and watch it come back signed.",
   views:[], filters:[]},
  {id:"schedules", label:"Calendar", blurb:"Farm visits, meetings, agent routines and time blocked for tasks, beside the list of what is next.",
   views:[], filters:[]}
];

/* who = initials of someone in PEOPLE; DT is the owner. */
const WORK_TASKS = [
  {id:"w1", title:"Chase Mary O'Connell for TAMS quote 2", status:"In progress", priority:"High", who:"AC",
   due:"Due today", late:false, client:"Kilmore Farm", day:"Today", mins:"15 mins", view:"Due tasks"},
  {id:"w2", title:"Ring Tom Joyce about his entitlements", status:"In progress", priority:"High", who:"OM",
   due:"1d overdue", late:true, client:"Castletaylor Farm", day:"Today", mins:"30 mins", view:"Due tasks"},
  {id:"w3", title:"Review Hession planning pack, rev B", status:"Review", priority:"Medium", who:"DT",
   due:"Due 12:00", late:false, client:"Tubber Road Farm", day:"Today", mins:"40 mins", view:"Review"},
  {id:"w4", title:"Sign off Bernie Hehir's ACRES review", status:"Not started", priority:"Medium", who:"DT",
   due:"No due date", late:false, client:"Ruan Farm", day:"Any day", mins:"20 mins", view:"All tasks"},
  {id:"w5", title:"Check the ACRES billing batch", status:"Not started", priority:"High", who:"BM",
   due:"Thursday", late:false, client:"ACRES 2026", day:"Thu", mins:"1 hour", view:"All tasks"},
  {id:"w6", title:"Send Kathleen Murphy her 2025 accounts summary", status:"Done", priority:"Medium", who:"BM",
   due:"Sent last week", late:false, client:"Ballinderreen Dairy", day:"Fri", mins:"15 mins", view:"Done", done:true}
];

const WORKFLOWS = [
  {name:"Callback overdue alert", state:"live", trigger:"schedule · daily 16:00",
   actions:[["desk.requests.find","read"],["notify.inbox","write"]], lastRun:"Yesterday 16:00",
   result:"1 flagged", resultKind:"ok", runSummary:"14 ok",
   runs:["ok","ok","ok","ok","ok","idle","idle","ok","ok","ok","ok","ok","idle","ok"]},
  {name:"Deadline sweep", state:"live", trigger:"schedule · daily 07:00",
   actions:[["jobs.deadlines.find","read"],["notify.inbox","write"]], lastRun:"Today 07:00",
   result:"ok", resultKind:"ok", runSummary:"14 ok",
   runs:["ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok"]},
  {name:"Ready-to-bill batch", state:"live", trigger:"schedule · daily 07:05",
   actions:[["billing.ready.find","read"],["sage.invoice.draft","write"]], lastRun:"Today 07:05",
   result:"10 jobs ready", resultKind:"ok", runSummary:"12 ok",
   runs:["idle","idle","ok","ok","ok","ok","ok","ok","idle","ok","ok","ok","ok","ok"]},
  {name:"Sage invoice status import", state:"live", trigger:"schedule · hourly, simulated",
   actions:[["sage.invoices.read","external"]], lastRun:"Today 09:00",
   result:"ok", resultKind:"ok", runSummary:"14 ok",
   runs:["ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok"]}
];

const SCHEDULES = [
  {id:"s1", name:"Morning brief", cadence:"Every weekday · 07:00", next:"Tomorrow 07:00", owner:"Briefing Agent", on:true, day:1},
  {id:"s2", name:"Deadline sweep", cadence:"Daily · 07:00", next:"Tomorrow 07:00", owner:"Deadline Guardian", on:true, day:1},
  {id:"s3", name:"Callback check", cadence:"Daily · 16:00", next:"Today 16:00", owner:"Client Desk Assistant", on:true, day:0},
  {id:"s4", name:"Ready-to-bill check", cadence:"Daily · 07:05", next:"Tomorrow 07:05", owner:"Billing Assistant", on:true, day:1},
  {id:"s5", name:"Weekly office round", cadence:"Mondays · 09:00", next:"Mon 09:00", owner:"Weekly office round", on:true, day:0}
];

const WIDGET_DEFS = [["brief","Morning brief"],["inbox","Agents"],["work","My work"],["activity","Activity"],["kpi","Today's numbers"],["visits","Farm visits"]];
const WORK_WIDGETS = [
  {id:"queue", label:"My queue", value:"6", hint:"assigned to you", icon:"work", queue:"mine"},
  {id:"late", label:"Running late", value:"1", hint:"past their due date", icon:"health", queue:"overdue"},
  {id:"unassigned", label:"Unassigned", value:"3", hint:"nobody owns it yet", icon:"teams", queue:"unassigned"},
  {id:"week", label:"Next 7 days", value:"12", hint:"farm visits this week", icon:"visits", queue:"upcoming"}
];
const PERSONALITIES = ["Straight-talking","Warm","Formal","Dry"];
const ANSWER_STYLES = ["Short answers","Show the working","Ask before acting"];
/* Every context source and every registered tool the agent could be granted:
   the builder shows the whole catalogue, grouped, rather than a sample. */
const CONTEXT_DEFS = [
  ["Farmers","records","Farms, herd numbers, contracts and advisor"],
  ["Staff","records","Advisors, the office and finance"],
  ["Documents","records","Drive folders, drawings and Department letters"],
  ["Requests","work","Calls, emails, texts and walk-ins on the client desk"],
  ["Tasks","work","Jobs, steps, owners and due dates"],
  ["Farm visits","work","Bookings, advisor and mileage"],
  ["Approvals","work","Expenses and reviews waiting on a decision"],
  ["Invoices","money","Sage invoices, issued and paid, simulated"],
  ["Time and mileage","money","Hours logged and mileage claims"],
  ["Payments","money","Stripe payments against Sage invoices, simulated"],
  ["Activity log","system","Every event, agent and human"],
  ["Insights","system","Saved metrics and trends"]
];
const CONTEXT_SOURCES = CONTEXT_DEFS.map(c => c[0]);
const SKILL_DEFS = [
  ["Search records","read"],["Summarise activity","read"],["Read Sage invoices","read"],
  ["Read scheme status","read"],["Check permissions","read"],
  ["Draft email","write"],["Create task","write"],["Update record","write"],
  ["Book farm visit","write"],["Raise approval","write"],
  ["Send email","external"],["Send text message","external"],["Create Sage invoice","external"],["Export for ROS preparation","external"]
];
/* The two questions the agent asks back once it knows the job. */
const TRAIN_PHASES = [
  ["Reading the whole ontology", "3,140 records"],
  ["Learning how this practice words things", "task → job"],
  ["Researching Irish farm schemes", "12 public sources"],
  ["Writing its own system prompt", "1,240 tokens"]
];
const BRIEF_QUESTIONS = [
  {title:"What should it cover?", sub:"Pick as many as you like. We can refine it later.",
   options:[["Calendar","Farm visits and meetings coming up"],["Client desk","Calls and callbacks waiting"],
            ["Deadlines","Scheme and planning dates at risk"],["Money","Ready to bill, debtors and claims"],
            ["Something else","Tell me in the next message"]]},
  {title:"When should it land?", sub:"One is enough to start.",
   options:[["Every morning 07:30","Before the advisors head out"],["Weekdays 08:00","Monday to Friday only"],
            ["Only when something changes","Event-driven, no noise"],["On demand","When you ask for it"]]}
];
/* The words under a name, keyed to the same state the face lights with. */
const STATE_LABELS = {working:"working", thinking:"thinking", waiting:"waiting on you",
  complete:"up to date", attention:"needs you", idle:"idle"};

/* Every agent is a ball with two eyes (components/AgentFace.tsx); this picks its eyes.
   The ids are the ones agents already store, from when they named an outline. */
const FACE_SHAPES = [
  ["crown-pebble","Steady eyes"],["executive-capsule","Round eyes"],["shield","Keen eyes"],
  ["glass-visor","Visor"],["control-cube","Square eyes"],["low-dome","Smiling eyes"],
  ["offset-pebble","Soft eyes"],["rim-capsule","Narrow eyes"],["wide-eyed","Wide eyes"],
  ["precision-brow","Lidded eyes"],["tall-unit","Small eyes"],["soft-asymmetric","One eye"]
];
/* Agent colours. Each pair is [deep, name, shell]: the shell is the bright body
   every theme shows, the deep tone draws the eyes. The first value is the id an
   agent stores. The badge on the shoulder keeps the state, cut out from the body. */
const FACE_TINTS = [
  ["#191c1f","Lemon","#ffd35c"],["#1b2430","Sky","#5eaefc"],["#241b2e","Violet","#a98bff"],
  ["#2a2118","Tangerine","#ff9f5a"],["#16241f","Mint","#4fdaa0"],["#2b1b1e","Coral","#ff7b8f"],
  ["#10282a","Teal","#38cfd0"],["#1f2a10","Lime","#b5e655"]
];

/* ---- ontology graph: generation, Dijkstra traversal, canvas render ---- */
const CLUSTERS = [
  ["Farmers",      "#c8f04b", 0.00, 0.62, 46],
  ["Advisors",     "#6ad0f0", 0.90, 0.70, 52],
  ["Documents",    "#b06cf0", 1.75, 0.66, 58],
  ["Jobs",         "#f0c04b", 2.55, 0.72, 44],
  ["Invoices",     "#f0567f", 3.35, 0.60, 38],
  ["Farm visits",  "#5fe0a8", 4.15, 0.70, 40],
  ["Requests",     "#f0803a", 4.95, 0.64, 30],
  ["Applications", "#5f7cf0", 5.65, 0.72, 34]
];

function mulberry(seed){
  return function(){
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* Hub-and-spoke clusters around a dense phyllotaxis core, in unit space
   (-1..1 on both axes) so the layout is resolution independent. */
const _hexCache = {};
function hexRGB(hex){
  if (_hexCache[hex]) return _hexCache[hex];
  const h = hex.replace("#", "");
  const v = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  _hexCache[hex] = v;
  return v;
}


function buildGraph(){
  const rnd = mulberry(20260902);
  const nodes = [], edges = [], adj = [];
  const add = (x, y, z, r, cluster, kind) => {
    nodes.push({x, y, z, r, cluster, kind}); adj.push([]); return nodes.length - 1;
  };
  const link = (a, b) => {
    const dx = nodes[a].x - nodes[b].x, dy = nodes[a].y - nodes[b].y, dz = nodes[a].z - nodes[b].z;
    const w = Math.sqrt(dx * dx + dy * dy + dz * dz) + 0.004;
    const id = edges.length;
    edges.push({a, b, w});
    adj[a].push([b, w, id]); adj[b].push([a, w, id]);
  };

  // the core is a filled sphere on a Fibonacci lattice, not a disc
  const CORE = 880, coreIds = [];
  for (let i = 0; i < CORE; i++){
    const t = (i + 0.5) / CORE;
    const phi = Math.acos(1 - 2 * t);
    const theta = i * 2.39996;
    const shell = 0.16 + 0.28 * Math.pow(rnd(), 0.5);
    const grade = rnd();
    coreIds.push(add(
      Math.sin(phi) * Math.cos(theta) * shell * 1.04,
      Math.cos(phi) * shell * 0.96,
      Math.sin(phi) * Math.sin(theta) * shell,
      grade < 0.06 ? 3.4 + rnd() * 1.4 : grade < 0.3 ? 2.1 + rnd() * 0.7 : 1.0 + rnd() * 0.8, 0, "core"));
  }
  // lattice neighbours plus a mesh of chords, so the sphere reads as a volume
  for (let i = 1; i < coreIds.length; i++){
    link(coreIds[i], coreIds[i - 1]);
    if (i >= 13) link(coreIds[i], coreIds[i - 13]);
    if (i >= 21 && i % 2 === 0) link(coreIds[i], coreIds[i - 21]);
    if (i >= 34 && i % 3 === 0) link(coreIds[i], coreIds[i - 34]);
    if (i >= 55 && i % 4 === 0) link(coreIds[i], coreIds[i - 55]);
    if (i >= 89 && i % 5 === 0) link(coreIds[i], coreIds[i - 89]);
    if (i % 6 === 0) link(coreIds[i], coreIds[Math.floor(rnd() * coreIds.length)]);
  }

  // a mid shell between the nucleus and the lobes: the layer that makes it
  // read as a network rather than a ball with satellites
  const MID = 560, midIds = [];
  for (let i = 0; i < MID; i++){
    const t = (i + 0.5) / MID;
    const phi = Math.acos(1 - 2 * t), theta = i * 2.39996 + 0.7;
    const d = 0.52 + 0.16 * Math.pow(rnd(), 0.6);
    const g2 = rnd();
    midIds.push(add(
      Math.sin(phi) * Math.cos(theta) * d * 1.02,
      Math.cos(phi) * d * 0.96,
      Math.sin(phi) * Math.sin(theta) * d,
      g2 < 0.05 ? 2.6 + rnd() * 1.0 : g2 < 0.3 ? 1.6 + rnd() * 0.6 : 0.8 + rnd() * 0.7, 0, "core"));
  }
  for (let i = 0; i < midIds.length; i++){
    if (i >= 1) link(midIds[i], midIds[i - 1]);
    if (i >= 17) link(midIds[i], midIds[i - 17]);
    if (i >= 29 && i % 2 === 0) link(midIds[i], midIds[i - 29]);
    // radial spokes tying the shell to the nucleus
    if (i % 2 === 0) link(midIds[i], coreIds[Math.floor(rnd() * coreIds.length)]);
    if (i % 9 === 0) link(midIds[i], coreIds[Math.floor(rnd() * coreIds.length)]);
  }

  // clusters ride a sphere: each hub gets its own latitude as well as longitude
  const hubs = [], clusterLeaves = [];
  const onSphere = (lon, lat, d0) => { const d = d0 * 1.22;
    return [Math.cos(lat) * Math.cos(lon) * d * 1.02, Math.sin(lat) * d * 0.96, Math.cos(lat) * Math.sin(lon) * d]; };
  CLUSTERS.forEach((c, ci) => {
    const [, , ang, dist, leaves] = c;
    const lat = (ci % 2 ? 1 : -1) * (0.26 + rnd() * 0.5);
    const wob = 1.06 + rnd() * 0.16;
    const hp = onSphere(ang, lat, dist * wob);
    const hub = add(hp[0], hp[1], hp[2], 5.4, ci, "hub");
    hubs.push(hub);
    const mine = [];
    clusterLeaves.push(mine);
    for (let k = 0; k < 3; k++) link(hub, coreIds[Math.floor(rnd() * coreIds.length)]);
    for (let k = 0; k < 5; k++) link(hub, midIds[Math.floor(rnd() * midIds.length)]);

    const subs = 5 + Math.floor(rnd() * 4);
    const subIds = [];
    for (let s = 0; s < subs; s++){
      const sa = ang + (rnd() - 0.5) * 0.52, sl = lat + (rnd() - 0.5) * 0.3;
      const sd = dist + 0.08 + rnd() * 0.18;
      const sp = onSphere(sa, sl, sd);
      const sub = add(sp[0], sp[1], sp[2], 3.2, ci, "sub");
      subIds.push(sub);
      link(sub, hub);
      if (s > 0 && rnd() < 0.7) link(sub, subIds[s - 1]);
      const fan = Math.floor((leaves * 7.4) / subs);
      const spread = 0.17 + rnd() * 0.2;
      let prev = -1;
      for (let l = 0; l < fan; l++){
        const la = sa + (rnd() - 0.5) * spread * 2 + (rnd() - 0.5) * 0.06;
        const ll = sl + (rnd() - 0.5) * spread * 1.1;
        const ld = sd + 0.03 + Math.pow(rnd(), 0.8) * 0.17;
        const lp = onSphere(la, ll, ld);
        const lg = rnd();
        const leaf = add(lp[0], lp[1], lp[2],
          lg < 0.08 ? 2.8 + rnd() * 1.2 : lg < 0.34 ? 1.8 + rnd() * 0.6 : 1.0 + rnd() * 0.7, ci, "leaf");
        link(leaf, sub);
        mine.push(leaf);
        if (rnd() < 0.14) link(leaf, hub);
        if (prev >= 0 && rnd() < 0.34) link(leaf, prev);
        if (rnd() < 0.16) link(leaf, midIds[Math.floor(rnd() * midIds.length)]);
        prev = leaf;
      }
    }
  });
  // far satellites hanging off the outer leaves
  CLUSTERS.forEach((c, ci) => {
    const [, , ang, dist] = c;
    for (let s = 0; s < 7; s++){
      const sa = ang + (rnd() - 0.5) * 1.5, sl = (rnd() - 0.5) * 1.3;
      const sd = dist + 0.42 + rnd() * 0.22;
      const ap = onSphere(sa, sl, sd);
      const anchor = add(ap[0], ap[1], ap[2], 2.4, ci, "sub");
      link(anchor, hubs[ci]);
      const n = 14 + Math.floor(rnd() * 18);
      for (let l = 0; l < n; l++){
        const la = sa + (rnd() - 0.5) * 0.9, ll = sl + (rnd() - 0.5) * 0.7;
        const ld = sd + 0.02 + Math.pow(rnd(), 0.8) * 0.18;
        const p = onSphere(la, ll, ld);
        const leaf = add(p[0], p[1], p[2], 0.8 + rnd() * 0.9, ci, "leaf");
        link(leaf, anchor);
        clusterLeaves[ci].push(leaf);
      }
    }
  });

  // two hub rings and long chords across the sphere
  hubs.forEach((h, i) => {
    link(h, hubs[(i + 1) % hubs.length]);
    link(h, hubs[(i + 2) % hubs.length]);
    if (i % 3 === 0) link(h, hubs[(i + 4) % hubs.length]);
  });
  // neighbouring clusters share records, so their leaves cross-link
  for (let ci = 0; ci < clusterLeaves.length; ci++){
    const a = clusterLeaves[ci], b = clusterLeaves[(ci + 1) % clusterLeaves.length];
    const n = 26 + Math.floor(rnd() * 16);
    for (let k = 0; k < n; k++){
      link(a[Math.floor(rnd() * a.length)], b[Math.floor(rnd() * b.length)]);
    }
    // and a good number reach right across to the far side
    for (let k = 0; k < 12; k++){
      const far = clusterLeaves[(ci + 3) % clusterLeaves.length];
      link(a[Math.floor(rnd() * a.length)], far[Math.floor(rnd() * far.length)]);
    }
    for (let k = 0; k < 8; k++){
      const far = clusterLeaves[(ci + 4) % clusterLeaves.length];
      link(a[Math.floor(rnd() * a.length)], far[Math.floor(rnd() * far.length)]);
    }
  }

  let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, minZ = 1e9, maxZ = -1e9;
  for (const n of nodes){
    if (n.x < minX) minX = n.x; if (n.x > maxX) maxX = n.x;
    if (n.y < minY) minY = n.y; if (n.y > maxY) maxY = n.y;
    if (n.z < minZ) minZ = n.z; if (n.z > maxZ) maxZ = n.z;
  }
  const bounds = {minX, maxX, minY, maxY, cx:(minX + maxX) / 2, cy:(minY + maxY) / 2,
    cz:(minZ + maxZ) / 2, w:maxX - minX, h:maxY - minY, d:maxZ - minZ,
    radius: Math.max(maxX - minX, maxY - minY, maxZ - minZ) / 2,
    reach: nodes.reduce((m, n) => Math.max(m, Math.sqrt(n.x * n.x + n.y * n.y + n.z * n.z)), 0)};
  return {nodes, edges, adj, hubs, coreIds, bounds};
}

export {
  INK,
  BODY,
  DIM,
  FAINT,
  LIME,
  GREEN,
  AMBER,
  RED,
  NEUTRAL,
  MONO,
  ICONS,
  REC_SECTIONS,
  CONTACTS,
  FILE_TREE,
  ONTO_NODES,
  ONTO_EDGES,
  REC_TEMPLATES,
  REC_TEMPLATE_CATS,
  PEOPLE,
  ROLE_LEVELS,
  PERM_KEYS,
  GRANT_DEFS,
  ROLE_SCOPES,
  DEFAULT_PERMS,
  INTEGRATIONS,
  BG_DEFS,
  THEMES,
  ADMIN_ICONS,
  ADMIN_CARDS,
  ADMIN_GROUPS,
  ADMIN_CHOICES,
  SRC_TINT,
  SRC_ABBR,
  DATA_EVENTS,
  PEOPLE_EVENTS,
  AI_EVENTS,
  STREAM_DEFS,
  NAV,
  OWNER,
  NOTIFY,
  TEAM_TODAY,
  GEO,
  ITEMS,
  ORDER,
  ANSWERS,
  synthesizeCustomArea,
  pickAnswer,
  ORGS,
  TEAMS,
  LOCATIONS,
  AGENT_DEFS,
  KPI_DEFS,
  ASPECT_DEFS,
  ASPECT_ACTIVITY,
  FILTER_GROUPS,
  DASHBOARD_IDEAS,
  OPS_DEFS,
  OPS_FILTERS,
  WORK_SECTIONS,
  WORK_TASKS,
  WORKFLOWS,
  SCHEDULES,
  WIDGET_DEFS,
  WORK_WIDGETS,
  PERSONALITIES,
  ANSWER_STYLES,
  CONTEXT_DEFS,
  CONTEXT_SOURCES,
  SKILL_DEFS,
  TRAIN_PHASES,
  BRIEF_QUESTIONS,
  STATE_LABELS,
  FACE_SHAPES,
  FACE_TINTS,
  CLUSTERS,
  mulberry,
  _hexCache,
  hexRGB,
  buildGraph
};
