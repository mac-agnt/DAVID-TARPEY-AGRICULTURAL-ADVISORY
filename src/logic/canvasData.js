/* Seed data for Work › Canvas (pages, sheets, trackers, pipelines and files).
   Re-skin per client like data.js: names, folders, people and contents.
   Every farmer, figure and checklist here is fictional office material, not scheme rules. */

/* People who own or edit things. "me" is whoever is signed in. Keys match the staff ids in logic/agri/seed.ts. */
export const CANVAS_PEOPLE = {
  me:       {name:"David Tarpey", short:"Me", initials:"DT", tint:"var(--accent)"},
  aine:     {name:"Áine Coen", short:"Áine Coen", initials:"ÁC", tint:"#c8b4f0"},
  brid:     {name:"Bríd Moran", short:"Bríd Moran", initials:"BM", tint:"#e6c78a"},
  ciaran:   {name:"Ciarán Hynes", short:"Ciarán Hynes", initials:"CH", tint:"#9fd6f0"},
  orla:     {name:"Orla Mannion", short:"Orla Mannion", initials:"OM", tint:"#e2a08c"},
  eoin:     {name:"Eoin Kilkelly", short:"Eoin Kilkelly", initials:"EK", tint:"#a8e0c0"},
  uploaded: {name:"Uploaded", short:"Uploaded", initials:"", tint:""},
  signed:   {name:"Signatures", short:"Signatures", initials:"", tint:""}
};

export const CANVAS_FOLDERS = [
  {id:"clients", name:"Farmers", parent:null},
  {id:"fahy", name:"John Fahy, Ballymore", parent:"clients"},
  {id:"oconnell", name:"Mary O'Connell, Kilmore", parent:"clients"},
  {id:"hession", name:"Declan Hession, Tubber Road", parent:"clients"},
  {id:"burke", name:"Patrick Burke, Connemara", parent:"clients"},
  {id:"os", name:"Practice", parent:null},
  {id:"schemes", name:"Schemes", parent:"os"},
  {id:"accounts", name:"Billing and finance", parent:"os"},
  {id:"office", name:"Office procedures", parent:"os"},
  {id:"hr", name:"People", parent:"os"},
  {id:"planning", name:"Planning", parent:null},
  {id:"proposals", name:"Fee quotes", parent:null},
  {id:"signed", name:"Signed documents", parent:null},
  {id:"templates", name:"Templates", parent:null}
];

/* kind: page | sheet | tracker | pipeline | pdf | image | file
   access: me (only me) | people (n people) | company | public (link) | records
   ago: minutes since the last activity. live: who has it open right now. */
