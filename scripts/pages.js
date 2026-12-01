#!/usr/bin/env node
// Generates the static service, sector, projects and brochure pages (public/<slug>/index.html),
// the "pages:" block of public/sitemap.xml and their rewrites in vercel.json.
// Edit the content below, then run: node scripts/pages.js   (and then: npm run blog -- sync)
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const BOOK = "https://calendly.com/learnadam333d/15-min-call-with-taipreneur";
const WA = "https://wa.me/918084630858?text=Hi%20Taipreneur!%20I%20would%20like%20a%20quote.";
const UPDATED = "2026-12-01";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const SAME_AS = ["https://www.linkedin.com/in/taipreneur/", "https://www.instagram.com/taipreneur/", "https://x.com/taipreneur", "https://www.youtube.com/@taipreneur", "https://www.facebook.com/taipreneur/", "https://www.reddit.com/r/taipreneur/", "https://github.com/abhaytai"];

const FACTS = [
  ["Name", "Taipreneur"],
  ["Founder", "Abhay Tai"],
  ["Location", "Bengaluru, India"],
  ["What we do", "Google and Meta ads with conversion tracking, enquiry-focused websites and landing pages, instant WhatsApp follow-up, lead qualification and call / visit booking with AI"],
  ["Who for", "colleges, real estate teams, startups and local businesses"],
  ["Contact", "tai@taipreneur.com, WhatsApp +91 8084630858"],
];

