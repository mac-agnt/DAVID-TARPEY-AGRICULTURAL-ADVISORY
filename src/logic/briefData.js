/* Seed data for Home › Brief, the owner's morning brief. Re-skin per client like data.js.
   The shape is fixed (CLAUDE.md, "Brief"): change the words, never the sections.

   Text tokens keep the demo reading as this morning, whatever day it is opened:
     {today}   this weekday, e.g. "Tuesday"
     {in:N}    the weekday N days from today, e.g. {in:2} on a Tuesday is "Thursday"
     {owner}   the owner's first name (the Home greeting name)
   Sources are keys of BRIEF_SOURCES. Every line names one.
   Every farmer, figure and deadline is fictional and matches logic/agri/seed.ts. */

/* Every tool the brief read this morning and when it last synced. A source may carry `failed`,
   the reason it did not come through; the demo has none, so the rail reads "Every tool came through".
   The tools are simulated in this demo. */
export const BRIEF_SOURCES = {
  phone:    {name:"Office phone log", abbr:"PH", tint:"#e6c78a", synced:"06:58"},
  email:    {name:"Office email", abbr:"EM", tint:"#f07a9d", synced:"06:59"},
  agfood:   {name:"DAFM AgFood", abbr:"AF", tint:"#5fe0a8", synced:"06:40"},
  sage:     {name:"Sage Accounting", abbr:"SG", tint:"#6ad0f0", synced:"06:55"},
  stripe:   {name:"Stripe", abbr:"ST", tint:"#9fb4ff", synced:"06:55"},
  drive:    {name:"Google Drive", abbr:"GD", tint:"#f0c48a", synced:"06:50"},
  excel:    {name:"Mileage sheet (Excel)", abbr:"XL", tint:"#a8e0c0", synced:"06:45"},
  ros:      {name:"Revenue ROS", abbr:"RO", tint:"#c8b4f0", synced:"06:30"},
  calendar: {name:"Visit diary", abbr:"CA", tint:"#e2a08c", synced:"07:00"},
  pulse:    {name:"Pulse", abbr:"PL", tint:"var(--accent)", synced:"07:00"}
};

