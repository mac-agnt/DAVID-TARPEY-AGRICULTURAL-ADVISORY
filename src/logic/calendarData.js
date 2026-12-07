/* Seed data for Work › Calendar. Re-skin per client like data.js.
   Days are relative, so the demo always opens on a full week:
   - series: repeat on ISO weekdays (1 = Monday ... 7 = Sunday)
   - events: day = days from this week's Monday (negative = earlier weeks)
   - tasks: due = days from today
   Farm visits match the visit seed in logic/agri/seed.ts. Everything here is fictional. */

/* "me" is whoever is signed in: David, the principal. The code reads "me" for the owner's own diary.
   Staff keys match the staff ids in logic/agri/seed.ts. */
export const CAL_PEOPLE = {
  me:     {name:"David Tarpey", initials:"DT", tint:"var(--accent)"},
  david:  {name:"David Tarpey", initials:"DT", tint:"var(--accent)"},
  aine:   {name:"Áine Coen", initials:"ÁC", tint:"#c8b4f0"},
  brid:   {name:"Bríd Moran", initials:"BM", tint:"#e6c78a"},
  ciaran: {name:"Ciarán Hynes", initials:"CH", tint:"#9fd6f0"},
  orla:   {name:"Orla Mannion", initials:"OM", tint:"#e2a08c"},
  eoin:   {name:"Eoin Kilkelly", initials:"EK", tint:"#a8e0c0"},
  quinn:  {name:"Tom Quinn", initials:"TQ", tint:"#f0c48a"},
  fahy:   {name:"John Fahy", initials:"JF", tint:"#d8c8a8"}
};

/* kind: meeting | call | routine (an agent runs it) | focus (time blocked for work) */
export const CAL_SERIES = [
  {id:"s-guardian", title:"Deadline scan", kind:"routine", days:[1,2,3,4,5], start:"06:40", end:"07:00",
   agent:"Deadline Guardian", note:"Checks every open scheme and planning job against its closing date and flags anything still missing a document."},
  {id:"s-brief", title:"Morning briefing", kind:"routine", days:[1,2,3,4,5], start:"07:00", end:"07:30",
   agent:"Briefing Agent", note:"Reads the phone log, AgFood deadlines, Sage and the visit diary overnight and posts what needs David to Home."},
  {id:"s-report", title:"Weekly practice report", kind:"routine", days:[1], start:"07:30", end:"08:00",
   agent:"Practice Analyst", note:"Time, fees and travel by job and area from last week, on one page for David."},
  {id:"s-office", title:"Weekly office meeting", kind:"meeting", days:[1], start:"08:30", end:"09:15",
   who:["me","aine","brid","ciaran","orla","eoin"], place:"Gort office"},
  {id:"s-callbacks", title:"Callback sweep", kind:"routine", days:[1,2,3,4,5], start:"09:15", end:"09:30",
   agent:"Client Desk Assistant", note:"Lists the callbacks due today and any that slipped yesterday, with who has each one."},
  {id:"s-review-tue", title:"Application review", kind:"focus", days:[2], start:"16:00", end:"17:30", who:["me"]},
  {id:"s-review-thu", title:"Application review", kind:"focus", days:[4], start:"16:30", end:"17:30", who:["me"]},
  {id:"s-debtors", title:"Debtors review with Bríd", kind:"meeting", days:[3], start:"12:00", end:"12:30",
   who:["me","brid"], place:"Gort office"},
  {id:"s-billing", title:"Billing run", kind:"routine", days:[5], start:"12:00", end:"12:30",
   agent:"Billing Assistant", note:"Gathers finished jobs and milestones ready to bill and drafts the Sage invoices for Bríd to check."},
  {id:"s-mileage", title:"Mileage import", kind:"routine", days:[5], start:"15:00", end:"15:20",
   agent:"Billing Assistant", note:"Reads the week's mileage sheet from Excel and matches each claim to a visit in the diary."}
];