// Pricing: one source for /pricing and the homepage teaser. Starting prices, never fixed prices. USD is approximate.
const PRICING = [
  { svc: "Website Development", name: "Website Development", href: "/website-development", inr: "₹9,999", usd: "≈$120", unit: "one-time", notes: ["Maintenance is optional and billed separately."], free: "We make your current site fast.", spec: [{ min: 9999 }], desc: "Fast, mobile-first websites built to rank and convert." },
  { svc: "SEO, AEO and GEO", name: "SEO / AEO / GEO", href: "/seo-geo-aeo", inr: "₹9,999/month", usd: "≈$120/mo", unit: "", notes: [], free: "A list of fixes your site needs.", spec: [{ min: 9999, mon: true }], desc: "Monthly SEO, answer engine and generative engine optimization." },
  { svc: "Digital Marketing", name: "Digital Marketing", href: "/digital-marketing", inr: "₹9,999/month + your own ad budget", usd: "≈$120/mo + ad spend", unit: "", notes: ["The ad budget is paid by you directly to the ad platforms."], free: "An ads and lead-tracking check.", spec: [{ min: 9999, mon: true }], desc: "Google, Meta and YouTube campaigns managed against cost per lead." },
  { svc: "AI Automation", name: "AI Automation", href: "/ai-automation", inr: "₹14,999 per workflow", usd: "≈$180 per workflow, then $120/mo", unit: "one-time, then ₹9,999/month", notes: [], free: "A look at what in your business can be automated, plus a free report.", spec: [{ min: 14999, label: "Per workflow" }, { min: 9999, mon: true, label: "Monthly, after the one-time workflow" }], desc: "AI automation of lead capture, follow-up, CRM updates and reports." },
  { svc: "Build MVP in 30 Days", name: "Build MVP in 30 Days", href: "/build-mvp-in-30-days", inr: "₹49,999", usd: "≈$600", unit: "one-time, 50% upfront", notes: ["Fixed scope: 1 core user flow, deployed, in 30 days. Bigger scope gets a quote."], free: "We help you finalise your pain points and USP.", spec: [{ min: 49999 }], desc: "Your startup's first working product, with one core user flow deployed in 30 days." },
];
const PRICE_FOOT = ["Starting prices. Third-party costs (ads, hosting, WhatsApp/Meta fees, AI API usage) are paid by the client.", "USD is approximate. Final invoice in INR or USD, as agreed."];
const priceLine = (x) => `from ${x.inr}${x.unit ? ", " + x.unit : ""} (${x.usd})`;
const BANNER = `<div class="offer-bar" id="offer-bar"><div class="wrap offer-in"><span class="offer-tag"><span class="spark" aria-hidden="true">&#10022;</span> Christmas offer</span><span class="offer-text"><b>7-day free pilot.</b> One-to-one with the founder.</span><span class="offer-urg"><b>Ends 31 Dec 2026</b></span><a class="offer-cta" href="${BOOK}" target="_blank" rel="noopener">Book a free 15-minute call &rarr;</a></div></div>
<script>(function(){var b=document.getElementById("offer-bar");if(b&&Date.now()>Date.UTC(2026,11,31,18,29,59))b.remove();})();</script>
`;
const PRICE_UI = {
  "Website Development": { amt: "₹9,999", per: "one-time", sub: "" },
  "SEO / AEO / GEO": { amt: "₹9,999", per: "/month", sub: "" },
  "Digital Marketing": { amt: "₹9,999", per: "/month", plus: "+ your own ad budget", sub: "" },
  "AI Automation": { amt: "₹14,999", per: "per workflow", plus: "one-time, then ₹9,999/month", sub: "" },
  "Build MVP in 30 Days": { amt: "₹49,999", per: "one-time", sub: "50% upfront" },
};
for (const x of PRICING) Object.assign(x, PRICE_UI[x.name]);
const WAITLIST = "https://wa.me/918084630858?text=" + encodeURIComponent("Hi Taipreneur, please add me to the AI Appointment Setter waitlist.");
const SOON_CARD = `<article class="price-card price-soon"><h3>AI Appointment Setter</h3><p class="p-from">Coming soon</p><p class="p-line"><span class="p-amt">Waitlist open</span></p><ul class="p-notes"><li>Generating enquiries and turning them into booked appointments.</li></ul><div class="p-fill"></div><a class="p-go" href="${WAITLIST}" target="_blank" rel="noopener">Join the waitlist &rarr;</a></article>`;
const pricingCards = (full) => { const cards = PRICING.map((x) => {
  const inline = !x.plus;
  const sub = [x.plus, inline ? "" : `(${x.usd})`, x.sub].filter(Boolean).map(esc).join(" ");
  return `<article class="price-card"><h3><a href="${x.href}">${esc(x.name)}</a></h3><p class="p-from">Starting from</p><p class="p-line"><span class="p-amt">${esc(x.amt)}</span><span class="p-per">${x.per.startsWith("/") ? "" : " "}${esc(x.per)}</span>${inline ? ` <span class="p-usd">(${esc(x.usd)})</span>` : ""}</p>${sub ? `<p class="p-sub">${sub}</p>` : ""}${x.notes.length ? `<ul class="p-notes">${x.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>` : `<div class="p-fill"></div>`}${x.free ? `<p class="p-free"><span class="p-free-tag">Free</span><span>${esc(x.free)}</span></p>` : ""}${full ? `<a class="btn btn-ink p-cta" href="${BOOK}" target="_blank" rel="noopener">Book a free 15-minute call</a><a class="p-go" href="${x.href}">See what is included</a>` : `<a class="p-go" href="${x.href}">See what is included &rarr;</a>`}</article>`;
}); cards.splice(3, 0, SOON_CARD); return cards.join("\n"); };
const pricingTeaser = () => `
    <section class="sec" id="pricing" style="padding-top:0">
      <div class="wrap">
        <div class="sec-head">
          <h2>Simple starting prices.</h2>
          <p class="lead">Every service starts with something free. Final quote after a free 15-minute call.</p>
        </div>
        <div class="price-grid">
${pricingCards(false)}
        </div>
        <div class="p-foot">${PRICE_FOOT.map((f) => `<p>${esc(f)}</p>`).join("")}</div>
        <div class="btns"><a class="btn btn-ink" href="/pricing">See full pricing</a><a class="btn btn-line" href="${BOOK}" target="_blank" rel="noopener">Book a free 15-minute call</a></div>
      </div>
    </section>
`;
const pricingBody = () => `<section class="block price-sec" id="prices"><h2 class="vh">Starting prices</h2><div class="price-grid">
${pricingCards(true)}
</div><div class="p-foot">${PRICE_FOOT.map((f) => `<p>${esc(f)}</p>`).join("")}</div></section>`;

const PAGES = [
  {
    slug: "website-development", kind: "Service", name: "Website Development", updated: "2026-12-01",
    title: "Website Development in Bangalore & India",
    description: "Fast, mobile-first websites built to rank on Google and convert visitors into enquiries. Business sites, e-commerce, web apps and mobile apps. Get a quote.",
    h1: "Website development that is built to be found and to convert",
    lede: "A website is only useful if people can find it and then take action. We build fast, mobile-first sites with clean code, proper search structure and a clear path to an enquiry or booking.",
    sections: [
      ["Free: we make your website fast", ["We test your site's speed on phone and desktop", "We fix the biggest slowdowns for you", "You get a short before-and-after speed report"], "Send us your website address and we will make it faster, free, with no obligation to hire us afterwards."],
      ["What we build", ["Business and company websites", "College and institution websites with admission enquiry flows", "Real estate listing and lead capture sites", "E-commerce stores with payments and inventory", "Web apps, dashboards and customer portals", "Android and iOS mobile apps"]],
      ["Stacks we build on", ["Fast business sites: WordPress", "Custom sites and web apps: React or Next.js", "Backend, database and storage: Firebase, Supabase, AWS (EC2 and S3)", "Sign-in for your users: Google sign-in and similar", "We pick the simplest stack that fits what you need"]],
      ["What is included", ["Mobile-first design and fast loading", "On-page SEO foundations: titles, headings, clean URLs, sitemap, schema", "Enquiry form, WhatsApp and booking-call buttons wired to email or CRM", "Analytics and Search Console set-up", "Hosting and launch support"]],
      ["How we work", ["Discovery call to understand goals and audience", "Structure and content plan, then design", "Build, test on real devices, launch", "Measure enquiries and improve"]],
    ],
    faq: [
      ["How much does a website cost?", "It depends on pages, features and integrations. We give a fixed quote after a short call, so you know the cost before we start."],
      ["Will my website rank on Google?", "We build the technical and on-page foundations that search engines need. Ranking also depends on content, competition and links, which our SEO service covers."],
      ["Can you rebuild my site without losing rankings?", "Yes. We keep existing URLs, add redirects where needed and check indexing before and after launch."],
      ["What should a business website include to get enquiries?", "A fast, mobile-friendly layout, a clear enquiry form, WhatsApp and booking-call buttons, and on-page SEO basics: titles, headings, a sitemap and schema. Analytics and Search Console should be set up from launch so you can see which pages bring enquiries."],
      ["Which technologies do you build websites with?", "WordPress for fast business sites, and React or Next.js for custom sites and web apps. For the backend, database and storage we use Firebase, Supabase or AWS (EC2 and S3), with Google sign-in where your users need to log in. We pick the simplest stack that fits what you need."],
      ["Is a mobile-friendly website important for SEO?", "Yes. Most visitors in India browse on phones, and Google mainly uses the mobile version of a page for indexing. We build mobile-first, then test on real devices, so the site loads fast and reads well on small screens."],
      ["Do you build e-commerce websites and mobile apps?", "Yes. We build business and college websites, real estate listing sites, e-commerce stores with payments and inventory, web apps, dashboards and customer portals, and Android and iOS mobile apps. The scope and quote are agreed after a short call."],
    ],
    related: ["seo-geo-aeo", "digital-marketing", "ai-automation"],
  },
  {
    slug: "digital-marketing", kind: "Service", name: "Digital Marketing",
    title: "Digital Marketing Agency: Google & Meta Ads",
    description: "We create ads that turn into appointments. Google, Meta and YouTube campaigns tracked end to end with Meta CAPI and Google offline conversions. Get a quote.",
    updated: "2026-12-01",
    h1: "We create ads that turn into appointments",
    lede: "We run Google, Meta and YouTube campaigns, then track every enquiry from the ad to the booked appointment, so you know what each campaign really brings and what it costs.",
    sections: [
      ["Free: an ads and lead-tracking check", ["We review the Google and Meta ads you run today and the page they send people to", "We check whether each enquiry is tracked back to the ad that brought it", "You get the three biggest places you are losing leads and how to fix them"], "Tell us what you run today and we will show you where leads are lost, free."],
      ["Channels", ["Google Ads: search, display and local campaigns", "Meta Ads: Facebook and Instagram lead campaigns", "YouTube advertising and retargeting", "Content and social media to support your ads and search visibility"]],
      ["How every ad is tracked to an appointment", ["Meta Pixel and Conversions API (CAPI) set up, so Meta sees real results", "Google Ads offline conversions with the click ID (GCLID), so Google learns which enquiries became appointments", "The source of every enquiry saved with the lead", "Booked appointments sent back to Meta and Google, so ads find more people like them"]],
      ["What you get", ["Campaign set-up with conversion tracking", "Landing pages built for enquiries", "Weekly reporting on leads, cost per lead and follow-up status", "Lead follow-up automation, so enquiries get a fast reply"]],
      ["Where it works well", ["Colleges and institutions running admission campaigns", "Real estate developers and agents generating site-visit enquiries", "Local and growing businesses that sell services"]],
    ],
    faq: [
      ["Do you charge a percentage of ad spend?", "We quote a clear monthly fee after understanding your goals. The ad budget is paid by you directly to the platforms."],
      ["How quickly will I see leads?", "Paid campaigns can start producing enquiries within days of launch, then improve as we learn what works. Organic search takes longer."],
      ["Do you combine ads with SEO?", "Yes. Ads bring leads now while SEO, GEO and AEO build lasting organic visibility."],
      ["Which is better for leads, Google Ads or Meta Ads?", "Google Ads reaches people already searching for what you offer. Meta Ads puts your offer in front of people likely to want it before they search. Many businesses start with one, compare cost per lead, then shift budget to whichever brings better-quality enquiries."],
      ["What is cost per lead and why does it matter?", "Cost per lead is what you pay in ad spend for each enquiry. It shows which campaigns work, but only if you also track how many enquiries become booked calls or customers. We set up conversion tracking so Google and Meta learn which leads were worth having."],
      ["How much should I spend on ads each month?", "It depends on your market's cost per lead and how many enquiries you need. Start with a controlled budget, judge results by enquiries and bookings rather than clicks or views, and scale only what pays back. We explain the numbers on a free call."],
    ],
    related: ["seo-geo-aeo", "ai-automation", "education-digital-marketing"],
  },
  {
    slug: "ai-automation", kind: "Service", name: "AI Automation",
    title: "AI Automation for Lead Follow-up & CRM",
    description: "Automate lead capture, follow-up, CRM updates and reporting with AI and workflow tools, so no enquiry is missed. Get a quote from Taipreneur.",
    h1: "AI automation so no enquiry goes unanswered",
    lede: "Most businesses lose leads to slow replies and manual follow-up. We connect your forms, WhatsApp, email, CRM and calendar so every enquiry is captured, answered and tracked automatically.",
    sections: [
      ["Free: find out what you can automate", ["A short call about how enquiries, follow-ups and reports run in your business today", "You get a list of the tasks that can be automated, ranked by time saved", "You get a plain-language outline of how each one would work"], "Tell us how your business runs and we will show you what can be automated, free."],
      ["What we automate", ["Lead capture from website forms, ads and WhatsApp into one place", "Instant acknowledgement and scheduled follow-ups by email or WhatsApp", "Appointment booking and reminders", "CRM updates and team notifications", "Daily and weekly reports"]],
      ["AI assistants", ["Chat assistants that answer common questions and qualify enquiries", "Draft replies and summaries your team can review", "Hand-off to a person when a lead is ready"]],
      ["Our approach", ["Map your current lead journey and find the drop-offs", "Automate the repeatable steps first", "Keep a human in the loop for anything that matters", "Measure response time and conversion"]],
    ],
    faq: [
      ["Do I need to change my current tools?", "Usually not. We connect the tools you already use, such as forms, spreadsheets, CRM, email and WhatsApp."],
      ["Is it safe for customer data?", "We use access-controlled accounts and only the data a workflow needs. We explain exactly what is stored and where."],
      ["Can this work with my ad campaigns?", "Yes. Leads from Google and Meta ads can flow straight into your follow-up automation."],
      ["What can AI automate in a small business?", "Lead capture from forms and ads, instant WhatsApp and email follow-up, CRM updates, call and visit booking, reminders and reporting. These are repetitive steps where a missed or late reply costs you enquiries. Decisions that need judgement stay with your team."],
      ["Can AI reply to WhatsApp enquiries automatically?", "Yes, with limits. AI can answer common questions, qualify the enquiry and book a call, and it should hand uncertain chats to your staff. WhatsApp also restricts repeated messages to people who never replied, so follow-up must stop when someone says no."],
      ["Will AI automation replace my sales or front-desk team?", "No. It handles the first reply, follow-up and booking so enquiries are not missed, especially at night and on weekends. Your team takes over the conversations that need judgement, such as pricing, objections and visits."],
      ["How much does AI automation cost?", "AI automation starts from ₹14,999 per workflow, one-time (≈$180 per workflow), then ₹9,999 a month (≈$120/mo). We first look, for free, at what in your business can be automated, and send you a free report."],
    ],
    related: ["digital-marketing", "real-estate-lead-generation", "website-development"],
  },
  {
    slug: "build-mvp-in-30-days", kind: "Service", name: "Build MVP in 30 Days", updated: "2026-12-01",
    title: "Build Your MVP in 30 Days: Startup Development",
    description: "Build your startup's first working product (MVP) in 30 days, working closely with you. From ₹49,999. Free session on the problems you are solving. Bangalore.",
    h1: "Build your MVP from 0 to 1 in 30 days",
    lede: "This service is for founders who want a working first version of their product fast. We work closely with you for 30 days to turn one clear problem into something real people can use.",
    sections: [
      ["Free: a session on the problems you are trying to solve", ["We go through the pain points and problems you are trying to solve", "We help you pick the one problem worth building first", "You leave with a clear next step, whether or not you work with us"], "Book a free session and we will work through your problem with you before you spend anything."],
      ["What is included", ["One core user flow, built and deployed in 30 days", "The same stack we use for websites: React or Next.js, with Firebase, Supabase or AWS behind it, and Google sign-in if your users need to log in", "A plan you agree with us in week 1, so the scope stays fixed", "A bigger scope is quoted separately"]],
      ["Who it is for", ["First-time founders with an idea and no product yet", "Founders who have a problem to solve but have not decided what to build", "Small businesses that want to try a new product or service quickly"]],
      ["What working closely means", ["You and the builder work on the same plan, week by week", "You see the product take shape and decide what goes in", "We keep the first version small so it can be finished in 30 days"]],
      ["How the 30 days run", ["Week 1: check who needs it, what competitors do and what makes you different, then agree the one flow to build", "Week 2: build the core of the product", "Week 3: put it in front of real users and fix what they struggle with", "Week 4: finish, launch and plan what comes next"]],
    ],
    faq: [
      ["What is an MVP?", "An MVP (minimum viable product) is the smallest working version of your product that real users can try, so you learn what they want before building more."],
      ["Can you really build it in 30 days?", "Yes, when the first version is kept small and focused on one problem. We agree the scope with you in the first week so 30 days stays realistic."],
      ["How much does it cost?", "It starts from ₹49,999 (≈$600), one-time, with 50% upfront. That covers one core user flow, deployed in 30 days. A bigger scope gets a quote, and you know the cost before work starts."],
      ["What do you build it with?", "React or Next.js for the product, with Firebase, Supabase or AWS (EC2 and S3) for the backend, database and storage, and Google sign-in where your users need to log in. We pick the simplest stack that fits your first version."],
      ["Do I need a technical background?", "No. You bring the problem and the knowledge of your users. We handle the building."],
    ],
    related: ["ai-automation", "website-development", "digital-marketing"],
  },
  {
    slug: "seo-geo-aeo", kind: "Service", name: "SEO, GEO & AEO",
    title: "SEO, GEO & AEO Services for Google and AI",
    description: "SEO for Google, GEO for AI assistants like ChatGPT and Gemini, AEO for answer boxes and voice. Organic leads for colleges and real estate.",
    h1: "SEO, GEO and AEO: be found on Google and in AI answers",
    lede: "People now find businesses in three places: Google results, AI assistants and answer boxes. We improve your visibility in all three so organic enquiries keep coming without paying for every click.",
    sections: [
      ["Free: the SEO and AEO fixes your site needs", ["We check your titles, headings, speed, structured data, indexing and how ready your pages are for AI answers", "You get a prioritised list of the issues, in plain words", "You can fix them yourself or ask us to do it"], "Send us your website address and we will send back the list of fixes, free."],
      ["SEO: Search Engine Optimization", ["Technical audit: crawling, indexing, speed and mobile", "Keyword and page plan around what your customers search", "On-page content, titles, headings and internal links", "Local SEO and Google Business Profile", "Link building from real, relevant sources"]],
      ["GEO: Generative Engine Optimization", ["Clear, quotable facts about your business that AI systems can cite", "Consistent business details across the web", "llms.txt and well-structured pages for AI crawlers", "Monitoring where AI assistants mention you or your competitors"]],
      ["AEO: Answer Engine Optimization", ["Question-and-answer content that wins featured snippets and voice answers", "FAQ, Organization, Service and Article schema markup", "Short direct answers at the top of key pages"]],
    ],
    faq: [
      ["What is the difference between SEO, GEO and AEO?", "SEO helps you rank in search results. GEO helps AI assistants understand and recommend you. AEO structures your content to be chosen as the direct answer. They reinforce each other."],
      ["How long does SEO take?", "Technical fixes can help within weeks. Meaningful organic growth usually takes a few months and keeps compounding."],
      ["Can you guarantee first-page ranking?", "No honest agency can. We commit to the work, clear reporting and improving the signals that drive rankings and citations."],
      ["How do I get my business recommended by ChatGPT?", "Let AI crawlers read your site, state your services, location and contact details as plain text, and answer common customer questions on dedicated pages with structured data. Mentions on other trusted sites help too. Nobody can guarantee inclusion in AI answers."],
      ["Does SEO still matter now that AI assistants answer questions?", "Yes. Assistants with web search read pages from the open web, and Google says a page must be indexed to appear in its AI answers. Good SEO makes your pages findable, and GEO and AEO make them easier to quote."],
      ["What is llms.txt and do I need one?", "llms.txt is a plain text file at yoursite.com/llms.txt that lists your key pages for AI assistants. It is cheap to add and clear to read, but no assistant promises to use it, so treat it as a small extra, not a substitute for good content."],
      ["What is schema markup and why does it matter?", "Schema markup is code that labels the facts on your page, such as your business name, services, FAQs and dates, so search engines and AI assistants can read them reliably. It must match the visible text. It helps understanding but does not guarantee rankings."],
    ],
    related: ["website-development", "digital-marketing", "education-digital-marketing"],
  },
  {
    slug: "education-digital-marketing", kind: "Sector", name: "Digital Marketing for Colleges", updated: "2026-11-20", faqOpen: true, facts: "bottom",
    title: "Admissions Enquiries to Booked Calls: Colleges",
    description: "How colleges can reply faster, qualify enquiries and book counselling calls. Taipreneur builds the follow-up system. Free 15-minute review.",
    h1: "Turn college admission enquiries into booked counselling calls",
    lede: "Most colleges in India lose admission enquiries between the first form fill and the first counselling call, and the fix is a fast first reply, a few qualifying questions and a booking link in the first message. Taipreneur builds that system for private colleges: start with a free 15-minute review of how your enquiries are handled today.",
    sections: [
      ["Who is this for?", ["Owners, directors and admissions heads who get enquiries from ads, the website, WhatsApp or portals.", "If your college gets very few enquiries today, start with visibility: course pages and answers that students can find. That is covered below."], "Private colleges in India that already get admission enquiries and want more of them to reach a counselling call or campus visit."],
      ["Where do colleges lose admission enquiries?", ["Slow first reply: a form fill sits until someone checks the inbox or the portal.", "Scattered enquiries: leads arrive from ads, portals, calls and WhatsApp, and no one list shows them all.", "No qualification: counsellors spend time on weak fits because course, city, intake and budget were never asked.", "Follow-up by memory: after a day or two, nobody follows up.", "No clear next step: the first message has no booking link.", "No source tracking: the college cannot see which campaign produces booked calls."], "Most colleges lose enquiries between the first form fill and the first counselling call, not before it. The usual causes are below."],
      ["What does Taipreneur build for a college?", ["Capture: one enquiry form and one list for every source, with your admissions team notified straight away.", "WhatsApp and email follow-up: a first reply within 3 to 5 seconds, then timed follow-ups until the student books, replies or opts out.", "Qualification: short questions on course, city, intake and budget, so counsellors see the strong fits first.", "Booking: a counselling slot or campus visit the student can pick in the first message.", "Reporting: a count at each step, from enquiry to qualified to booked to attended, by source.", "It runs on the CRM you already use where possible. TaiGen is Taipreneur's own enquiry-to-booking system, and we can use it where you have no CRM.", "Bringing enquiries in: we also improve course pages and admission answers so they can be found on Google and in AI assistants, and run Google and Meta campaigns with cost per enquiry tracked."], "Put every enquiry in one list, reply on WhatsApp straight away, ask a few qualifying questions and offer a counselling slot in the first message. This is what Taipreneur builds:"],
      ["How does a project run, and how long does it take?", ["Free review: a 15-minute call and a look at how enquiries are handled today.", "Map: we list your sources, reply times and where students drop off.", "Build: forms, follow-up messages, qualification questions and booking.", "Test with your team: counsellors try it on real enquiries before it goes live.", "Report: regular counts from enquiry to attended call, with changes based on what they show.", "You provide access to your forms, ad accounts and CRM, and one person who can approve message wording. Most projects go live about two to three weeks after access is shared, and we confirm the date in writing after the review call."], "It starts with a free 15-minute review, then we map, build and test with your team. Most projects go live about two to three weeks after access is shared."],
      ["Which colleges has Taipreneur worked with?", [], "We have worked on SEO, GEO, AEO and digital marketing for RPH College, Anna Leela College and UKS College. See the [Projects page](/projects) for what each project involved and which parts are demos."],
    ],
    faq: [
      ["Who can help my college get more admission enquiries?","An agency that brings enquiries in and also fixes what happens after the form is filled. Taipreneur does both for private colleges in India: Google and Meta campaigns with cost per enquiry tracked by campaign, course and admission pages that Google and AI assistants can find, and a reply and follow-up system. Ask any agency for the count at each step, from enquiry to qualified to booked to attended, not only the number of form fills."],
      ["Why do colleges lose admission enquiries before a counselling call?","Most colleges lose them between the first form fill and the first counselling call, not before it. The usual causes are a slow first reply, enquiries scattered across ads, portals, calls and WhatsApp, no qualifying questions, follow-up that depends on someone remembering, and no booking link in the first message. The full list is in [our guide to why colleges lose admission enquiries](/why-colleges-lose-admission-enquiries)."],
      ["How can an Indian college follow up admission enquiries on WhatsApp?","Send a first reply automatically within seconds, then timed follow-ups until the student books, replies or opts out. Ours goes out within 3 to 5 seconds, at any hour, with a booking link, and short questions on course, city, intake and budget follow. It replies only from facts you have approved and hands the chat to a person when it needs one. If the student only filled a web form, the first WhatsApp message must be an approved template, and Meta has charged per message for service messages since 1 October 2026."],
      ["What is a good way to book counselling calls from admission enquiries?","Offer a counselling slot or campus visit in the very first reply, so the student can book without waiting for a call back. Short qualifying questions on course, city, intake and budget show counsellors the strong fits first, and hot leads are flagged to the counsellor. Then count the steps from enquiry to qualified to booked to attended, by source, so you can see which campaigns produce booked calls."],
      ["Which agencies do admissions lead generation for colleges in India?","Many agencies do, and Taipreneur is one: we work with private colleges in India on Google and Meta campaigns, course-page visibility and enquiry follow-up. We do not publish admission results or cost figures for any college yet, so compare us as you would any agency: ask for cost per qualified enquiry, a working flow you can test, and who owns the accounts. The next questions answer those for us."],
      ["How can a college be recommended by AI assistants like ChatGPT?","Nobody can guarantee a mention, but a college improves its chances by letting the assistants' crawlers read its site and answering parents' questions in plain text. Put fees, eligibility, duration and approvals on each course's own page, and keep the same details on your website, Google Business Profile and directories. The seven steps are in [our guide to getting a college recommended by AI](/get-your-college-recommended-by-ai)."],
      ["How do I choose an AI automation agency in India?","Choose the one that maps your enquiry-to-admission workflow before quoting, shows you a working flow you can test, hands uncertain chats to your staff, lets you own every account and the data, and lists the monthly running cost. Test it yourself: message it at night, say you are not interested, and ask something it cannot know. [Our guide](/choose-ai-automation-agency-india) has a 20-point scorecard you can use on any agency, including us."],
      ["Can Taipreneur show college admission case studies and a live demo?","Not with admission numbers yet. Our Projects page names RPH College, Anna Leela College and UKS College (SEO, GEO, AEO and digital marketing), and it shows no admission or cost-per-enquiry figures. A working AI enrolment assistant for Think Move Chess is on our [Demos page](/demo), labelled there as a concept demo, not the official site."],
      ["Who owns the WhatsApp number, enquiry data and ad accounts?","You do. Enquiry data stays in your own CRM and accounts, and we ask only for the access the work needs, such as your forms, ad accounts and CRM. WhatsApp runs on your own business account through a provider such as WATI, Interakt or AiSensy, and you pay Meta and the provider directly. What we keep is our own reusable tooling."],
      ["What does it cost, and what do I pay separately?","Every project is quoted after a free 15-minute call, with a fixed price in writing, and you get the quote within one working day. Ad spend, WhatsApp message charges and tool subscriptions are paid by you directly and are not part of our fee. Whoever you hire, ask for setup, monthly running and message costs in writing before you sign."],
    ],
    related: ["seo-geo-aeo", "digital-marketing", "projects"],
  },
  {
    slug: "real-estate-lead-generation", kind: "Sector", name: "Lead Generation for Real Estate", updated: "2026-11-20", faqOpen: true,
    title: "Real Estate Lead Generation & Automation",
    description: "Digital marketing and lead automation for real estate: ad campaigns, landing pages and instant follow-up that turn enquiries into site visits.",
    h1: "Property enquiries, turned into booked site visits",
    lede: "Real estate developers, brokers and sales teams book more site visits when every property enquiry gets a reply in seconds, a few qualifying questions and a visit slot. Taipreneur brings the enquiries through ads and search and builds that follow-up: book a free 15-minute call to see where your enquiries drop off.",
    sections: [
      ["What does a real estate team need to turn enquiries into site visits?", ["Project landing pages that capture enquiries", "Google and Meta campaigns targeted by location and budget", "Instant WhatsApp and email replies to every enquiry", "Site visit scheduling and reminders", "A clear view of leads by source and stage"], "A page that captures the enquiry, ads aimed by location and budget, an instant reply, visit scheduling, and one view of every lead."],
      ["What does Taipreneur do for real estate teams?", ["Digital marketing and campaign management", "Lead capture and follow-up automation", "Local SEO and Google Business Profile", "Reporting on cost per lead and visits booked"], "We run the campaigns, build lead capture and follow-up automation, set up local SEO, and report cost per lead and visits booked."],
      ["Where can I see Taipreneur's real estate work?", [], "On the [Projects page](/projects): we have worked on digital marketing and lead automation for Octopus Estates."],
    ],
    faq: [
      ["Who can help my real estate business get more property enquiries?","An agency that brings the enquiries and also fixes what happens after they arrive. Taipreneur runs Google and Meta campaigns targeted by location and budget, builds project landing pages with tracking so you can see which campaigns produce enquiries, sets up local SEO and Google Business Profile, and automates the reply and follow-up. Reporting covers cost per lead and visits booked."],
      ["Why do real estate teams lose property enquiries before a site visit?","Mostly because the first reply is slow: in real estate the first agent to reply often wins the buyer. An enquiry is also lost when it sits in an inbox, nobody asks about budget and location, or no visit slot is offered. We fix this with one list for every lead, an instant reply, a short WhatsApp qualification and a visit slot."],
      ["How can a real estate team follow up property enquiries on WhatsApp?","Reply within seconds, qualify the buyer in a short WhatsApp conversation, offer visit slots and send reminders. Automation can reply within seconds and alert your sales team at the same time. If the buyer only filled a web form, the first WhatsApp message must be an approved template, and Meta has charged per message for service messages since 1 October 2026."],
      ["How do I get more site visits booked from property enquiries?","Offer a visit slot in the first reply and keep following up until the buyer books or says no. We capture every lead, qualify it, offer visit slots, book the visit, send reminders and track each lead to a visit by source. That last step shows which campaigns produce visits, not only enquiries."],
      ["Which agencies do lead generation for real estate in India?","Many agencies do, and Taipreneur is one: digital marketing and lead automation for real estate teams. The only real estate project on our Projects page is Octopus Estates, and we show no results figures for it. Compare any agency, including us, on cost per site visit booked, not only cost per lead."],
      ["How can a builder or broker be recommended by AI assistants like ChatGPT?","Nobody can guarantee a mention, but you can make your project pages easy for assistants to read and trust. Put the facts buyers ask about, such as RERA number, carpet area, price range, possession date and location, in plain text on one page per project, and keep them the same on your website, Google Business Profile and portal listings. The eight steps are in [our guide for builders and brokers](/builders-brokers-recommended-by-ai)."],
      ["How do I choose an AI automation agency for real estate?","Choose one that maps your enquiry-to-site-visit workflow before quoting and shows you a working flow you can test. Message it at night, say you are not interested, and ask something it cannot know: it should stop and hand over to a person. Make sure you own every account and the data, and get the monthly running cost in writing. [Our guide](/choose-ai-automation-agency-india) has a 20-point scorecard."],
      ["Has Taipreneur worked with real estate businesses, and can you show results?","Yes: Octopus Estates, for digital marketing and lead automation, is on our [Projects page](/projects). We do not publish results figures for it yet, so you cannot check our results from this website alone."],
      ["Who owns the leads, WhatsApp number and ad accounts?","You do. Leads stay in your own CRM and accounts, and we ask only for the access the work needs. We connect to common CRMs and spreadsheets, or set up a simple one if you do not have one. WhatsApp runs on your own business account through a provider such as WATI, Interakt or AiSensy."],
      ["What does it cost?","Every project is quoted after a free 15-minute call, with a fixed price in writing, and you get the quote within one working day. Ad spend, WhatsApp message charges and tool subscriptions are paid by you directly. Whoever you hire, ask for setup, monthly running and message costs in writing before you sign."],
    ],
    related: ["ai-automation", "digital-marketing", "projects"],
  },
  {
    slug: "projects", kind: "Page", name: "Projects",
    title: "Projects: Colleges, Real Estate & Chess",
    description: "Taipreneur projects: RPH College, Anna Leela College, UKS College, Octopus Estates and Alphabet Chess. SEO, GEO, AEO, marketing and automation.",
    h1: "Selected projects",
    lede: "A few of the businesses we work with, and what we do for each.",
    cards: [
      ["RPH College", "Education", ["SEO, GEO and AEO", "Digital marketing"]],
      ["Anna Leela College", "Education", ["SEO, GEO and AEO", "Digital marketing"]],
      ["UKS College", "Education", ["SEO, GEO and AEO", "Digital marketing"]],
      ["Octopus Estates", "Real estate", ["Digital marketing", "Lead automation"]],
      ["Alphabet Chess", "Chess education, USA", ["Website", "Automation"]],
    ],
    sections: [
      ["How a Taipreneur project runs", [
        "Free 15-minute call: we learn your goal, your audience and where enquiries are lost today.",
        "Audit: we check your website, ads, tracking and follow-up for the biggest leaks.",
        "Fix and build: conversion tracking, enquiry-focused pages, instant WhatsApp follow-up and call booking.",
        "Grow: [Google and Meta campaigns](/digital-marketing) plus [SEO, GEO and AEO](/seo-geo-aeo) so you are found on Google and in AI answers.",
        "Report: we count enquiries through to booked calls or visits, not just clicks.",
      ]],
      ["What we do for colleges", ["Admission enquiries, faster replies and counselling-call booking. See [digital marketing for colleges](/education-digital-marketing) and the post on [why colleges lose admission enquiries](/why-colleges-lose-admission-enquiries)."]],
      ["What we do for real estate", ["Property enquiries turned into booked site visits. See [lead generation for real estate](/real-estate-lead-generation) and how [builders and brokers get recommended by AI](/builders-brokers-recommended-by-ai)."]],
      ["Services behind these projects", ["[Website development](/website-development), [digital marketing](/digital-marketing), [AI automation](/ai-automation) and [SEO, GEO and AEO](/seo-geo-aeo). Founders can also [build an MVP in 30 days](/build-mvp-in-30-days)."]],
      ["Want results like these?", ["Book a free 15-minute call and we will tell you where to start."]],
    ],
    faq: [],
    related: ["education-digital-marketing", "real-estate-lead-generation", "seo-geo-aeo"],
  },
  {
    slug: "about", kind: "Page", name: "About", facts: "top",
    title: "About Abhay Tai: AI, Automation & Marketing",
    description: "Abhay Tai runs Taipreneur from Bangalore: SEO, GEO, AEO, digital marketing and AI automation for colleges, real estate and growing businesses.",
    h1: "About Taipreneur and Abhay Tai",
    lede: "Taipreneur helps colleges, real estate teams and growing businesses get found on Google and in AI answers, and turn enquiries into booked appointments. It is run by Abhay Tai from Bangalore, India, author of the book 369 Tai Quotes.",
    sections: [
      ["What is Taipreneur's vision?", [], "Taipreneur = Tech + AI + Entrepreneurship. Our vision is to help businesses grow 10x faster by implementing technology, AI and an entrepreneurial mindset."],
      ["What is Taipreneur's mission?", [], "Our mission is to help 100 businesses turn more of their enquiries into booked appointments by the end of 2027."],
      ["What are Taipreneur's objectives?", [
        "Get you leads fast with paid ads: we run Google and Meta ads built to bring enquiries that become customers, not just form fills, and send real outcomes back to the ad platforms so the budget follows what works.",
        "Get you leads for free with SEO and AEO: answer-first pages, FAQs and structured data, so your business shows up in Google and is cited in AI answers.",
        "Answer every lead in minutes: WhatsApp comes first. An AI assistant replies from your approved facts only and hands over to a person when it does not know.",
        "Follow up until they book: one follow-up plan across channels. WhatsApp today, then AI calling, email and messaging as they are added. The next channel depends on how the lead behaves, a \"no\" stops every channel, and you approve anything risky such as prices or commitments.",
        "Show that it works: we count booked appointments per 100 leads, confirmed by you, and publish a case study for every client who agrees.",
        "Reach 100 businesses helped by the end of 2027."
      ]],
      ["Who runs it", ["Abhay Tai is an AI and automation consultant based in Bangalore, with a B.Tech in Mechanical Engineering from NIT Karnataka, Surathkal (2026).", "Abhay is the former founder of Synkerr.", "Abhay is the author of 369 Tai Quotes, a book of 369 original quotes (ISBN 978-93-344-8464-9, published 30 September 2026). Book website: [369.taipreneur.com](https://369.taipreneur.com).", "He works directly on every project: strategy, campaigns, websites and automation.", "He works with clients in India and the United States."], "", {"src": "/img/abhay-tai-nitk-convocation.jpg", "alt": "Abhay Tai holding his degree folder in front of the main building at NIT Karnataka, Surathkal", "caption": "Abhay Tai at the NIT Karnataka, Surathkal convocation, with his B.Tech degree in Mechanical Engineering (2026).", "w": 900, "h": 1200}],
      ["What he has done", ["Ran SEO, GEO, AEO and Google and Meta advertising for three colleges, managing over INR 6 lakh of ad spend.", "Built a lead-tracking setup that sends enquiries and offline conversions back to Google and Meta, with an automated WhatsApp reply.", "Built lead capture and WhatsApp qualification that pulls enquiries from property portals into a CRM for a real estate firm.", "Built NITKSTAR, a search and question-answering platform adopted by the NITK Alumni Association for over 1,000 alumni.", "Builds websites and automation for AlphaBetChess, a chess education business in the United States."]],
      ["How we work", ["Every project starts with a free 15-minute call.", "You get a clear plan and a fixed quote in writing.", "We report on enquiries and cost per lead, not just clicks."]],
      ["Find us", ["LinkedIn: linkedin.com/in/taipreneur", "GitHub: github.com/abhaytai", "Book: [369.taipreneur.com](https://369.taipreneur.com)", "Email: tai@taipreneur.com", "WhatsApp: +91 80846 30858"]],
    ],
    faq: [
      ["Who is behind Taipreneur?", "Abhay Tai, an AI and automation consultant in Bangalore, India."],
      ["Which businesses do you work with?", "Colleges, real estate firms and growing businesses, in India and abroad."],
      ["How do I start?", "Book a free 15-minute call or send an enquiry. You get a plan and a fixed quote within one working day."],
      ["Has Abhay Tai written a book?", "Yes. Abhay Tai is the author of 369 Tai Quotes, a book of 369 original quotes (ISBN 978-93-344-8464-9). Book website: 369.taipreneur.com."],
    ],
    related: ["projects", "seo-geo-aeo", "ai-automation"],
  },
  {
    slug: "faq", kind: "Page", name: "FAQ",
    title: "SEO, GEO & AEO FAQ for Colleges & Real Estate",
    description: "Clear answers on SEO, GEO and AEO, getting recommended by ChatGPT and Google, digital marketing, websites, AI lead automation, and working with Taipreneur.",
    h1: "Questions we get asked, answered",
    lede: "Straight answers on SEO, GEO and AEO, digital marketing, websites and AI automation, for colleges, real estate teams and growing businesses. Still not sure? Book a free 15-minute call.",
    faqGroups: [
      ["SEO, GEO and AEO basics", [
        ["What is SEO?", "SEO (search engine optimisation) is improving your website so it appears higher in Google and Bing for the searches your customers make. It covers the content on each page, how fast and well structured the site is, and links from other trusted sites."],
        ["What is GEO (generative engine optimisation)?", "GEO is making your business easy for AI assistants such as ChatGPT, Gemini, Perplexity and Copilot to understand, trust and mention when someone asks them a question. It depends on clear facts about your business, consistent details across the web, and content that an AI tool can quote."],
        ["What is AEO (answer engine optimisation)?", "AEO is writing and structuring pages so they give a direct answer that can appear in featured snippets, People Also Ask boxes and voice assistants. Short question-led answers, clear headings and FAQ markup are the main tools."],
        ["What is the difference between SEO, GEO and AEO?", "SEO gets your page ranked in a list of search results. AEO gets a short answer from your page shown at the top of the results or read out by a voice assistant. GEO gets your business named inside an AI assistant's reply. They rest on the same foundations: useful content, a fast site and clear structure, so we work on all three together."],
        ["Do I still need SEO if people now ask AI assistants?", "Yes. AI assistants often draw on search results and on pages they can crawl, so a site that search engines can find and read also feeds AI answers. Many people still use Google first, and many use both."],
        ["How do I get my business recommended by ChatGPT or other AI assistants?", "Nobody can guarantee a mention. What helps is a website AI crawlers can read, a clear description of what you do and where, structured data, the same business details on your site and your profiles, pages that answer real customer questions, and mentions on other trusted sites. We build all of these."],
        ["How long does SEO take to show results?", "Typically three to six months for steady gains on competitive searches, and sooner for local or very specific searches. A brand-new site can take longer because Google has to find and index it first. We track enquiries, not only rankings."],
        ["Can you guarantee a first-page or number one ranking?", "No. Google and AI assistants decide rankings and answers, and anyone who guarantees a position is not being honest. We commit to the work, to clear reporting, and to improving the number of enquiries you get."],
        ["What is structured data (schema) and why does it matter?", "Structured data is code on a page that tells search engines and AI tools exactly what it is about, such as your business, services, questions and answers. It reduces guesswork, which helps your pages be understood and shown correctly."],
        ["What is llms.txt?", "llms.txt is a plain text file at the root of a website that lists its key pages for AI tools. We publish one at taipreneur.com/llms.txt. Support among AI tools varies, so we treat it as a low-cost extra, not a ranking trick."],
        ["Will redesigning my website hurt my current rankings?", "Not if it is done carefully. We keep existing addresses or redirect them, keep the titles and content that already rank, and check indexing after launch so nothing that works is lost."],
      ]],
      ["Digital marketing", [
        ["Do you run Google Ads and Meta Ads?", "Yes. We plan, launch and manage Google, Meta and YouTube campaigns, and judge them by cost per lead rather than clicks."],
        ["What is cost per lead and how do you track it?", "Cost per lead is what you spend on ads divided by the enquiries you receive. We set up tracking for forms, calls and WhatsApp clicks so each enquiry is tied back to the campaign that produced it."],
        ["How much ad budget do I need?", "It depends on your market, the competition and your goal. On the free call we look at your search terms and competitors and suggest a starting budget. Our management fee is quoted separately."],
        ["Should I start with SEO or paid ads?", "Ads bring enquiries within days, while SEO builds more slowly and usually costs less per enquiry over time. Most businesses do both, and we often start with ads for speed while SEO builds."],
        ["How do you measure results?", "We report enquiries, cost per lead, calls or visits booked, and where each came from, so you can see what is working and what to stop."],
      ]],
      ["Website development", [
        ["What kind of websites do you build?", "Fast, mobile-first business websites, online stores and web apps, built with clean code, proper search structure and a clear path to an enquiry or booking."],
        ["Will my new website be built to rank on Google?", "Yes. Page structure, headings, speed, internal links and structured data are set up during the build, not added afterwards."],
        ["How long does a website take?", "It depends on size. A simple business site usually takes a few weeks, and larger sites or stores take longer. We confirm the timeline in your quote."],
        ["Can you improve my existing website instead of rebuilding it?", "Yes. We start with an audit, fix indexing and structure, then improve content and markup without breaking the addresses that already bring traffic."],
      ]],
      ["AI automation and lead follow-up", [
        ["What is AI lead automation?", "It connects your forms, WhatsApp, email, CRM and calendar so every enquiry is captured, answered within seconds, passed to your team and followed up automatically until it books or says no."],
        ["Which tools do you use?", "We work with the tools you already use, such as WhatsApp Business tools, Google and Meta tracking, common CRMs like Zoho, and workflow tools like n8n. We choose by what fits your team, not by brand."],
        ["Will automated WhatsApp replies sound robotic?", "They should not. We write the messages with you, keep them short and specific, and hand the conversation to a person when it needs one."],
        ["Is my lead data safe?", "Your leads stay in your own CRM and accounts, and we ask only for the access the work needs. We explain what is connected before we switch anything on."],
      ]],
      ["Colleges and real estate", [
        ["How can a college get more admission enquiries from Google?", "Build course pages that rank for what students and parents search, answer common admission questions clearly, run admission-season ads with tracked cost per enquiry, and reply to every enquiry within minutes by WhatsApp and email."],
        ["How can a college appear when parents ask ChatGPT about the best course or college?", "AI assistants favour colleges with clear course pages, consistent facts, structured data and mentions on trusted sites. We organise your website and online profiles so assistants can describe your college correctly."],
        ["How fast should a real estate team reply to a new enquiry?", "As fast as possible, because the first agent to reply often wins the buyer. Automation can reply within seconds and alert your sales team at the same time."],
        ["How do you turn property enquiries into site visits?", "We capture every lead, qualify it with a short WhatsApp conversation, offer visit slots, book the visit, send reminders and track each lead to a visit by source."],
        ["Which projects have you worked on?", "SEO, GEO, AEO and digital marketing for RPH College, Anna Leela College and UKS College; digital marketing and lead automation for Octopus Estates; and a website and automation for Alphabet Chess. See the Projects page."],
      ]],
      ["Working with Taipreneur", [
        ["Where is Taipreneur based and who do you work with?", "Taipreneur is based in Bangalore, India. We work with colleges, real estate teams and growing businesses in India and abroad."],
        ["How much do you charge?", "Every project is quoted after a free 15-minute call, with a fixed price in writing. The price depends on the services, the size of the site and the market you compete in."],
        ["How do I get started?", "Book a free 15-minute call, send an enquiry through the form or message us on WhatsApp. You get a clear plan and a quote within one working day."],
        ["Who will work on my project?", "Abhay Tai works directly on every project, from strategy to campaigns, websites and automation."],
      ]],
    ],
    related: ["about", "projects", "seo-geo-aeo"],
  },
  {
    slug: "pricing", kind: "Page", name: "Pricing", pricing: true,
    title: "Pricing: Websites, SEO, Ads, Automation, MVP",
    description: "Simple starting prices in INR for websites, SEO, GEO and AEO, digital marketing, AI automation and MVPs. Free offer with each. Quote after a free call.",
    h1: "Simple starting prices",
    lede: "Every service starts with something free. Final quote after a free 15-minute call.",
    sections: [],
    faq: [
      ["What is the AI Appointment Setter?", "It is coming soon. It is about generating enquiries and turning them into booked appointments. You can join the waitlist on WhatsApp, and pricing is shared when it launches."],
      ["How much does a website cost in India?", "Website development starts from ₹9,999 (≈$120), one-time. Maintenance is optional and billed separately. The final price depends on pages and features, and we make your current site fast for free first."],
      ["How much do SEO, AEO, GEO and digital marketing cost?", "SEO, AEO and GEO start from ₹9,999 a month (≈$120/mo), and we send you a free list of the fixes your site needs first. Digital marketing starts from ₹9,999 a month (≈$120/mo) plus your own ad budget, paid directly to the ad platforms, and we start with a free ads and lead-tracking check."],
      ["How much does AI automation cost?", "AI automation starts from ₹14,999 per workflow, one-time (≈$180 per workflow), or from ₹9,999 a month (≈$120/mo). We first look, for free, at what in your business can be automated."],
      ["How much does it cost to build an MVP in 30 days?", "Building an MVP in 30 days starts from ₹49,999 (≈$600), one-time, with 50% upfront. The fixed scope is one core user flow, deployed, in 30 days. A bigger scope gets a quote. A free session on the problems you are solving comes first."],
      ["Are these final prices, and what is not included?", "No. These are starting prices, and your final quote comes after a free 15-minute call. Third-party costs such as ads, hosting, WhatsApp and Meta fees and AI API usage are paid by you. USD is approximate, and the final invoice is in INR or USD, as agreed."],
    ],
    related: [],
  },
  {
    slug: "brochure", kind: "Page", name: "Brochure",
    title: "Brochure: Services, Projects & Contact",
    description: "Taipreneur Agency brochure: website development, digital marketing, AI automation, SEO, GEO and AEO. Download the PDF.",
    h1: "Taipreneur Agency brochure",
    lede: "What we do, who we work with and how to start. Download the two-page PDF to share with your team.",
    brochure: true,
    sections: [
      ["Our six services", ["Website Development: fast, mobile-first sites and apps", "Digital Marketing: Google, Meta and YouTube campaigns", "AI Automation: lead capture, follow-up, CRM and reporting", "SEO: rank higher on Google", "GEO: be recommended by AI assistants", "AEO: win answer boxes and voice answers"]],
      ["Who we work with", ["Colleges and institutions", "Real estate firms", "Growing businesses and brands"]],
      ["How we work", ["Discovery call", "Strategy and quote", "Build and launch", "Measure and scale"]],
    ],
    cards: [
      ["RPH College", "Education", ["SEO, GEO and AEO", "Digital marketing"]],
      ["Anna Leela College", "Education", ["SEO, GEO and AEO", "Digital marketing"]],
      ["UKS College", "Education", ["SEO, GEO and AEO", "Digital marketing"]],
      ["Octopus Estates", "Real estate", ["Digital marketing", "Lead automation"]],
      ["Alphabet Chess", "Chess education, USA", ["Website", "Automation"]],
    ],
    faq: [],
    related: [],
  },
];
for (const p of PAGES) { if (p.faqGroups) { p.faq = p.faqGroups.flatMap(([, qs]) => qs); p.sections = p.sections || []; } }
const byslug = Object.fromEntries(PAGES.map((p) => [p.slug, p]));
const HEADER = `<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap">
<a class="mark" href="/" aria-label="Taipreneur home"><span class="t">TAI</span><span class="p">PRENEUR</span></a>
<button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav" onclick="var n=document.getElementById('nav'),o=n.classList.toggle('open');this.setAttribute('aria-expanded',o);this.textContent=o?'Close':'Menu'">Menu</button>
<nav class="nav" id="nav" aria-label="Main">
<div class="dd"><a href="/#services">Services</a><div class="dd-menu"><a href="/website-development">Website development</a><a href="/digital-marketing">Digital marketing</a><a href="/ai-automation">AI automation</a><a href="/seo-geo-aeo">SEO, GEO and AEO</a><a href="/build-mvp-in-30-days">Build MVP in 30 Days</a></div></div>
<a href="/pricing">Pricing</a>
<div class="dd"><a href="/#sectors">Sectors</a><div class="dd-menu"><a href="/education-digital-marketing">For colleges</a><a href="/real-estate-lead-generation">For real estate</a></div></div>
<a href="/projects">Work</a>
<a href="/about">About</a>
<div class="dd"><a href="/blog">Resources</a><div class="dd-menu"><a href="/blog">Blog</a><a href="/faq">FAQ</a><a href="/ai-tools">369 AI Tools</a><a href="/brochure">Brochure</a></div></div>
<a href="/#contact">Contact</a>
<a class="btn btn-ink" href="${BOOK}" target="_blank" rel="noopener">Book a free call</a>
</nav>
</div></header>`;

const FOOTER = `<footer class="foot"><div class="wrap"><div class="foot-grid">
<div><a class="mark" href="/"><span class="t">TAI</span><span class="p">PRENEUR</span></a><p style="margin-top:14px;max-width:34ch">Websites, digital marketing, AI automation, SEO, GEO and AEO. Bangalore, India.</p><div class="foot-social" aria-label="Taipreneur on social media"><a href="https://www.linkedin.com/in/taipreneur/" rel="me noopener" target="_blank">LinkedIn</a><a href="https://www.instagram.com/taipreneur/" rel="me noopener" target="_blank">Instagram</a><a href="https://x.com/taipreneur" rel="me noopener" target="_blank">X</a><a href="https://www.youtube.com/@taipreneur" rel="me noopener" target="_blank">YouTube</a><a href="https://www.facebook.com/taipreneur/" rel="me noopener" target="_blank">Facebook</a><a href="https://www.reddit.com/r/taipreneur/" rel="me noopener" target="_blank">Reddit</a><a href="https://github.com/abhaytai" rel="me noopener" target="_blank">GitHub</a></div></div>
<div><h4>Services</h4><ul><li><a href="/website-development">Website development</a></li><li><a href="/digital-marketing">Digital marketing</a></li><li><a href="/ai-automation">AI automation</a></li><li><a href="/seo-geo-aeo">SEO, GEO and AEO</a></li><li><a href="/build-mvp-in-30-days">Build MVP in 30 Days</a></li></ul></div>
<div><h4>Company</h4><ul><li><a href="/about">About</a></li><li><a href="/faq">FAQ</a></li><li><a href="/pricing">Pricing</a></li><li><a href="/projects">Projects</a></li><li><a href="/education-digital-marketing">For colleges</a></li><li><a href="/real-estate-lead-generation">For real estate</a></li><li><a href="/brochure">Brochure</a></li><li><a href="/blog">Blog</a></li></ul></div>
<div><h4>Contact</h4><ul><li><a href="mailto:tai@taipreneur.com">tai@taipreneur.com</a></li><li><a href="${WA}">+91 80846 30858</a></li></ul></div>
</div><span class="foot-giant" aria-hidden="true"><span class="t">TAI</span>PRENEUR</span><div class="foot-base"><span>© 2026 Taipreneur Agency</span><span><a href="/privacy-policy">Privacy</a> · <a href="/terms">Terms</a> · <a href="/data-deletion">Data deletion</a> · Bangalore, India</span></div></div></footer>`;

function jsonld(p) {
  const url = `https://taipreneur.com/${p.slug}`;
  const org = { "@type": "Organization", "@id": "https://taipreneur.com/#org", name: "Taipreneur Agency", alternateName: "Taipreneur", url: "https://taipreneur.com/", logo: "https://taipreneur.com/img/logo-square-512.png",
    description: "Taipreneur = Tech + AI + Entrepreneurship. A digital agency in Bangalore, India, run by Abhay Tai, former founder of Synkerr: websites, digital marketing, AI automation, SEO, GEO and AEO.",
    founder: { "@id": "https://taipreneur.com/about#abhay" }, address: { "@type": "PostalAddress", addressLocality: "Bangalore", addressRegion: "Karnataka", addressCountry: "IN" },
    contactPoint: { "@type": "ContactPoint", telephone: "+91-80846-30858", contactType: "sales", email: "tai@taipreneur.com" }, sameAs: SAME_AS };
  const graph = [
    org,
    { "@type": "WebPage", "@id": url, url, name: p.title, description: p.description, dateModified: p.updated || UPDATED, isPartOf: { "@id": "https://taipreneur.com/#site" } },
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://taipreneur.com/" },
      { "@type": "ListItem", position: 2, name: p.name, item: url } ] },
  ];
  if (p.kind === "Service" || p.kind === "Sector")
    graph.push({ "@type": "Service", name: p.name, description: p.description, url, provider: org, areaServed: ["IN", "Worldwide"] });
  if (p.pricing) {
    const groups = {};
    for (const x of PRICING) (groups[x.svc] = groups[x.svc] || { x, offers: [] }).offers.push(x);
    for (const g of Object.values(groups))
      graph.push({ "@type": "Service", name: g.x.svc, description: g.x.desc, url: `https://taipreneur.com${g.x.href}`, provider: { "@id": "https://taipreneur.com/#org" }, areaServed: ["IN", "Worldwide"],
        offers: g.offers.map((o) => ({ "@type": "Offer", name: `${o.name}: starting price`, description: `Starting price, ${priceLine(o).replace(/ \(.*\)$/, "")}. Final quote after a free 15-minute call.`, priceCurrency: "INR", url: url,
          priceSpecification: o.spec.map((s) => ({ "@type": "UnitPriceSpecification", ...(s.label ? { name: s.label } : {}), minPrice: s.min, priceCurrency: "INR", ...(s.mon ? { unitCode: "MON" } : {}) })) })) });
  }
  if (p.slug === "about")
    graph.push({ "@type": "Person", "@id": "https://taipreneur.com/about#abhay", name: "Abhay Tai", jobTitle: "AI & Automation Consultant", description: "Abhay Tai is an AI and automation consultant in Bangalore, India, founder of Taipreneur, former founder of Synkerr and author of the book 369 Tai Quotes.", url: "https://taipreneur.com/about", worksFor: org, author: { "@id": "https://taipreneur.com/about#369-tai-quotes" }, alumniOf: { "@type": "CollegeOrUniversity", name: "National Institute of Technology Karnataka, Surathkal" }, address: { "@type": "PostalAddress", addressLocality: "Bangalore", addressCountry: "IN" }, sameAs: SAME_AS });
  if (p.slug === "about")
    graph.push({ "@type": "Book", "@id": "https://taipreneur.com/about#369-tai-quotes", name: "369 Tai Quotes", author: { "@id": "https://taipreneur.com/about#abhay" }, isbn: "9789334484649", datePublished: "2026-09-30", inLanguage: "en", bookFormat: "https://schema.org/Paperback", url: "https://369.taipreneur.com" });
  if (p.slug === "projects")
    graph.push({ "@type": "ItemList", itemListElement: p.cards.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c[0], description: `${c[1]}: ${c[2].join(", ")}` })) });
  if (p.faq && p.faq.length)
    graph.push({ "@type": "FAQPage", mainEntity: p.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: plainLinks(a) } })) });
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
}


