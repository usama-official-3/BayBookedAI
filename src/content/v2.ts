/**
 * BayBookedAI — Version 2 demo content.
 *
 * Labels, statuses, field names and email formats mirror the real
 * BayBookedAI app (apps/web in the product repo). Every person, phone
 * number, email and shop below is fictional demo data.
 */

export const SHOP = {
  name: "Ridgeview Auto Care",
  location: "Main St",
  address: "1420 Ridgeview Ave, Springfield",
  phone: "(555) 010-2048",
  aiNumber: "(555) 010-7700",
  timezone: "America/Chicago",
  owner: { first: "Paul", initials: "PM" },
} as const;

export const AGENT = {
  name: "Sarah",
  voice: "Coral (female)",
  speechMode: "Live (full duplex)",
  greeting: `Thanks for calling ${SHOP.name}, this is Sarah. How can I help you today?`,
} as const;

export const CALLER = {
  name: "Mike Reynolds",
  phone: "(555) 214-8890",
  email: "mike.reynolds@example.com",
  vehicle: "2019 Toyota Camry",
  concern: "Check engine light on, running rough",
  service: "Check engine diagnostic",
  when: "Tue, Dec 15 · 9:30 AM",
  whenRange: "9:30–10:30",
} as const;

/* ---------- The demo call (audio: /v2/demo-call.mp3) ---------- */

export type Speaker = "ai" | "caller";
export type CallLine = { speaker: Speaker; text: string; start: number; end: number };

/** Timings in seconds, generated together with the audio file. */
export const CALL_AUDIO = "/v2/demo-call.mp3";
export const CALL_DURATION = 48.32;
export const CALL_LINES: CallLine[] = [
  { speaker: "ai", text: "Thanks for calling Ridgeview Auto Care, this is Sarah. How can I help you today?", start: 0, end: 4.2 },
  { speaker: "caller", text: "Hi. My check engine light just came on, and the car's running a little rough.", start: 4.62, end: 9.46 },
  { speaker: "ai", text: "Sorry to hear that. I can get you in for a diagnostic. Can I get your name?", start: 9.96, end: 14.43 },
  { speaker: "caller", text: "Sure, it's Mike Reynolds.", start: 14.85, end: 16.31 },
  { speaker: "ai", text: "Thanks, Mike. What's the year, make, and model?", start: 16.81, end: 19.14 },
  { speaker: "caller", text: "It's a 2019 Toyota Camry.", start: 19.56, end: 21.71 },
  { speaker: "ai", text: "Got it. And what's the best email for your confirmation?", start: 22.21, end: 25.06 },
  { speaker: "caller", text: "It's mike.reynolds@example.com.", start: 25.48, end: 28.37 },
  { speaker: "ai", text: "Great. I have Tuesday at 9:30 or 11:00 open for a drop-off. Which works better?", start: 28.87, end: 34.77 },
  { speaker: "caller", text: "9:30 is perfect.", start: 35.19, end: 36.67 },
  {
    speaker: "ai",
    text: "You're all set, Mike. Check engine diagnostic for your 2019 Camry, Tuesday at 9:30 AM. I'm sending your confirmation email now.",
    start: 37.17,
    end: 46.34,
  },
  { speaker: "caller", text: "Awesome, thanks!", start: 46.76, end: 47.82 },
];

/** When each "What we collected" field is known (seconds into the call). */
export const COLLECTED_AT = {
  phone: 0.5, // caller ID
  concern: 9.4,
  name: 16.3,
  vehicle: 21.7,
  email: 28.4,
  slot: 36.7,
} as const;

/* ---------- The story chapters ---------- */