export const CANVAS_DOCS = [
  {id:"d-biss", title:"BISS 2027 readiness tracker", kind:"tracker", folder:"schemes", owner:"ciaran", access:"company", ago:38, shared:true, starred:true, live:["ciaran","orla"]},
  {id:"d-debtors", title:"Debtors tracker", kind:"tracker", folder:"accounts", owner:"brid", access:"people", people:2, ago:95, shared:true, starred:true},
  {id:"d-call-log", title:"Office procedures: logging a client call", kind:"page", folder:"office", owner:"aine", access:"company", ago:60 * 5, shared:true, starred:true},
  {id:"d-acres-batch", title:"ACRES 2026 billing batch", kind:"sheet", folder:"accounts", owner:"brid", access:"people", people:2, ago:60 * 9, shared:true, live:["brid"]},
  {id:"d-fahy-plan", title:"John Fahy shed: planning and TAMS plan", kind:"page", folder:"fahy", owner:"ciaran", access:"people", people:3, ago:60 * 20, shared:true},
  {id:"d-oconnell", title:"O'Connell TAMS checklist", kind:"page", folder:"oconnell", owner:"orla", access:"people", people:2, ago:60 * 22, shared:true},
  {id:"d-pricing", title:"Remote farm pricing, draft", kind:"page", folder:"accounts", owner:"me", access:"me", ago:60 * 26},
  {id:"d-burke", title:"Patrick Burke job costing", kind:"sheet", folder:"burke", owner:"me", access:"people", people:2, ago:60 * 30},
  {id:"d-pipeline", title:"New work pipeline", kind:"pipeline", folder:"os", owner:"me", access:"company", ago:60 * 48, starred:true},
  {id:"d-mileage", title:"Mileage November", kind:"sheet", folder:"accounts", owner:"brid", access:"company", ago:60 * 24 * 4, shared:true},
  {id:"d-fees", title:"Fee schedule 2027", kind:"sheet", folder:"accounts", owner:"me", access:"company", ago:60 * 24 * 6},
  {id:"d-onboarding", title:"New advisor onboarding", kind:"page", folder:"hr", owner:"me", access:"company", ago:60 * 24 * 13, shared:true},
  {id:"f-agreement", title:"Annual advisory agreement 2027.pdf", kind:"pdf", folder:"os", owner:"me", access:"company", ago:60 * 24 * 3, size:"190 KB", pages:2,
   body:["The 2027 agreement sent to farmers on an annual contract. It covers BISS and Eco-Scheme applications, one farm visit and phone advice during office hours.",
     "The fee is invoiced in February with a card payment link. TAMS, planning and accounts are quoted separately before any work starts.",
     "Most agreements renew on 1 February. Signed copies are filed in each farmer's folder."]},
  {id:"f-tams-decl", title:"TAMS supplier declaration, Burren Agri Sales.pdf", kind:"pdf", folder:"oconnell", owner:"uploaded", access:"records", ago:60 * 24 * 2, size:"140 KB", pages:2,
   body:["Draft declaration to go with the spreader quote for Mary O'Connell's TAMS application, from Burren Agri Sales, Gort.",
     "Quote 1 is €38,400 plus VAT for a 2,500 gallon tanker with a trailing shoe. A second, comparable quote from another dealer is still to come."]},
  {id:"f-hession-rev-b", title:"Hession slatted shed elevations rev B.pdf", kind:"pdf", folder:"hession", owner:"uploaded", access:"records", ago:60 * 24 * 4, size:"2.1 MB", pages:3,
   body:["Elevations and sections for the two-bay extension to Declan Hession's slatted shed, drawn by Quinn Drafting.",
     "Ciarán has asked for the gable to move 1.2 m east so the yard keeps a turning circle. Rev C is due this week."]},
  {id:"f-consent", title:"Planning consent letter template.pdf", kind:"pdf", folder:"planning", owner:"me", access:"company", ago:60 * 24 * 20, size:"96 KB", pages:2,
   body:["The letter a farmer signs so the office can prepare and lodge a planning application and deal with the planning office for them.",
     "It sets out who puts up the site notice, who places the newspaper notice and who pays the council fee."]},
  {id:"f-kelly-receipt", title:"Kelly planning lodgement receipt 26-0418.pdf", kind:"pdf", folder:"planning", owner:"uploaded", access:"records", ago:60 * 24 * 33, size:"140 KB", pages:1,
   body:["Receipt for Paddy Kelly's application for a cattle shed and dungstead at Kilchreest, reference 26/0418. A decision is still to come."]},
  {id:"f-signed-cunningham", title:"Brendan Cunningham annual advisory agreement 2027 (signed).pdf", kind:"pdf", folder:"signed", owner:"signed", access:"records", ago:60 * 24 * 5, size:"180 KB", pages:2,
   body:["Annual advisory agreement for 2027 between David Tarpey Agricultural Advisory and Brendan Cunningham, Craughwell Stud Farm. Signed by Brendan Cunningham and David Tarpey."]},
  {id:"f-signed-eoin", title:"Eoin Kilkelly contract variation (signed).pdf", kind:"pdf", folder:"signed", owner:"signed", access:"records", ago:60 * 24 * 11, size:"96 KB", pages:2,
   body:["Variation to Eoin Kilkelly's contract covering Connemara and the Clifden area from 1 January 2027. Signed by Eoin Kilkelly and David Tarpey."]},
  {id:"f-signed-quinn", title:"Quinn Drafting services agreement 2027 (signed).pdf", kind:"pdf", folder:"signed", owner:"signed", access:"records", ago:60 * 24 * 17, size:"151 KB", pages:2,
   body:["Drafting services agreement for 2027 between Quinn Drafting and David Tarpey Agricultural Advisory. Signed by Tom Quinn and David Tarpey.",
     "€380 a standard drawing set, €90 a revision after the second, drawings within ten working days of the brief."]},
  {id:"d-tpl-visit", title:"Farm visit report", kind:"page", folder:"templates", owner:"ciaran", access:"company", ago:60 * 24 * 34, shared:true},
  {id:"d-tpl-quote", title:"Fee quote template", kind:"page", folder:"templates", owner:"me", access:"company", ago:60 * 24 * 41},
  {id:"d-tpl-costing", title:"Job costing sheet", kind:"sheet", folder:"templates", owner:"me", access:"company", ago:60 * 24 * 48},
  {id:"b-fees-25", title:"Fee schedule 2025", kind:"sheet", folder:"accounts", owner:"me", access:"company", ago:60 * 24 * 9, binned:true},
  {id:"b-xmas", title:"Christmas closing hours, draft", kind:"page", folder:"", owner:"aine", access:"company", ago:60 * 24 * 3, binned:true, shared:true}
];