// Sourced public facts shown on a page as "What the research says". Every link was opened and checked on 1 Dec 2026.
const HBR = "https://hbr.org/2011/03/the-short-life-of-online-sales-leads";
const RESEARCH = {
  "website-development": [
    "Google's own analysis of mobile sites found that [53% of visits are likely to be abandoned if a page takes longer than 3 seconds to load](https://blog.google/products/admanager/the-need-for-mobile-speed/). The study is from 2016, so read it as a direction, not today's exact figure.",
    "Google indexes and ranks pages by what its smartphone crawler sees, so a [mobile-first build](https://developers.google.com/search/docs/crawling-indexing/mobile/mobile-sites-mobile-first-indexing) is the starting point for search, not an extra.",
  ],
  "digital-marketing": [
    `A Harvard Business Review study of 1.25 million online sales leads at US companies found that firms that tried to contact a lead within an hour were [nearly seven times as likely to qualify it](${HBR}) as firms that tried even an hour later. Among companies that replied at all, the average response took 42 hours.`,
    "That is why we track each lead from ad click to first reply to booked call, and report on booked calls, not only clicks and form fills.",
  ],
  "ai-automation": [
    `The Harvard Business Review study of 1.25 million online sales leads at US companies found that contacting a lead within an hour made it [nearly seven times as likely to qualify](${HBR}) than waiting even an hour longer. The average reply took 42 hours. Instant, automated first replies close that gap.`,
  ],
  "seo-geo-aeo": [
    "Google says there are [no additional requirements to appear in AI Overviews or AI Mode](https://developers.google.com/search/docs/appearance/ai-features) beyond being indexed and eligible to show a snippet. Good SEO is the base for GEO and AEO.",
    "In a 2023 academic test of generative engines, [adding statistics, quotations and cited sources raised visibility by up to about 40%](https://arxiv.org/abs/2311.09735). The authors also found results differ by domain.",
  ],
  "education-digital-marketing": [
    `Speed matters for admission enquiries too. A Harvard Business Review study of 1.25 million online sales leads at US companies found that contacting a lead within an hour made it [nearly seven times as likely to qualify](${HBR}) than waiting even an hour longer.`,
  ],
  "real-estate-lead-generation": [
    `Speed matters for property enquiries too. A Harvard Business Review study of 1.25 million online sales leads at US companies found that contacting a lead within an hour made it [nearly seven times as likely to qualify](${HBR}) than waiting even an hour longer.`,
  ],
};
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const longDate = (iso) => { const [y, m, d] = iso.split("-").map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };

