/**
 * "After hours" — the short BayBookedAI film shown at the top of /v2.
 * The same fictional story as the full story player: Mike Reynolds calls
 * Ridgeview Auto Care after closing, and BayBookedAI books him in.
 * Times are in seconds. Audio: /v2/film.mp3 (voices are synthetic demo voices).
 */

export const FILM_AUDIO = "/v2/film.mp3";

export type FilmSceneId =
  | "open"
  | "ring"
  | "missed"
  | "forward"
  | "connected"
  | "collect"
  | "slot"
  | "confirmed"
  | "email"
  | "morning"
  | "tagline"
  | "end";

export const FILM_SCENES: { id: FilmSceneId; start: number }[] = [
  { id: "open", start: 0 },
  { id: "ring", start: 3.6 },
  { id: "missed", start: 7.4 },
  { id: "forward", start: 9.0 },
  { id: "connected", start: 11.0 },
  { id: "collect", start: 15.2 },
  { id: "slot", start: 21.6 },
  { id: "confirmed", start: 26.2 },
  { id: "email", start: 29.6 },
  { id: "morning", start: 32.6 },
  { id: "tagline", start: 38.6 },
  { id: "end", start: 43.6 },
];

export const FILM_DURATION = 46.6;

/** Spoken lines and when they start; `end` comes from the generated audio. */
export const FILM_LINES = [
  { id: "a1", speaker: "ai", text: "Thanks for calling Ridgeview Auto Care. How can I help?", start: 11.5, end: 14.45 },
  { id: "c1", speaker: "caller", text: "Hi, my check engine light just came on.", start: 15.6, end: 18.03 },
  { id: "c2", speaker: "caller", text: "It's a 2019 Toyota Camry.", start: 18.6, end: 20.76 },
  { id: "a2", speaker: "ai", text: "Mike, can you come in tomorrow at 9:30 AM?", start: 21.9, end: 24.5 },
  { id: "c3", speaker: "caller", text: "Yes, please.", start: 25.1, end: 26.01 },
  { id: "a3", speaker: "ai", text: "Perfect! Your appointment is confirmed.", start: 26.5, end: 28.57 },
] as const;

/** The beats shown under the film; each lights up as the film reaches it. */
export const FILM_BEATS = [
  { label: "Customer calls", at: 0.4 },
  { label: "Shop misses it", at: 7.4 },
  { label: "BayBookedAI picks up", at: 9.0 },
  { label: "Appointment booked", at: 21.6 },
  { label: "Confirmation sent", at: 29.6 },
  { label: "Team follows up next morning", at: 32.6 },
] as const;