export const CAL_EVENTS = [
  {day:-6, title:"Hession drawings with Tom Quinn", kind:"meeting", start:"11:00", end:"12:00", who:["me","ciaran","quinn"], place:"Gort office"},
  {day:-4, title:"ACRES scorecard catch-up", kind:"call", start:"10:00", end:"10:45", who:["me","ciaran","orla"], meet:true},
  {day:-3, title:"Sage month-end with Bríd", kind:"meeting", start:"15:00", end:"16:00", who:["me","brid"], place:"Gort office"},

  {day:0, title:"Farm visit, Labane Dairy", kind:"meeting", start:"09:30", end:"11:00", who:["eoin"], place:"Labane, Ardrahan"},
  {day:0, title:"Site visit, Tubber Road Farm", kind:"meeting", start:"10:00", end:"11:30", who:["ciaran"], place:"Tubber, Gort"},
  {day:0, title:"O'Connell TAMS check with Orla", kind:"call", start:"12:00", end:"12:20", who:["me","orla"], meet:true},
  {day:0, title:"Hession planning pack sign-off", kind:"focus", start:"15:00", end:"16:00", who:["me","ciaran"], place:"Gort office"},

  {day:1, title:"Farm visit, Kilmore Farm", kind:"meeting", start:"09:30", end:"10:45", who:["orla"], place:"Kilmore, Ardrahan"},
  {day:1, title:"Farm visit, Ballyconneely", kind:"meeting", start:"11:00", end:"12:00", who:["eoin"], place:"Ballyconneely"},
  {day:1, title:"Call Tom Quinn about the Hession gable", kind:"call", start:"11:30", end:"11:45", who:["me","quinn"]},
  {day:1, title:"Farm walk, Crusheen Dairy", kind:"meeting", start:"13:00", end:"14:30", who:["orla"], place:"Crusheen, Co. Clare"},

  {day:2, title:"Accounts sign-off, Quin Abbey Farm", kind:"meeting", start:"10:00", end:"11:00", who:["orla"], place:"Quin, Co. Clare"},
  {day:2, title:"Farm visit, Kilchreest Farm", kind:"meeting", start:"14:00", end:"15:00", who:["ciaran"], place:"Kilchreest, Loughrea"},
  {day:2, title:"Remote farm pricing", kind:"focus", start:"15:30", end:"16:30", who:["me"], place:"Gort office"},

  {day:3, title:"Commonage map check, Roundstone", kind:"meeting", start:"10:30", end:"12:00", who:["eoin"], place:"Roundstone"},
  {day:3, title:"BISS land review, Kiltullagh", kind:"meeting", start:"11:00", end:"12:00", who:["ciaran"], place:"Kiltullagh, Athenry"},
  {day:3, title:"Succession meeting, Bullaun Dairy", kind:"meeting", start:"15:00", end:"16:30", who:["me","orla"], place:"Bullaun, Loughrea"},

  {day:4, title:"Lodge O'Connell TAMS application", kind:"focus", start:"09:00", end:"09:45", who:["me","orla"], place:"Gort office"},
  {day:4, title:"Scorecard follow-up, Doorus Farm", kind:"meeting", start:"10:00", end:"11:00", who:["orla"], place:"Doorus, Kinvara"},
  {day:4, title:"Herd number check, Moyard Farm", kind:"meeting", start:"11:30", end:"12:30", who:["eoin"], place:"Moyard"},

  {day:8, title:"Planning consultation, John Fahy", kind:"meeting", start:"10:00", end:"11:30", who:["me","ciaran","fahy"], place:"Ballymore, Craughwell"},
  {day:9, title:"Advisor training day: nitrates records", kind:"meeting", start:"10:00", end:"16:00", who:["ciaran","orla","eoin"], place:"Loughrea"},
  {day:10, title:"Annual agreements for 2027", kind:"focus", start:"10:00", end:"11:00", who:["me","aine"], place:"Gort office"},
  {day:11, title:"Christmas closing hours sign-off", kind:"call", start:"11:00", end:"11:30", who:["me","aine"], meet:true}
];

/* All-day checklists on the given weekdays. The first one is already ticked on past days. */
export const CAL_CHECKLISTS = [
  {title:"Callback list cleared", days:[1,2,3,4,5]},
  {title:"Scheme deadlines checked", days:[1,3,5]},
  {title:"Drive filing up to date", days:[5]}
];

/* Up next. leverage: 1 to 5, how much finishing it moves the business. mins: how long it takes. */
export const CAL_TASKS = [
  {title:"Reassign Tom Joyce's callback", due:-1, leverage:5, priority:"High", mins:10},
  {title:"Get Mary O'Connell's second spreader quote", due:0, leverage:5, priority:"High", mins:15},
  {title:"Approve Eoin's Connemara mileage, €186", due:0, leverage:3, priority:"Medium", mins:5},
  {title:"Call Eileen Walsh about SI-10411", due:0, leverage:4, priority:"High", mins:15},
  {title:"Send the ACRES 2026 billing batch to Sage", due:1, leverage:5, priority:"High", mins:30},
  {title:"Sign off Bernie Hehir's ACRES review", due:1, leverage:4, priority:"High", mins:20},
  {title:"Approve Ciarán's A1 print costs, €38.50", due:1, leverage:2, priority:"Low", mins:5},
  {title:"Chase the Hession site notice photo", due:2, leverage:4, priority:"Medium", mins:15},
  {title:"Sign off Gerard Keane's farm accounts", due:2, leverage:3, priority:"Medium", mins:30},
  {title:"Review pricing for farms beyond Clifden", due:2, leverage:4, priority:"Medium", mins:45},
  {title:"Sign off November mileage sheet", due:-4, leverage:3, priority:"Medium", mins:20},
  {title:"Draft the 2027 annual advisory agreement", due:4, leverage:3, priority:"Medium", mins:60},
  {title:"BISS 2027 readiness review", due:5, leverage:4, priority:"Medium", mins:60},
  {title:"Update the call logging page", due:9, leverage:2, priority:"Low", mins:30}
];