/* Page contents. Each block: [type, text, checked]. Types: h1 h2 h3 p bullet number todo quote callout divider */
export const CANVAS_PAGES = {
  "d-call-log": [
    ["callout","Every call gets logged, even a quick one. If it isn't in the log, the farmer's advisor can't see it and nobody can call them back."],
    ["h2","While you're on the phone"],
    ["number","Find the farmer by name or herd number. If they're new, open a new farmer record."],
    ["number","Write what they want in one line, in their words."],
    ["number","Set the urgency. High if there's a scheme or planning date this month."],
    ["number","Agree a callback time and tell them who will ring."],
    ["h2","After the call"],
    ["todo","Assign it to the farmer's advisor, or to Ciarán if theirs is out on visits", false],
    ["todo","Link it to an open job if there is one", false],
    ["todo","File anything they send to their Drive folder", false],
    ["h2","Callbacks"],
    ["p","A callback is a promise. If the advisor can't make it, tell Áine before the time passes so it can go to someone else."],
    ["divider"],
    ["p","Last reviewed by Áine Coen, November 2026."]
  ],
  "d-fahy-plan": [
    ["callout","John wants planning and TAMS for a four-bay slatted shed with a lie-back, lodged before the spring."],
    ["h2","Where it stands"],
    ["p","He rang Áine on Friday. The site is beside the old hay barn at Ballymore. He has the old folio map at home."],
    ["h2","Next steps"],
    ["todo","Planning consultation at Ballymore with David", false],
    ["todo","Brief Quinn Drafting once the site is agreed", false],
    ["todo","Send the fee quote for planning and TAMS", false],
    ["todo","Collect two supplier quotes for the TAMS application", false],
    ["h2","Contacts"],
    ["bullet","John Fahy, mobile. Mornings suit him best."],
    ["quote","I'd like to have it lodged before the spring. John, on the phone to Áine."]
  ],
  "d-oconnell": [
    ["callout","The tranche closes this week. Quote 2 is the only thing missing."],
    ["h2","Application J-1962"],
    ["p","Low emission slurry spreader for Kilmore Farm. Orla has the application drafted and quote 1 filed."],
    ["h2","Office checklist"],
    ["todo","Quote 1 from Burren Agri Sales, Gort", true],
    ["todo","Quote 2 from a second dealer", false],
    ["todo","Herd number and BISS details confirmed", true],
    ["todo","Application checked by David before lodging", false],
    ["p","This is the office's own checklist for this job, not the scheme's terms. Check the current scheme documents before lodging."]
  ],
  "d-pricing": [
    ["p","Notes for the 2027 fee schedule. Not shared yet."],
    ["h2","What the numbers say"],
    ["p","Patrick Burke's ACRES job: €600 fee, two return trips to Ballinaboy, 500 km and about four hours of Eoin's time. Estimated contribution €150, about 25%."],
    ["h2","Options"],
    ["bullet","A travel band for farms more than 100 km from Gort"],
    ["bullet","Group Connemara visits onto set days so one trip covers three farms"],
    ["bullet","Leave fees as they are and accept the thin jobs for the sake of the area"],
    ["h2","To decide"],
    ["todo","Talk to Eoin about set Connemara days", false],
    ["todo","Decide before the 2027 agreements go out", false]
  ],
  "d-onboarding": [
    ["p","What a new advisor needs in their first week, in the order they need it."],
    ["h2","Day one"],
    ["todo","Laptop, phone and Pulse sign-in", false],
    ["todo","Read the call logging page with Áine", false],
    ["todo","Shadow Ciarán on two farm visits", false],
    ["h2","By Friday"],
    ["todo","First farm visit on their own, checked by a senior advisor", false],
    ["todo","Mileage sheet set up with Bríd", false]
  ],
  "d-tpl-quote": [
    ["h2","Scope"],
    ["p","What we will do, step by step."],
    ["h2","Fee"],
    ["p","The fee, VAT and when each part is invoiced."],
    ["h2","What we need from you"],
    ["p","Documents, maps and dates."],
    ["h2","Terms"],
    ["p","Valid for 30 days. Council or third-party fees are extra."]
  ],
  "d-tpl-visit": [
    ["p","Fill this in on the farm or straight after. Photos go in the farmer's folder."],
    ["h2","Farm"],
    ["bullet","Farmer, townland and herd number"],
    ["bullet","Who was there"],
    ["h2","What we looked at"],
    ["bullet","Parcels, buildings or records checked"],
    ["bullet","Anything that changed since the last visit"],
    ["h2","Next steps"],
    ["todo","", false]
  ],
  "b-xmas": [
    ["p","The office closes at 1pm on 23 Dec and reopens on 29 Dec. Phones are checked once a day in between."]
  ],
  "t-meeting": [
    ["p","Date, time and who was there."],
    ["h2","Decisions"],
    ["bullet",""],
    ["h2","Actions"],
    ["todo","", false]
  ]
};

