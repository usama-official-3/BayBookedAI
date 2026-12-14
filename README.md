# BayBookedAI — Premium Landing Page (Design v2, light mode)

A standalone, animated redesign of the BayBookedAI landing page.
It is fully separate from the main app (`D:\TUNDE-AI`). Nothing there was changed.

## Run it

```bash
npm install      # only the first time
npm run dev      # then open http://localhost:3000
```

`npm run dev` is a development build and is much slower to load. To judge speed, or to show the client, use the production build:

```bash
npm run build
npm start
```

## Sections (same content and order as the current page)

1. **Navbar**: a floating pill that turns frosted white on scroll, a reading-progress bar, and a Resources dropdown. On mobile and tablet a side drawer slides in from the right, with staggered links. It closes with Escape or a click outside, locks page scroll while open, and returns focus to the menu button.
2. **Hero**: a softly blurred workshop video plays behind the receptionist card while a live AI call plays out: it rings and gets answered, the transcript runs, the vehicle is captured, the appointment is booked (with a confetti burst), and a text confirmation goes out. The 4 steps from the original "Incoming Call" card become a live checklist.
3. **Highlights ticker**: an infinite marquee, plus the "Keep your shop software" strip.
4. **How it works**: 3 steps with a progress rail that fills as you scroll, and a mini animation in each card.
5. **Features bento**: calendar slots that fill with bookings, a revenue chart that draws itself, a 24/7 orbit, a happy customer chat, and an insights ring.
6. **Testimonial and stats**: Paul's quote reveals word by word, and the stats count up.
7. **FAQ**: an animated accordion with a sticky heading.
8. **Final CTA**: a dark navy card with the night shop photo, a waveform and a light beam. It is the one deliberate dark accent on the light page.
9. **Footer**.

## Where to change things

| What | File |
|---|---|
| All text, links and numbers | `src/content/site.ts` |
| Links to the real app (login, pricing, demo) | `APP_URL` in `src/content/site.ts` |
| Colors, fonts, animation keyframes | `src/app/globals.css` |
| Hero call script and timing | `DEMO_CALL` in `site.ts`, `src/components/hero/use-call-timeline.ts` |
| Hero video | `public/video/stage-workshop.mp4` + `stage-workshop-poster.jpg` |

## Responsive and accessibility

- Tested at 360, 390, 768, 1024, 1440, 1920 and 2560 px wide, with no horizontal scrolling at any of them.
- On very large monitors (1920 px and up) the whole layout scales up a little.
- With the OS "reduce motion" setting on, the video doesn't autoplay, the call shows as a finished still, and scroll effects are off.
- The hero call animation and the video pause while off-screen, to save battery and CPU.

## Performance

- Only `transform` and `opacity` are animated. There are no animated blurs and no smooth-scroll library, so scrolling stays native and smooth.
- The video (about 400 KB) loads only when the hero is visible, and the blur is baked into the file.
- Lower sections use `content-visibility: auto`, so the browser renders them only when they come near the screen.
- Measured on the production build on a phone-sized screen with 4× CPU throttling: about 60 fps while scrolling, with no long frames.

## Assets and licenses

- Receptionist, Paul, night shop and logo images: copied from the client's own brand folder.
- Hero background video: "The moving wheels of a car on a lifter" by Artem Podrez on Pexels
  (https://www.pexels.com/video/the-moving-wheels-of-a-car-on-a-lifter-8986875/), under the
  Pexels License (free for commercial use, no attribution required). It has been re-encoded
  smaller and pre-blurred (about 400 KB MP4).
- The figures shown (+30%, $20K+, 500+) are carried over from the current page. Its footer notes
  that they are illustrative scenarios.

## Version 2 — the cinematic product story (`/v2`)

Version 1 (`/`) is unchanged apart from one link: **Explore Version 2** in the navbar
(and in the Resources menu between 1024 and 1279 px, and in the mobile menu).

`/v2` opens with **"After hours"**, a short cinematic film that fills the whole first screen
(`src/components/v2/film/`, script and timing in `src/content/film.ts`). It runs about 47 seconds:
Mike calls from his car → the closed shop's phone rings with no answer → "No answer. BayBookedAI
picks up." (the call forwards to Sarah, the AI receptionist) → details collected → slot picked →
confirmed → confirmation email → next morning the team finds the booking on today's schedule → taglines.
Real stock footage (Mike in his car, the mechanic the next morning) sits behind the story; the cards,
captions and phone are built in code, so they stay sharp, and phones get a portrait layout. It plays
silently while on screen; **Play with sound** adds the voices, a ring, soft chimes and a quiet
synthesized pad (`public/v2/film.mp3`). The footage fills the screen edge to edge; in the wide
layout the story's side margins line up with the navbar's content edges, and every section below
uses the same width as the navbar.

After the film come "What happens when you can't pick up?" (without vs. with), the full call, a
features grid, the product explorer and the closing call to action.

The full call is the six-chapter story player:

1. **Story player** (`src/components/v2/story/`), six chapters on one clock:
   customer calls → shop misses it → AI answers → the conversation → booked into a real
   open slot → confirmation email and notification → the owner's dashboard updates.
   - It plays muted visuals while on screen and pauses when scrolled away.
   - **Sound is off until the visitor turns it on.** With sound on, the conversation follows
     the audio clock, so the transcript stays in sync. Chapter 1 adds a soft ringback tone.
   - Reduced-motion users see the finished dashboard as a still until they press play.
   - The stage is drawn at a fixed design size (1180×640 wide, 420×760 tall) and scaled to fit.
2. **Product explorer** (`src/components/v2/product-explorer.tsx`): Agent (voice catalog,
   Play sample, answer mode, script, always-on rules), Calls (with recording and transcript),
   Appointments (filters and detail tabs), Customers (search), Availability, Analytics.

Labels, statuses, field names and email text mirror the real BayBookedAI app. All demo
content is in `src/content/v2.ts`. Every name, phone number and email is fictional
(`@example.com`, `555` numbers).

**Nothing on `/v2` connects to a live system.** No calls, bookings, emails or publishes happen;
the buttons that would do so show a "Demo only" message.

V2 has its own light/dark toggle in its navbar. It shares the saved choice with Version 1, so a visitor's theme carries across both pages.

V2 styles live in `src/app/v2/v2.css` and are scoped under `.v2`. The dashboard previews use
the app's own tokens (`--color-app-*` in `globals.css`) and its Source Sans 3 typeface, and stay
light in both themes.

### V2 assets

- `public/v2/welcome-banner.jpg`: the dashboard's own welcome banner, copied from the client's app.
- `public/v2/film-caller.mp4` / `film-caller.jpg`: "Young man on a car talking on cell phone"
  (Mixkit #36050) and `public/v2/film-morning.mp4` / `film-morning.jpg`: "Mechanic checking a car
  motor" (Mixkit #24193). Both are from https://mixkit.co under the Mixkit Stock Video Free License
  (free for commercial use, no attribution required); trimmed to 10 seconds, colour-graded and
  re-encoded without sound.
- `public/v2/film.mp3`: the film soundtrack. Voices are Kokoro-82M (Apache-2.0); the ring,
  chimes and pad are synthesized for this page.
- `public/v2/demo-call.mp3`: the demo conversation, generated offline with the open-source
  Kokoro-82M text-to-speech model (Apache-2.0). It is a synthetic stand-in, not the voice the
  product uses on calls.
- The Google "Play sample" clips load from Google's public Text-to-Speech documentation.
  OpenAI and Amazon voices don't have public samples, so for those the button points to the dashboard.
