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