/* Sheets. rows: first row first; strings starting with = are formulas.
   fmt: per-column number format (eur | pct). bold: 1-based rows drawn bold. */
export const CANVAS_SHEETS = {
  "d-acres-batch": [
    {name:"Batch", widths:{A:190, B:150}, fmt:{C:"eur", D:"eur", E:"eur"}, bold:[1, 13],
     rows:[
       ["Farmer","Advisor","Fee","VAT","Total"],
       ["Tom Joyce","Orla Mannion","450","=C2*0.23","=C2+D2"],
       ["Noel Quinlan","Ciarán Hynes","450","=C3*0.23","=C3+D3"],
       ["Margaret Kearney","Orla Mannion","420","=C4*0.23","=C4+D4"],
       ["Declan Hession","Ciarán Hynes","520","=C5*0.23","=C5+D5"],
       ["Siobhán McInerney","Orla Mannion","680","=C6*0.23","=C6+D6"],
       ["Pat Griffin","Ciarán Hynes","450","=C7*0.23","=C7+D7"],
       ["Gerard Keane","Orla Mannion","560","=C8*0.23","=C8+D8"],
       ["Martin Connolly","Orla Mannion","450","=C9*0.23","=C9+D9"],
       ["Kathleen Murphy","Ciarán Hynes","680","=C10*0.23","=C10+D10"],
       ["Seán Flaherty","Orla Mannion","420","=C11*0.23","=C11+D11"],
       [],
       ["Batch total","","=SUM(C2:C11)","=SUM(D2:D11)","=SUM(E2:E11)"]
     ]},
    {name:"Held back", widths:{A:190, C:240}, fmt:{B:"eur"}, bold:[1],
     rows:[
       ["Farmer","Fee","Why"],
       ["Bernie Hehir","420","Review not signed"],
       ["Michael Donohue","450","Invoiced already, SI-10431"]
     ]}
  ],
  "d-burke": [
    {name:"Costing", widths:{A:220}, fmt:{B:"eur", D:"eur"}, bold:[1, 7],
     rows:[
       ["Line","Rate","Qty","Total"],
       ["Fee, ACRES plan and scorecard","600","1","=B2*C2"],
       ["Eoin's time, two visits, hours","-50","3","=B3*C3"],
       ["Eoin's time, write-up, hours","-50","1","=B4*C4"],
       ["Mileage, km","-0.5","500","=B5*C5"],
       [],
       ["Estimated contribution","","","=SUM(D2:D5)"]
     ]}
  ],
  "d-mileage": [
    {name:"November", widths:{A:130, B:250}, fmt:{E:"eur"}, bold:[1, 9],
     rows:[
       ["Advisor","Route","Job","Km","Claim"],
       ["Eoin Kilkelly","Gort to Roundstone and Ballyconneely","J-1916","372","=D2*0.5"],
       ["Orla Mannion","Kilmore and Crusheen","J-1962","122","=D3*0.5"],
       ["Ciarán Hynes","Tubber and Peterswell","J-1931","34","=D4*0.5"],
       ["Ciarán Hynes","Kilchreest","J-1888","44","=D5*0.5"],
       ["Orla Mannion","Doorus and Dungory","","62","=D6*0.5"],
       ["Eoin Kilkelly","Labane","J-1969","24","=D7*0.5"],
       [],
       ["Total","","","=SUM(D2:D7)","=SUM(E2:E7)"]
     ]}
  ],
  "d-fees": [
    {name:"2027", widths:{A:240}, fmt:{B:"eur", C:"eur"}, bold:[1],
     rows:[
       ["Service","2026","2027 draft"],
       ["Annual advisory, BISS and Eco-Scheme","450","470"],
       ["Annual advisory with ACRES","520","545"],
       ["Dairy annual advisory","680","700"],
       ["TAMS application","650","650"],
       ["Planning, farm building","1450","1450"],
       ["Farm accounts","480","495"]
     ]}
  ],
  "d-tpl-costing": [
    {name:"Costing", widths:{A:210}, fmt:{B:"eur", D:"eur"}, bold:[1, 7],
     rows:[
       ["Line","Rate","Qty","Total"],
       ["Fee","0","1","=B2*C2"],
       ["Advisor time, hours","-50","0","=B3*C3"],
       ["Mileage, km","-0.5","0","=B4*C4"],
       ["Other costs","0","1","=B5*C5"],
       [],
       ["Contribution","","","=SUM(D2:D5)"]
     ]}
  ],
  "b-fees-25": [
    {name:"2025", widths:{A:240}, fmt:{B:"eur"}, bold:[1],
     rows:[["Service","Fee"],["Annual advisory, BISS and Eco-Scheme","430"],["TAMS application","620"]]}
  ]
};