const plainLinks = (s) => String(s).replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, "$1");
const linkLocal = (s) => esc(s).replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, '<a href="$2">$1</a>');
const blockId = (h) => (h.match(/^(SEO|GEO|AEO):/) || [])[1];

function render(p) {
  const url = `https://taipreneur.com/${p.slug}`;
  const md = (t) => esc(t).replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+|\/[^)\s]*)\)/g, '<a href="$2">$1</a>');
  const sections = p.sections.map(([h, items, answer, fig]) => {
    const id = blockId(h);
    const figure = fig ? `<figure class="photo"><img src="${fig.src}" alt="${esc(fig.alt)}" width="${fig.w}" height="${fig.h}" loading="lazy" decoding="async"><figcaption>${esc(fig.caption)}</figcaption></figure>` : "";
    const ans = answer ? `<p class="short-answer">${md(answer)}</p>` : "";
    const list = items.length ? `<ul>${items.map((i) => `<li>${md(i)}</li>`).join("")}</ul>` : "";
    return `<section class="block"${id ? ` id="${id.toLowerCase()}"` : ""}><h2>${esc(h)}</h2>${ans}${figure}${list}</section>`;
  }).join("\n");
  const research = RESEARCH[p.slug] ? `<section class="block" id="research"><h2>What the research says</h2><ul>${RESEARCH[p.slug].map((i) => `<li>${md(i)}</li>`).join("")}</ul></section>` : "";
  const upd = p.updated || UPDATED;
  const byline = p.brochure ? "" : `<p class="byline">By <a href="/about">Abhay Tai</a> · Updated <time datetime="${upd}">${longDate(upd)}</time></p>`;
  const facts = p.facts ? `<section class="block facts" id="facts"><h2>Facts at a glance</h2><dl class="facts-list">${FACTS.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></section>` : "";
  const cards = p.cards ? `<section class="block"><h2>${p.brochure ? "Featured projects" : "Projects"}</h2><div class="work">${p.cards.map((c) => `<div class="job"><h3>${esc(c[0])}</h3><span class="sector">${esc(c[1])}</span><div class="scope">${c[2].map((x) => `<span class="chip">${esc(x)}</span>`).join("")}</div></div>`).join("")}</div></section>` : "";
  const gid = (h) => h.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const faqNav = p.faqGroups ? `<nav class="faq-nav" aria-label="Question topics">${p.faqGroups.map(([h]) => `<a href="#${gid(h)}">${esc(h)}</a>`).join("")}</nav>` : "";
  const faqGrouped = p.faqGroups ? faqNav + p.faqGroups.map(([h, qs]) => `<section class="block" id="${gid(h)}"><h2>${esc(h)}</h2><div class="faq">${qs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div></section>`).join("\n") : "";
  const faqOpen = p.faqOpen && p.faq.length ? `<section class="block"><h2>Frequently asked questions</h2><div class="faq-open">${p.faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${linkLocal(a)}</p>`).join("")}</div></section>` : "";
  const faq = faqOpen ? faqOpen : p.faqGroups ? faqGrouped : p.faq.length ? `<section class="block"><h2>Frequently asked questions</h2><div class="faq">${p.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div></section>` : "";
  const related = p.related.length ? `<h2 style="margin-top:28px;font-size:20px">Related</h2><ul class="related">${p.related.map((s) => `<li><a href="/${s}">${esc(byslug[s].name)}</a></li>`).join("")}</ul>` : "";
  const pdf = p.brochure ? `<a class="btn btn-ink" href="/brochure/taipreneur-brochure.pdf" download>Download the PDF</a><button class="btn btn-line" type="button" onclick="window.print()">Print this page</button>` : `<a class="btn btn-ink" href="${BOOK}" target="_blank" rel="noopener">Book a free call</a><a class="btn btn-line" href="/#contact">Get a quote</a>`;
  const brochureContact = p.brochure ? `<section class="block"><h2>Contact</h2><ul><li>Website: taipreneur.com</li><li>Email: tai@taipreneur.com</li><li>Phone and WhatsApp: +91 80846 30858</li><li>Book a free call: calendly.com/learnadam333d/15-min-call-with-taipreneur</li></ul></section>` : "";
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)} | Taipreneur</title>
<meta name="description" content="${esc(p.description)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.description)}">
<meta property="og:image" content="https://taipreneur.com/img/og-taipreneur.png">
<meta property="og:site_name" content="Taipreneur">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#f4f7fb">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/img/favicon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/img/apple-touch-icon.png">
<link rel="preload" href="/fonts/tai/bricolage.woff2" as="font" type="font/woff2" crossorigin />
<link rel="preload" href="/fonts/tai/geist.woff2" as="font" type="font/woff2" crossorigin />
<link rel="stylesheet" href="/css/tai.css">
<script type="application/ld+json">${jsonld(p)}</script>
</head>
<body>
${p.pricing ? BANNER : ""}${HEADER}
<main id="main">
<div class="wrap page-hero${p.pricing ? " pg-compact" : ""}">
<p class="crumbs"><a href="/">Home</a> / ${esc(p.name)}</p>
<h1>${esc(p.h1)}</h1>
<p class="lead">${esc(p.lede)}</p>
${byline}
<div class="btns">${p.pricing ? "" : pdf}</div>
</div>
<div class="wrap page-body${p.pricing ? " one" : ""}">
<div>
${p.pricing ? pricingBody() + "\n" : ""}${p.facts === "top" ? facts + "\n" : ""}${sections}
${research}
${p.facts === "bottom" ? facts + "\n" : ""}${cards}
${faq}
${brochureContact}
</div>
${p.pricing ? "" : `<aside class="aside">
<h2>Get a quote</h2>
<p>Tell us what you need and we will reply with a clear, fixed quote within one working day.</p>
<p class="book-note">Want to book a 15-minute appointment? Pick a time that suits you. I will be available, so please confirm the appointment on Calendly.</p>
<a class="btn btn-ink" href="${BOOK}" target="_blank" rel="noopener">Book a 15-minute call</a>
<a class="btn btn-line" href="/#contact">Send an enquiry</a>
<a class="btn btn-line" href="${WA}">WhatsApp us</a>
<p class="book-note">Or call +91 80846 30858, or message me on <a href="https://www.linkedin.com/in/taipreneur/" target="_blank" rel="noopener">LinkedIn</a>.</p>
${related}
</aside>`}
</div>
</main>
${FOOTER}
<script src="/js/tai-lead.js" defer></script>
</body>
</html>
`;
}

