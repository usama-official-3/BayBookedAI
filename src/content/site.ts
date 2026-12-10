/**
 * All landing-page copy in one place.
 * Text comes from the current BayBookedAI landing page so the client sees
 * the same story — only the design is new.
 *
 * Links: this is a standalone design demo. Section links scroll within the page;
 * app links (login, pricing, demo booking) point at APP_URL so they can be
 * wired to the real app later by changing one value.
 */
export const APP_URL = "#";

export const NAV_LINKS = [
  { href: "#how-it-works", label: "How It Works" },
  { href: "#features", label: "Features" },
  { href: `${APP_URL}`, label: "Pricing" },
] as const;

export const RESOURCE_LINKS = [
  { href: "#faq", label: "FAQ", hint: "Common questions" },
  { href: `${APP_URL}`, label: "Contact", hint: "Talk to our team" },
  { href: `${APP_URL}`, label: "AI demo", hint: "Try the receptionist", badge: "New" },
] as const;

export const CTA_LINKS = {
  bookDemo: "#book-demo",
  login: `${APP_URL}`,
  watch: "#how-it-works",
} as const;

export const HERO = {
  eyebrow: "AI Receptionist for Auto Repair Shops",
  titleLine1: "Never Miss Another",
  titleLine2: "Customer Call.",
  body: "BayBookedAI answers your calls, schedules appointments, collects customer info, and keeps your bays full — 24/7.",
  valuePoints: [
    { icon: "calendar", label: "Book More Appointments" },
    { icon: "chart", label: "Recover Lost Revenue" },
    { icon: "zap", label: "Works 24/7" },
  ],
  primaryCta: "Book a Demo",
  secondaryCta: "Watch How It Works",
  secondaryCtaMeta: "1:30",
  socialProofStrong: "500+ auto shops",
  socialProofRest: "trust BayBookedAI to keep their phones & schedules running.",
} as const;

/** The 4 call steps from the original "Incoming Call…" card — now animated live. */
export const CALL_STEPS = [
  "Answers Instantly",
  "Collects Vehicle & Concern",
  "Books the Appointment",
  "Sends Confirmation (Text & Email)",
] as const;

/** Scripted demo call shown in the hero console. */
export const DEMO_CALL = {
  caller: "Mike Reynolds",
  number: "(555) 214-8890",
  answeredIn: "0.8s",
  transcript: [
    { from: "ai", text: "Thanks for calling Hyperion Auto! How can I help?" },
    { from: "caller", text: "Hi — my check engine light just came on." },
    { from: "ai", text: "I can help with that. What's the year, make and model?" },
    { from: "caller", text: "It's a 2019 Toyota Camry." },
    { from: "ai", text: "Got it. I have tomorrow at 9:30 AM open. Does that work?" },
    { from: "caller", text: "Perfect, book it." },
  ],
  vehicle: { year: "2019", model: "Toyota Camry", concern: "Check engine light" },
  booking: { day: "Tue, Dec 15", time: "9:30 AM", bay: "Bay 2" },
} as const;

export const SOFTWARE = ["Tekmetric", "Shop-Ware", "Mitchell 1", "CCC ONE"] as const;

export const MARQUEE = [
  "Answers every call instantly",
  "Nights, weekends & holidays",
  "Keeps your existing number",
  "Service & collision calls",
  "Text + email confirmations",
  "Live transfer to your team",
  "Recordings & transcripts",
  "Setup in under 10 minutes",
] as const;

export const HOW = {
  eyebrow: "Simple Setup. Big Results.",
  titleA: "How BayBooked",
  titleAccent: "AI",
  titleB: " Works",
  body: "Get started in days, not months. No complex setup required.",
  steps: [
    {
      n: "01",
      title: "Connect Your Phone",
      body: "Forward your shop's phone number to BayBookedAI.",
    },
    {
      n: "02",
      title: "We Handle the Calls",
      body: "Our AI answers, gathers customer & vehicle info, and books appointments.",
    },
    {
      n: "03",
      title: "Stay in Control",
      body: "See all calls, bookings, and insights in your dashboard.",
    },
  ],
} as const;

export const FEATURES = {
  titleA: "Built for Auto Shops.",
  titleAccent: "Designed to Grow.",
  body: "More bookings. Happier customers. A shop that never misses an opportunity.",
  items: {
    appointments: { title: "More Appointments", body: "Turn missed calls into booked ROs." },
    revenue: {
      title: "Recover Lost Revenue",
      body: "Recapture the $10K–$50K+ per month in business most shops lose.",
    },
    availability: {
      title: "24/7 Availability",
      body: "Answers calls nights, weekends, and holidays.",
    },
    customers: {
      title: "Happier Customers",
      body: "Fast, professional, and consistent every time.",
    },
    insights: {
      title: "Shop Insights",
      body: "Track calls, bookings, and conversion rates.",
    },
  },
} as const;

export const TESTIMONIAL = {
  quote:
    "BayBookedAI has been a game changer. We're booking 20–30% more appointments a month and we don't miss calls anymore — it basically pays for itself.",
  name: "Paul M.",
  role: "Owner, Hyperion Auto Repair",
  image: "/images/paul.jpg",
} as const;

export const STATS = [
  { prefix: "+", value: 30, suffix: "%", label: "More Bookings" },
  { prefix: "$", value: 20, suffix: "K+", label: "Recovered Revenue (Est. Monthly)" },
  { prefix: "", value: 500, suffix: "+", label: "Shops Onboarded" },
] as const;

export const FAQ = {
  eyebrow: "FAQ",
  title: "Common Questions",
  body: "Everything you need to know about BayBookedAI.",
  items: [
    {
      q: "Will it integrate with my shop management system?",
      a: "You don't need an integration to launch. Keep Tekmetric, Shop-Ware, Mitchell, or CCC. BayBookedAI books into its own reserved slots and texts your advisors — they enter jobs into your existing software when ready.",
    },
    {
      q: "Can it handle both service and collision calls?",
      a: "Yes. The AI collects vehicle details, concern, and preferred drop-off times for both service and collision estimate calls, then notifies your team. Complex insurance or status questions can transfer to a designated employee.",
    },
    {
      q: "How does it know my availability?",
      a: "You set your shop hours, reserved booking slots, and daily limits in the dashboard. BayBookedAI only offers times you've opened — and you can pause booking anytime.",
    },
    {
      q: "Can I listen to the calls?",
      a: "Yes. With proper recording consent and disclosure, owners can play recordings, read transcripts, and review summaries in the Calls section of the dashboard.",
    },
    {
      q: "How long does setup take?",
      a: "Most shops connect a number, set hours and booking limits, customize the greeting, and place a test call in under 10 minutes. No AI prompt engineering required.",
    },
  ],
} as const;

export const FINAL_CTA = {
  line1: "Keep Your Phones Answered.",
  line2: "Your Bays Full. And Your Shop Growing.",
  bullets: ["Quick Setup", "No Long-Term Contract", "Built for Auto Repair Shops"],
  button: "Book a Demo",
} as const;

export const FOOTER = {
  blurb: "An AI receptionist for repair shops, collision centers, and tire stores.",
  columns: [
    {
      title: "Product",
      links: ["Features", "Pricing", "Interactive demo", "Book a demo"],
    },
    {
      title: "Shop workspace",
      links: ["Owner login", "Create account", "Dashboard"],
    },
    {
      title: "Legal",
      links: ["Privacy", "Terms", "Contact", "FAQ"],
    },
  ],
  legal:
    "© 2026 BayBookedAI. Illustrative figures on marketing pages are scenarios — not verified industry averages.",
} as const;