export const CHAPTERS = [
  {
    id: "call",
    n: "01",
    title: "A customer calls the shop",
    body: "Mike's check engine light just came on. He calls the shop — but every advisor is with a customer.",
    duration: 7.5,
  },
  {
    id: "transfer",
    n: "02",
    title: "No answer. BayBookedAI picks up.",
    body: "The shop forwards unanswered calls to its AI number. Sarah, the shop's AI receptionist, answers on the first ring.",
    duration: 6,
  },
  {
    id: "conversation",
    n: "03",
    title: "A real conversation",
    body: "Sarah listens, asks the right questions and collects everything the shop needs — name, vehicle, concern and email.",
    duration: CALL_DURATION + 0.8,
  },
  {
    id: "booking",
    n: "04",
    title: "Booked into a real open slot",
    body: "She checks live availability and books the drop-off. No invented times — only slots the shop really has.",
    duration: 9,
  },
  {
    id: "notify",
    n: "05",
    title: "Confirmation sent",
    body: "Mike gets his confirmation email. The owner sees the booking land in notifications.",
    duration: 8.5,
  },
  {
    id: "dashboard",
    n: "06",
    title: "Your dashboard, updated",
    body: "The call, the transcript, the customer, the vehicle and the appointment — all in the BayBookedAI dashboard.",
    duration: 10,
  },
] as const;

export type ChapterId = (typeof CHAPTERS)[number]["id"];

/* ---------- Real product labels ---------- */

export const OWNER_NAV = ["Dashboard", "Appointments", "Calls", "Customers", "Settings"] as const;

export const ALWAYS_ON_RULES = [
  "Won’t invent open appointment times — only real availability",
  "Won’t say a booking is confirmed unless it really is",
  "Bookings are drop-offs only — no fake repair start/finish times",
  "Only quotes prices written in your instructions (none listed = no prices)",
  "Won’t fake a transfer or ignore recording consent rules",
] as const;

export const ANSWER_MODES = [
  { label: "When we miss the call", hint: "Staff first — AI if no answer or busy" },
  { label: "Only after hours", hint: "AI covers nights and weekends" },
  { label: "AI answers every call", hint: "All calls go to AI" },
  { label: "Turn AI off", hint: "Staff only for now" },
] as const;

export const SPEECH_MODES = ["Live (full duplex)", "Voice to voice", "Voice to text"] as const;

/**
 * The real voice catalog. Google voices have an official public sample
 * (the same sources the dashboard's "Play sample" uses); OpenAI voices are
 * generated live in the dashboard, so they have no static sample here.
 */
const GOOGLE_SAMPLE = "https://docs.cloud.google.com/static/text-to-speech/docs/audio";
export const VOICES = [
  { label: "Coral (female)", provider: "OpenAI", recommended: true },
  { label: "Nova (female)", provider: "OpenAI" },
  { label: "Marin (female)", provider: "OpenAI" },
  { label: "Shimmer (female)", provider: "OpenAI" },
  { label: "Sage (female)", provider: "OpenAI" },
  { label: "Ballad (neutral)", provider: "OpenAI" },
  { label: "Alloy (neutral)", provider: "OpenAI" },
  { label: "Echo (male)", provider: "OpenAI" },
  { label: "Cedar (male)", provider: "OpenAI" },
  { label: "Aoede (female)", provider: "Google", sample: `${GOOGLE_SAMPLE}/en-US-Chirp3-HD-Aoede.wav` },
  { label: "Charon (male)", provider: "Google", sample: `${GOOGLE_SAMPLE}/en-US-Chirp3-HD-Charon.wav` },
  { label: "Journey O (female)", provider: "Google", sample: `${GOOGLE_SAMPLE}/en-US-Journey-O.wav` },
  { label: "Journey D (male)", provider: "Google", sample: `${GOOGLE_SAMPLE}/en-US-Journey-D.wav` },
  { label: "Neural2 F (female)", provider: "Google", sample: `${GOOGLE_SAMPLE}/en-US-Neural2-F.wav` },
  { label: "Neural2 J (male)", provider: "Google", sample: `${GOOGLE_SAMPLE}/en-US-Neural2-J.wav` },
  { label: "Joanna (female)", provider: "Amazon Polly" },
  { label: "Matthew (male)", provider: "Amazon Polly" },
] as { label: string; provider: string; recommended?: boolean; sample?: string }[];

export const INSTRUCTIONS_PREVIEW = `Greeting: Thanks for calling {{shop_name}}, this is {{agent_name}}. How can I help you today?

You are the front desk for {{shop_name}}. Be warm, brief and clear.
• Collect the caller's name, vehicle (year, make, model) and concern.
• Offer only real open times from the calendar — never invent one.
• Bookings are drop-offs. Confirm the day and time before booking.
• Send the confirmation to the email the caller gives you.
• Hours: {{hours}} · Services: {{categories}}`;