export const BRIEF = {
  compiledAt: "07:00",
  readMins: 6,
  /* calm | watch | act: the chip beside the date */
  status: "watch",
  headline: "Mary O'Connell's TAMS application closes {in:4} without its second quote, and Tom Joyce has waited a day for a callback.",

  /* Needs you: at most three, the decisions only the owner can make.
     kind: decision | deadline | overdue | risk.
     Actions: done = mark handled with that label, ask = put the question to Helios on Home,
     open = an Approvals id whose work viewer opens.
     sync ties an item to the rest of Pulse: inbox = an ITEMS key, approval = an Approvals id.
     joined: one fact per tool about the same record. Make one item do this: it is the line that sells. */
  needs: [
    {id:"tams", kind:"deadline", title:"Mary O'Connell's TAMS application is one quote short",
     joined:[["agfood","Tranche closes {in:4}. Application J-1962 is drafted"],
             ["drive","Quote 1 from the Gort dealer is filed. Quote 2 is not"],
             ["phone","Mary rang last week: still waiting on a second dealer"],
             ["calendar","Orla is at Kilmore Farm this week and can collect it"]],
     primary:{label:"Ask Orla to get it", done:"Orla has it"}, secondary:{label:"Ask", ask:"What's missing on Mary O'Connell's TAMS application?"},
     sync:{inbox:"deadline"}},
    {id:"callback", kind:"overdue", title:"Tom Joyce has waited a day for his callback",
     why:"He's selling 12 ha to a neighbour this month and wants to know what happens to his entitlements and ACRES before he signs. Orla has it, but she's out on farm visits most of the week. Ciarán is back in the office this afternoon.",
     sources:["phone","pulse"],
     primary:{label:"Give it to Ciarán", done:"Ciarán has it"}, secondary:{label:"Not today", done:"Moved to {in:1}"},
     sync:{inbox:"callback"}},
    {id:"batch", kind:"decision", title:"Ten ACRES 2026 jobs are ready to bill",
     why:"All ten are lodged and signed off: €5,080 before VAT. Bernie Hehir's is held back until her review is signed, and Michael Donohue's went out twelve days ago.",
     sources:["pulse","sage","agfood"],
     primary:{label:"Send to Sage", done:"Batch sent to Sage"}, secondary:{label:"Ask", ask:"Which ACRES jobs are ready to bill?"},
     sync:{inbox:"batch"}}
  ],

  /* Everything else that happened, one area each, always in this order:
     inbox | messages | money | customers | operations. Reword titles and summaries; keep the ids.
     summary: the gist in one or two sentences. numbers: optional, what moved off its normal
     (tone up = good, down = bad; spark = recent shape, oldest first, 0 to 1).
     items: what happened, explained. Each has who (a person, company or system), at (when),
     tag [label, tone], title, text (what happened), note (why it matters, or what Pulse did),
     source, and at most one action. person = a key in calendarData.js CAL_PEOPLE for the avatar,
     otherwise initials + tint, otherwise the source's own badge.
     tone: ok | warn | bad | accent | neutral */
  areas: [
    {id:"inbox", title:"Inbox", tab:"Inbox", sources:["email","ros"],
     summary:"34 emails since yesterday evening. Four are worth your time and one needs a reply today. Pulse filed the rest.",
     footer:"30 others filed: 14 farm newsletters and offers, 9 Department circulars and 7 internal threads.",
     items:[
       {id:"e-mcinerney", who:"Siobhán McInerney", org:"Crusheen Dairy", initials:"SM", tint:"#a8e0c0", at:"21:40", tag:["Needs reply","warn"],
        title:"Two rented parcels for 2027",
        text:"She has taken 6 ha from a neighbour on an eleven-month letting and asks what we need from her before the BISS application.",
        note:"Nobody has it yet. Orla walks her farm this week, so she can collect the letting agreement then.",
        action:{label:"Give to Orla", done:"Given to Orla"}, source:"email"},
       {id:"e-quinn", who:"Tom Quinn", org:"Quinn Drafting", person:"quinn", at:"18:20", tag:["FYI","neutral"],
        title:"Hession gable revision on the way",
        text:"Revised elevations for Declan Hession's slatted shed by {in:2}, with the gable moved the way Ciarán asked.",
        note:"Planning job J-1931 still needs the newspaper notice and the site notice photo.",
        action:{label:"Tell Ciarán", done:"Ciarán told"}, source:"email"},
       {id:"e-council", who:"Planning office", org:"Galway County Council", initials:"GC", tint:"#9fd6f0", at:"17:05", tag:["FYI","neutral"],
        title:"No decision yet on Paddy Kelly's shed",
        text:"The weekly list shows application 26/0418 for the cattle shed and dungstead still under consideration.",
        note:"Paddy rang asking the same. Ciarán has his callback at 15:00 today.", source:"email"},
       {id:"e-training", who:"West Advisory Network", initials:"WA", tint:"#c8b4f0", at:"16:30", tag:["FYI","neutral"],
        title:"Training day confirmed",
        text:"The nitrates records day in Loughrea is confirmed for {in:9} week. Ciarán, Orla and Eoin are booked.",
        source:"email"},
       {id:"e-ros", who:"Revenue ROS", initials:"RO", tint:"#c8b4f0", at:"06:12", tag:["FYI","neutral"],
        title:"VAT return acknowledged",
        text:"The return Bríd filed on Friday is processed. Nothing more to pay.", source:"ros"}
     ]},

    {id:"messages", title:"Calls and walk-ins", tab:"Calls", sources:["phone"],
     summary:"Three calls and a walk-in logged since Friday. Two callbacks are due today with nobody on them, and a new farmer wants TAMS help in this tranche.",
     items:[
       {id:"c-moloney", who:"Ger Moloney", org:"Feakle, new caller", initials:"GM", tint:"#e2a08c", at:"Yesterday", tag:["New caller","accent"],
        title:"TAMS help for a sheep handling unit",
        text:"Not a client yet. He farms 40 ha near Feakle, heard about us from Pat Griffin and wants to apply in the current tranche.",
        note:"Callback promised by 16:00 today and nobody has it yet.",
        action:{label:"Give to Ciarán", done:"Ciarán has it"}, source:"phone"},
       {id:"c-hehir", who:"Bernie Hehir", org:"Ruan Farm", initials:"BH", tint:"#f0c48a", at:"Yesterday", tag:["Needs someone","warn"],
        title:"Department letter about an inspection",
        text:"She dropped in a letter about a land eligibility inspection and wants someone to go through it with her this week.",
        note:"Áine scanned it to her Drive folder. Callback due at 14:00 today.",
        action:{label:"Assign Ciarán", done:"Ciarán has it"}, source:"phone"},
       {id:"c-kelly", who:"Paddy Kelly", org:"Kilchreest Farm", initials:"PK", tint:"#9fd6f0", at:"Yesterday", tag:["Callback 15:00","neutral"],
        title:"Any word from the council on the shed?",
        text:"He wants an update on the planning decision and whether the TAMS application can start.",
        note:"Ciarán has it, and he's out to Paddy's farm this week too.", source:"phone"},
       {id:"c-king", who:"Colm King", org:"Ballyconneely Farm", initials:"CK", tint:"#a8e0c0", at:"Fri 18:05", tag:["Done","ok"],
        title:"Asked if his BISS went in",
        text:"Eoin confirmed it was lodged and sent him the AgFood acknowledgement.", source:"phone"}
     ]},

    {id:"money", title:"Money", tab:"Money", sources:["sage","stripe"],
     summary:"Nothing came in overnight. €1,685 is overdue across three farmers, and Eileen Walsh's promised payment date has passed.",
     numbers:[
       {label:"Overdue debt", value:"€1,685", delta:"3 farmers", tone:"down", note:"the oldest is 95 days", source:"sage",
        spark:[.3,.34,.32,.4,.46,.5,.56,.62,.7]},
       {label:"Ready to bill", value:"€5,080", delta:"10 jobs", tone:"up", note:"the ACRES 2026 batch", source:"pulse",
        spark:[.2,.26,.3,.38,.46,.55,.64,.78,.9]}
     ],
     items:[
       {id:"m-walsh", who:"Eileen Walsh", org:"Moyard Farm", initials:"EW", tint:"#e2a08c", at:"95 days", tag:["Promise passed","warn"],
        title:"SI-10411, €295.20",
        text:"For nitrates records advice. Bríd spoke to her last month: cash was tight until the ACRES payment, and she said she'd pay by last week. Nothing has come in.",
        note:"Eoin is her advisor and is at Moyard this week. A word from him may land better than another reminder.",
        action:{label:"Ask Eoin to raise it", done:"Eoin asked"}, source:"sage"},
       {id:"m-kelly", who:"Paddy Kelly", org:"Kilchreest Farm", initials:"PK", tint:"#9fd6f0", at:"74 days", tag:["Promised","neutral"],
        title:"SI-10418, €799.50",
        text:"For the survey and drawings on his cattle shed. He told Bríd he'll pay when the planning decision comes, and promised it within the week.",
        note:"The council hasn't decided yet, so leave this one until it does.", source:"sage"},
       {id:"m-dolan", who:"Liam Dolan", org:"Kiltullagh Tillage", initials:"LD", tint:"#c8b4f0", at:"41 days", tag:["Chased","neutral"],
        title:"SI-10422, €590.40",
        text:"Farm accounts for 2025/26. Bríd sent a reminder with the Stripe payment link ten days ago.",
        action:{label:"Who owes us", ask:"Who owes us money?"}, source:"sage"},
       {id:"m-burke", who:"Patrick Burke", org:"Connemara Farm", initials:"PB", tint:"#f0c48a", at:"Paid", tag:["Thin margin","warn"],
        title:"The Connemara ACRES job made about €150",
        text:"The €600 fee came in through Stripe, but two return trips to Ballinaboy took 500 km and four hours of Eoin's time. Estimated contribution is €150, about 25%.",
        note:"Practice Analyst suggests a travel band for farms beyond Clifden before the 2027 agreements go out.",
        action:{label:"Ask", ask:"Are remote farms worth what we charge?"}, source:"stripe"}
     ]},

    {id:"customers", title:"Farmers and schemes", tab:"Farmers", sources:["agfood","pulse","phone"],
     summary:"BISS 2027 has twelve farmers in the demo campaign: two lodged, three waiting on your review and seven still gathering documents. It closes in three weeks.",
     numbers:[
       {label:"BISS ready or lodged", value:"5 of 12", delta:"+2 this week", tone:"up", note:"closes in 3 weeks", source:"agfood",
        spark:[.1,.14,.2,.24,.28,.32,.36,.4,.42]},
       {label:"Open requests", value:"8", delta:"4 unassigned", tone:"down", note:"calls, emails and walk-ins", source:"phone",
        spark:[.4,.36,.44,.5,.46,.52,.6,.66,.72]}
     ],
     items:[
       {id:"s-review", who:"BISS 2027", at:"Yesterday", tag:["Your review","warn"],
        title:"Three applications waiting on your sign-off",
        text:"Paddy Kelly, Liam Dolan and Tommy Greally. Each has every document on the office checklist and was sent to you for review yesterday.",
        note:"Your review block this week has room for all three.",
        action:{label:"Ask", ask:"Which BISS applications are waiting on my review?"}, source:"pulse"},
       {id:"s-lodged", who:"Eoin Kilkelly", person:"eoin", at:"Sat", tag:["Lodged","ok"],
        title:"Two BISS applications lodged",
        text:"Colm King and Máirtín Ó Conghaile are in. Eoin filed the AgFood acknowledgements against both jobs.", source:"agfood"},
       {id:"s-hehir", who:"Bernie Hehir", org:"Ruan Farm", initials:"BH", tint:"#f0c48a", at:"28 days", tag:["Needs sign-off","warn"],
        title:"Her ACRES review was never signed",
        text:"The 2026 plan was lodged, but the review step has no reviewer's sign-off, so it's held out of the billing batch.",
        note:"Once you sign it, it joins the batch at €420.",
        action:{label:"Sign off", done:"Signed off"}, source:"pulse"},
       {id:"s-fahy", who:"John Fahy", org:"Ballymore Farm", person:"fahy", at:"Fri", tag:["New job","accent"],
        title:"Four-bay slatted shed: planning and TAMS",
        text:"He rang Áine about a new cattle shed beside the old hay barn. He wants planning and the TAMS grant, lodged before the spring.",
        note:"Ciarán and you are booked at Ballymore for the planning consultation.", source:"phone"},
       {id:"s-ward", who:"Anne Ward", org:"Bullaun Dairy", initials:"AW", tint:"#c8b4f0", at:"This week", tag:["Booked","ok"],
        title:"Succession meeting with Anne and her son",
        text:"Orla is planning the transfer of the farm over two years and asked you to join the meeting at Bullaun.",
        source:"calendar"}
     ]},

    {id:"operations", title:"Visits and jobs", tab:"Visits", sources:["calendar","excel","drive"],
     summary:"Twelve farm visits this week across Gort, Loughrea, Kinvara, Ennis and Connemara. Eoin's Connemara mileage is waiting on you, and the Hession planning pack is two documents short.",
     numbers:[
       {label:"Farm visits this week", value:"12", delta:"3 in Connemara", tone:"up", note:"across three advisors", source:"calendar",
        spark:[.5,.56,.5,.62,.58,.66,.6,.7,.74]},
       {label:"Expenses waiting", value:"€285.50", delta:"3 claims", tone:"down", note:"the oldest is six days", source:"excel",
        spark:[.2,.3,.26,.36,.4,.5,.46,.6,.68]}
     ],
     items:[
       {id:"o-mileage", who:"Eoin Kilkelly", person:"eoin", at:"4 days", tag:["Approve","warn"],
        title:"Connemara mileage, €186",
        text:"372 km over the Roundstone and Ballyconneely visits, imported from the mileage sheet.",
        note:"It matches the visits in the diary and is charged to Máirtín Ó Conghaile's BISS job.",
        action:{label:"Approve", done:"Approved"}, sync:{inbox:"expense"}, source:"excel"},
       {id:"o-hession", who:"Declan Hession", org:"Tubber Road Farm", initials:"DH", tint:"#e6c78a", at:"12 days left", tag:["Two missing","warn"],
        title:"Planning pack is two items short",
        text:"The newspaper notice and the site notice photo aren't filed in Drive yet. Drawings rev B came back from Quinn Drafting and the gable needs one more revision.",
        note:"Ciarán is on site at Tubber this morning.",
        action:{label:"Remind Ciarán", done:"Ciarán reminded"}, source:"drive"},
       {id:"o-visits", who:"Visit diary", at:"07:00", tag:["12 visits","neutral"],
        title:"Who is out where this week",
        text:"Ciarán has three around Gort and Loughrea, Orla five around Kinvara and Ennis, and Eoin four, three of them in Connemara.",
        source:"calendar"},
       {id:"o-keane", who:"Gerard Keane", org:"Quin Abbey Farm", initials:"GK", tint:"#9fd6f0", at:"This week", tag:["Ready","ok"],
        title:"Farm accounts ready for sign-off",
        text:"Orla has the 2026 accounts finished and filed in Drive. She meets Gerard at Quin to go through them.",
        source:"drive"}
     ]}
  ],

  /* who = a person key in calendarData.js (CAL_PEOPLE). state: in | free | out | stretched */
  team: {
    summary: "Ciarán and Eoin are on farm visits this morning. Áine has the phones.",
    people: [
      {who:"orla", state:"stretched", note:"Five farm visits this week. Tom Joyce's callback is still with her."},
      {who:"ciaran", state:"free", note:"Back in the office this afternoon. Could take Tom Joyce."},
      {who:"eoin", state:"out", note:"Three Connemara visits this week."},
      {who:"aine", state:"in", note:"On the phones. Four new requests need an owner."},
      {who:"brid", state:"in", note:"Ready to check the ACRES batch in Sage."}
    ]
  },

  /* Agents overnight: id = an agent in AGENT_DEFS (data.js), mins = work it saved */
  agents: [
    {id:"guardian", did:"Checked every open scheme and planning job against its closing date and flagged Mary O'Connell's missing quote.", mins:25},
    {id:"desk", did:"Found Tom Joyce's callback overdue and lined up Ciarán, who is free this afternoon.", mins:15},
    {id:"billing", did:"Gathered ten ACRES jobs for the annual batch and held back Bernie Hehir's until it's signed.", mins:35},
    {id:"analyst", did:"Costed the Patrick Burke job: about €150 contribution on a €600 fee.", mins:20},
    {id:"briefing", did:"Read the phone log, Sage, AgFood and the visit diary and wrote this brief.", mins:15}
  ],

  clear: ["Sage", "Stripe payments", "Drive filing", "AgFood acknowledgements", "every connection"],

  /* The voice note. Written for the ear: numbers the way people say them.
     target = a needs id, an area id, or headline | coming | agents | clear.
     {coming} is spoken from the calendar. Lines for needs already handled are skipped. */
  voice: {
    lang: ["en-IE", "en-GB", "en-AU", "en-US"],
    rate: 1,
    script: [
      {target:"headline", text:"Morning {owner}. Here's your brief for {today}. Mary O'Connell's TAMS application closes on {in:4} without its second quote, and Tom Joyce has been waiting a day for a callback."},
      {target:"tams", text:"First, Mary O'Connell. The TAMS tranche closes on {in:4}. The first spreader quote is filed, but the second one isn't, and Mary told the office last week she's still waiting on a dealer. Orla is out to Kilmore this week, so she can pick it up."},
      {target:"callback", text:"Second, Tom Joyce. He's selling twelve hectares to a neighbour and wants to know what happens to his entitlements before he signs. Orla has the callback but she's on the road. Ciarán is free this afternoon."},
      {target:"batch", text:"Third, billing. Ten ACRES jobs are ready to go, about five thousand and eighty euro before VAT. Bernie Hehir's is held back until her review is signed."},
      {target:"inbox", text:"Your inbox. Thirty-four emails overnight, and four are worth your time. Siobhán McInerney has rented two parcels and wants to know what we need for BISS. Tom Quinn has the Hession gable revision coming. And there's still no decision from the council on Paddy Kelly's shed."},
      {target:"messages", text:"On calls. A new farmer, Ger Moloney from Feakle, wants TAMS help for a sheep handling unit. Bernie Hehir dropped in a Department letter about an inspection. Neither has an owner yet, and both are due a call back today."},
      {target:"money", text:"On money. Nothing came in overnight. About one thousand seven hundred is overdue across three farmers. Eileen Walsh is the oldest at ninety-five days, and she's past the date she promised. And the Burke job in Connemara made about a hundred and fifty on a six hundred euro fee."},
      {target:"customers", text:"On farmers. BISS has five of twelve ready or lodged, with three waiting on your sign-off. John Fahy wants planning and TAMS for a new shed. And Anne Ward's succession meeting is in the diary."},
      {target:"operations", text:"On visits. Twelve farm visits this week, three of them in Connemara. Eoin's mileage of a hundred and eighty-six euro is waiting on you, and the Hession planning pack is still two documents short."},
      {target:"coming", text:"{coming}"},
      {target:"agents", text:"Overnight, the agents put in close to two hours of work. The deadline scan caught Mary's missing quote, Tom Joyce's callback was lined up for Ciarán, the ACRES batch was gathered, and the Burke job was costed."},
      {target:"clear", text:"Everything else checked out: Sage, Stripe, Drive filing, the AgFood acknowledgements and every connection. That's you sorted, {owner}."}
    ]
  }
};