/* Trackers and pipelines. who: a key of CANVAS_PEOPLE. value: euro, pipelines only. */
export const CANVAS_BOARDS = {
  "d-biss": {view:"table",
    columns:[{id:"todo", name:"Gathering documents"},{id:"doing", name:"With David to review"},{id:"done", name:"Lodged"}],
    cards:[
      {id:"b1", title:"John Fahy: parcel changes to note", col:"todo", who:"ciaran", due:"This week", tag:"Medium"},
      {id:"b2", title:"Mary O'Connell: lease for rented land", col:"todo", who:"orla", due:"This week", tag:"High"},
      {id:"b3", title:"Anne Ward: lease and bank details", col:"todo", who:"orla", due:"Next week", tag:"Medium"},
      {id:"b4", title:"Brendan Cunningham: parcels and lease", col:"todo", who:"orla", due:"Next week", tag:"Medium"},
      {id:"b5", title:"Eileen Walsh: herd number to confirm", col:"todo", who:"eoin", due:"Fri", tag:"Medium"},
      {id:"b6", title:"Paddy Kelly", col:"doing", who:"me", due:"Review", tag:"High"},
      {id:"b7", title:"Liam Dolan", col:"doing", who:"me", due:"Review", tag:"High"},
      {id:"b8", title:"Tommy Greally", col:"doing", who:"me", due:"Review", tag:"High"},
      {id:"b9", title:"Colm King", col:"done", who:"eoin", due:"Lodged", tag:"Low"},
      {id:"b10", title:"Máirtín Ó Conghaile", col:"done", who:"eoin", due:"Lodged", tag:"Low"}
    ]},
  "d-debtors": {view:"table",
    columns:[{id:"todo", name:"To chase"},{id:"doing", name:"Promised"},{id:"done", name:"Paid"}],
    cards:[
      {id:"m1", title:"Eileen Walsh, SI-10411, €295.20, 95 days", col:"todo", who:"eoin", due:"Promise passed", tag:"High"},
      {id:"m2", title:"Liam Dolan, SI-10422, €590.40, 41 days", col:"todo", who:"brid", due:"Reminder sent", tag:"Medium"},
      {id:"m3", title:"Paddy Kelly, SI-10418, €799.50, 74 days", col:"doing", who:"brid", due:"After planning decision", tag:"Medium"},
      {id:"m4", title:"Patrick Burke, SI-10409, €738", col:"done", who:"brid", due:"Paid by card", tag:"Low"}
    ]},
  "d-pipeline": {view:"board",
    columns:[{id:"new", name:"New"},{id:"quoted", name:"Quoted"},{id:"talks", name:"Agreed"},{id:"won", name:"Started"}],
    cards:[
      {id:"p1", title:"Ger Moloney, Feakle: TAMS", col:"new", who:"ciaran", due:"Callback today", value:650},
      {id:"p2", title:"Siobhán McInerney: rented parcels", col:"new", who:"orla", due:"Covered by contract", value:0},
      {id:"p3", title:"John Fahy: shed planning and TAMS", col:"quoted", who:"me", due:"Consultation booked", value:2100},
      {id:"p4", title:"Tommy Greally: parlour upgrade TAMS", col:"talks", who:"eoin", due:"Quotes to come", value:650},
      {id:"p5", title:"Anne Ward: succession planning", col:"won", who:"orla", due:"Meeting this week", value:900},
      {id:"p6", title:"Declan Hession: shed extension", col:"won", who:"ciaran", due:"Planning pack", value:1450}
    ]}
};

