// Portfolio content in one place: edit text here, not in the HTML.
window.SITE = {
  name: "Deep Shah",
  email: "deep1997shah@gmail.com",
  linkedin: "https://www.linkedin.com/",           // TODO: your LinkedIn profile URL
  github: "https://github.com/Deepshah-97",

  // Projects. `id` matches the Control API project id, so status and stats load live.
  projects: [
    {
      id: "followup-agent", page: "projects/follow-up.html", n: "01",
      kind: "Workflow automation", title: "Follow-Up Agent",
      blurb: "A reminder moves from a business rule to a message and a recorded outcome.",
      color: "var(--card)", live: "https://followup-dashboard-vtsm.onrender.com",
      roles: ["ai", "ba"],
    },
    {
      id: "recruit-ai", page: "projects/voice-interviews.html", n: "02",
      kind: "Conversational AI", title: "Voice Interview Platform",
      blurb: "A recruitment workflow spanning résumé scoring, voice interviews and candidate evaluation.",
      color: "var(--lilac)", live: "https://recruit-ai-wpie.onrender.com",
      roles: ["ai"],
    },
    {
      id: "driftline-chatbot", page: "projects/commerce.html", n: "03",
      kind: "Commerce AI", title: "Conversational Commerce",
      blurb: "A shopping assistant that helps a customer move from a recommendation to checkout.",
      color: "var(--peach)", live: null,
      roles: ["ai", "ba"],
    },
  ],

  skills: [
    { name: "Business analysis", role: "ba", title: "Make a credit rule testable.",
      body: "Map scheduled payments to annual debt service. Specify the missing-value path, expected DSCR and deviation outcome.",
      link: ["Read the UAT example", "case-study.html#ba"] },
    { name: "Python", role: "ai", title: "Calculations you can rerun.",
      body: "LLM extraction feeds plain Python calculations, so the same schedule always returns the same coverage ratio.",
      link: ["Try the calculation", "case-study.html#build"] },
    { name: "AI evaluation", role: "ai", title: "Check outputs against the source.",
      body: "Test AI outputs against source documents and acceptance criteria before they reach an underwriter.",
      link: ["See the regression check", "case-study.html#ba"] },
    { name: "API design", role: "ai", title: "Agents that plug into real systems.",
      body: "The Follow-Up Agent exposes a versioned API and signed webhooks; its dashboard uses only that contract.",
      link: ["Watch a follow-up run", "projects/follow-up.html#walkthrough"] },
  ],

  // Step-through "field traces" used on the case study and project pages.
  traces: {
    credit: { title: "Credit report", steps: [
      { label: "Document", field: "Loan A + Loan B", value: "$120,000 + $30,000", text: "Combine Loan A and Loan B from the synthetic payment schedule." },
      { label: "Loan system", field: "LOS annual debt service", value: "$150,000", text: "Map the reconciled amount into the LOS financial section." },
      { label: "Credit report", field: "DSCR denominator", value: "$150,000", text: "Carry the value into the denominator. $180,000 divided by $150,000 gives 1.20×." },
    ]},
    voice: { title: "Voice interview", steps: [
      { label: "Résumé scoring", field: "Candidate résumé", value: "Assessment input", text: "A submitted résumé starts the candidate evaluation workflow." },
      { label: "Voice interview", field: "Interview session", value: "Voice response", text: "The Vapi voice interview collects responses for evaluation." },
      { label: "Evaluation", field: "Candidate record", value: "Final score", text: "Interview answers are scored and stored with the résumé score." },
    ]},
    commerce: { title: "Selection", steps: [
      { label: "Recommendation", field: "Shopper request", value: "Matched products", text: "The assistant uses the shopper's request to recommend products." },
      { label: "Selection", field: "Suggested product", value: "Selected item", text: "The chosen item and available details populate the shopping form." },
      { label: "Checkout", field: "Checkout form", value: "Order ready", text: "Customer and delivery details are confirmed before the order is placed." },
    ]},
    followup: { title: "Follow-up", steps: [
      { label: "Business rule", field: "Task", value: "Post-demo follow-up", text: "A task records the client, the baseline date and how many follow-ups to send." },
      { label: "Draft", field: "Draft reminder", value: "Awaiting approval", text: "The agent drafts a reminder; the owner previews and approves it." },
      { label: "Outcome", field: "Webhook event", value: "Send recorded", text: "The dashboard receives a signed webhook and records the outcome." },
    ]},
  },

  // What the "Ask about Deep" assistant knows. It answers only from these entries and links the source.
  kb: [
    { q: "Who is Deep Shah?", keys: "who deep shah about intro role job analyst",
      a: "Deep is a Lending Business & AI Analyst in Jersey City, NJ. He designs lending workflows and builds AI tools that turn financial documents into underwriter-ready analysis.",
      src: ["About", "index.html#about"] },
    { q: "Where does Deep work?", keys: "work company employer intellect design arena programmer current",
      a: "Deep is a Programmer Analyst at Intellect Design Arena. He leads functional design for the U.S. lending demo and builds AI agents for document review and financial analysis.",
      src: ["Résumé", "resume.html#intellect"] },
    { q: "What lending agents has Deep built?", keys: "lending agents built ai agents how many 23 underwriting",
      a: "He has developed 23 lending AI agents for document review and financial analysis, saving about 2 hours per application in client UAT.",
      src: ["About", "index.html#about"] },
    { q: "Where did Deep study?", keys: "study education school university degree stevens college",
      a: "Deep studied at Stevens Institute of Technology.",
      src: ["Résumé", "resume.html#education"] },
    { q: "What is the financial statement case study?", keys: "case study financial statement dscr coverage missing payment loan credit",
      a: "It follows one missing loan payment from the financial statement into the credit decision: with Loan B included, coverage drops from 1.50× to 1.20× and goes to deviation review.",
      src: ["Case study", "case-study.html"] },
    { q: "Tell me about the voice interview platform", keys: "voice interview recruit recruitment vapi resume scoring call phone",
      a: "A Python and FastAPI app that scores résumés with an LLM and runs Vapi voice interviews for strong candidates, then stores the evaluations.",
      src: ["Voice Interview Platform", "projects/voice-interviews.html"] },
    { q: "What is the Follow-Up Agent?", keys: "follow up followup agent email reminder webhook dashboard tracker",
      a: "An agent that drafts client follow-up reminders, plus a dashboard where the owner approves drafts and watches signed webhook events arrive.",
      src: ["Follow-Up Agent", "projects/follow-up.html"] },
    { q: "What is the commerce assistant?", keys: "commerce shopping chatbot checkout store assistant driftline",
      a: "A shopping assistant that recommends products, fills the shopping form from the chosen item and walks the customer through checkout.",
      src: ["Conversational Commerce", "projects/commerce.html"] },
    { q: "What are Deep's skills?", keys: "skills skill python business analysis evaluation api uat requirements",
      a: "Business analysis (requirements, user stories, acceptance criteria, field mapping, UAT), Python, AI evaluation and API design, across U.S. and Canadian retail and commercial lending.",
      src: ["Skills", "index.html#skills"] },
    { q: "How do I contact Deep?", keys: "contact email reach hire linkedin github touch",
      a: "Email deep1997shah@gmail.com, or find him on LinkedIn and GitHub.",
      src: ["Contact", "index.html#contact"] },
  ],
};