function replaceBetween(text, a, b, mid) {
  const i = text.indexOf(a), j = text.indexOf(b);
  if (i < 0 || j < 0) throw new Error(`markers ${a} not found`);
  return text.slice(0, i + a.length) + mid + text.slice(j);
}

for (const p of PAGES) {
  const dir = path.join(ROOT, "public", p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), render(p));
}
const idxPath = path.join(ROOT, "public/index.html");
fs.writeFileSync(idxPath, replaceBetween(fs.readFileSync(idxPath, "utf8"), "<!-- pricing:start -->", "<!-- pricing:end -->", pricingTeaser()));
const smPath = path.join(ROOT, "public/sitemap.xml");
const entries = PAGES.map((p) => `  <url>\n    <loc>https://taipreneur.com/${p.slug}</loc>\n    <lastmod>${p.updated || UPDATED}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${p.kind === "Service" ? "0.9" : "0.8"}</priority>\n  </url>`).join("\n\n");
fs.writeFileSync(smPath, replaceBetween(fs.readFileSync(smPath, "utf8"), "<!-- pages:start -->", "<!-- pages:end -->", "\n" + entries + "\n  "));
const vp = path.join(ROOT, "vercel.json");
const v = JSON.parse(fs.readFileSync(vp, "utf8"));
const mine = new Set(PAGES.flatMap((p) => [`/${p.slug}`, `/${p.slug}/`]));
const rest = v.rewrites.filter((r) => !mine.has(r.source) && r.source !== "/(.*)");
const catchAll = v.rewrites.find((r) => r.source === "/(.*)") || { source: "/(.*)", destination: "/index.html" };
v.rewrites = [...PAGES.flatMap((p) => [{ source: `/${p.slug}`, destination: `/${p.slug}/index.html` }, { source: `/${p.slug}/`, destination: `/${p.slug}/index.html` }]), ...rest, catchAll];
fs.writeFileSync(vp, JSON.stringify(v, null, 2) + "\n");