/* The template gallery. from: a seeded doc whose contents the template copies. */
export const CANVAS_TEMPLATES = [
  {id:"t-page", kind:"page", title:"Blank page", sub:"Write anything. Type / for blocks", blank:true},
  {id:"t-sheet", kind:"sheet", title:"Blank sheet", sub:"Formulas, totals, tabs", blank:true},
  {id:"t-tracker", kind:"tracker", title:"Blank tracker", sub:"Table and board views", blank:true},
  {id:"t-pipeline", kind:"pipeline", title:"Blank pipeline", sub:"Stages you drag cards through", blank:true},
  {id:"t-meeting", kind:"page", title:"Meeting notes", sub:"Who was there, decisions, actions", from:"t-meeting"},
  {id:"t-quote", kind:"page", title:"Fee quote", sub:"Scope, fee, what we need, terms", from:"d-tpl-quote"},
  {id:"t-visit", kind:"page", title:"Farm visit report", sub:"Farm, what we looked at, next steps", from:"d-tpl-visit"},
  {id:"t-costing", kind:"sheet", title:"Job costing", sub:"Fee, time, mileage and contribution", from:"d-tpl-costing"},
  {id:"t-mileage", kind:"sheet", title:"Mileage sheet", sub:"Route, job, km and claim", from:"d-mileage"},
  {id:"t-tracker-biss", kind:"tracker", title:"Scheme readiness tracker", sub:"Farmers, owners, status", from:"d-biss"},
  {id:"t-sales", kind:"pipeline", title:"New work pipeline", sub:"New to started, with fees", from:"d-pipeline"},
  {id:"t-onboard", kind:"page", title:"Staff onboarding", sub:"The first week, step by step", from:"d-onboarding"}
];