/* ---------- Demo records ---------- */

export type Tone = "success" | "warning" | "danger" | "info" | "neutral";

export const CALL_ROWS = [
  { caller: CALLER.phone, name: CALLER.name, started: "Today 2:14 PM", duration: "48s", status: "Completed", booking: "Confirmed", demo: true },
  { caller: "(555) 380-1174", name: "Sam Ortiz", started: "Today 11:02 AM", duration: "95s", status: "Completed", booking: "Confirmed" },
  { caller: "(555) 662-0931", name: "Aisha Rahman", started: "Today 9:47 AM", duration: "71s", status: "Completed", booking: "Callback needed" },
  { caller: "(555) 417-2286", name: "Chris Lee", started: "Yesterday 5:58 PM", duration: "40s", status: "Completed", booking: "No booking" },
  { caller: "(555) 905-4410", name: "Unknown caller", started: "Yesterday 7:21 AM", duration: "0s", status: "Missed", booking: "No booking" },
] as const;

export const APPOINTMENTS = [
  { customer: CALLER.name, source: "AI booked", service: CALLER.service, when: "2026-12-15 09:30", status: "Confirmed", group: "upcoming", isNew: true },
  { customer: "Sam Ortiz", source: "AI booked", service: "Brake inspection", when: "2026-12-15 08:00", status: "Confirmed", group: "upcoming" },
  { customer: "Priya Shah", source: "Manual", service: "Oil change", when: "2026-12-15 13:00", status: "Scheduled", group: "upcoming" },
  { customer: "Aisha Rahman", source: "AI booked", service: "Inspection", when: "2026-12-12 13:30", status: "Completed", group: "completed" },
  { customer: "Chris Lee", source: "Imported", service: "Brakes", when: "2026-12-11 10:00", status: "Cancelled", group: "cancelled" },
  { customer: "Dana Whitfield", source: "AI booked", service: "Oil change", when: "2026-12-10 15:00", status: "No show", group: "noshow" },
] as const;

export const CUSTOMERS = [
  { name: CALLER.name, phone: "+15552148890", email: CALLER.email, type: "New", vehicle: CALLER.vehicle },
  { name: "Sam Ortiz", phone: "+15553801174", email: "sam.ortiz@example.com", type: "Returning", vehicle: "2019 Honda Accord" },
  { name: "Priya Shah", phone: "+15558823409", email: "priya.s@example.com", type: "Returning", vehicle: "2021 Hyundai Tucson" },
  { name: "Aisha Rahman", phone: "+15556620931", email: "aisha.r@example.com", type: "New", vehicle: "2018 Toyota Camry" },
  { name: "Chris Lee", phone: "+15554172286", email: "chris.lee@example.com", type: "Returning", vehicle: "2017 Ford F-150" },
] as const;

export const CATEGORIES = [
  { name: "Oil change", duration: 60 },
  { name: "Brakes", duration: 90 },
  { name: "Inspection", duration: 30 },
  { name: "Check engine diagnostic", duration: 60 },
] as const;

export const WEEK = [
  { day: "Sunday", open: null },
  { day: "Monday", open: "8:00 AM – 6:00 PM" },
  { day: "Tuesday", open: "8:00 AM – 6:00 PM" },
  { day: "Wednesday", open: "8:00 AM – 6:00 PM" },
  { day: "Thursday", open: "8:00 AM – 6:00 PM" },
  { day: "Friday", open: "8:00 AM – 6:00 PM" },
  { day: "Saturday", open: "9:00 AM – 2:00 PM" },
] as const;

/** Daily call volume for the analytics preview (fictional). */
export const VOLUME = {
  days: ["Dec 8", "Dec 9", "Dec 10", "Dec 11", "Dec 12", "Dec 13", "Dec 14"],
  incoming: [11, 14, 9, 16, 13, 7, 14],
  aiAnswered: [6, 8, 5, 9, 7, 7, 9],
  recovered: [2, 3, 1, 4, 3, 2, 3],
};