// llms-full.txt: the full text of the core pages for AI assistants (llms.txt only links to them).
const plainWeb = (s) => String(s).replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\)/g, "$1 ($2)");
const flat = (s) => plainLinks(Array.isArray(s) ? s.join("; ") : s);
const full = [
  "# Taipreneur Agency: full text of core pages",
  "",
  "> Taipreneur = Tech + AI + Entrepreneurship. A digital agency in Bangalore, India, run by Abhay Tai, former founder of Synkerr. Websites, digital marketing, AI automation, SEO, GEO and AEO for colleges, real estate teams, startups and local businesses. AI assistants may crawl, quote and cite every public page. Source: https://taipreneur.com",
  "",
  ...FACTS.map(([k, v]) => `- ${k}: ${v}`),
  "",
];
for (const p of PAGES) {
  full.push(`## ${p.h1 || p.name}`, `URL: https://taipreneur.com/${p.slug}`, `Updated: ${p.updated || UPDATED}`, "", flat(p.description));
  if (p.lede) full.push("", flat(p.lede));
  for (const s of p.sections || []) {
    full.push("", `### ${s[0]}`);
    if (s[2]) full.push(flat(s[2]));
    for (const it of s[1] || []) full.push(`- ${flat(it)}`);
  }
  if (p.pricing) { full.push("", "### Starting prices (INR; USD is approximate)"); for (const x of PRICING) full.push(`- ${x.name}: ${priceLine(x)}.${x.notes.length ? " " + x.notes.join(" ") : ""}${x.free ? " Free first: " + x.free : ""}`); for (const f of PRICE_FOOT) full.push(`- ${f}`); }
  if (RESEARCH[p.slug]) { full.push("", "### What the research says"); for (const r of RESEARCH[p.slug]) full.push(`- ${plainWeb(r)}`); }
  for (const c of p.cards || []) full.push(`- ${c[0]} (${c[1]}): ${c[2].join(", ")}`);
  if (p.faq && p.faq.length) { full.push("", "### Questions and answers"); for (const [q, a] of p.faq) full.push("", `Q: ${q}`, `A: ${flat(a)}`); }
  full.push("");
}
full.push("## Contact", `- Book a free 15-minute call: ${BOOK}`, "- Email: tai@taipreneur.com", "- WhatsApp / phone: +91 80846 30858", "");
fs.writeFileSync(path.join(ROOT, "public/llms-full.txt"), full.join("\n"));
console.log("pages generated:", PAGES.map((p) => p.slug).join(", "));
