# Happy New Year 2027 — A Wish from Mirshad

A cinematic, mobile-first New Year greeting experience. Visitors choose how they know
Mirshad, unwrap a wish written for them, and step into a midnight sky full of fireworks.

> **Live site (once deployed):** https://mirshadhussain.github.io/happy-new-year-2027/

---

## The experience

| Stage | What happens |
| --- | --- |
| **1. Welcome** | A quiet midnight scene with champagne-gold typography and ambient fireworks. One clear invitation: _Continue_. |
| **2. Relationship** | Six glass cards — Best Friend, Close Friend, Someone Special, Family, Friend, Just Visiting — plus _Skip & Surprise Me_. |
| **3. Message** | A personal letter with its own voice and closing, signed by Mirshad. Visitors can change their answer or _Light up the sky_. |
| **4. Celebration** | A fireworks finale, a dedication, a gratitude note, and three actions: _Replay Experience_, _Change Relationship_ and _Share the wish_. |

Every relationship has a distinct message, and skipping resolves to a complete universal
wish — the experience can never render an empty or broken greeting.

## Highlights

- **Design system** — midnight-navy and champagne-gold palette, ivory typography, Playfair
  Display + Manrope (self-hosted), glass panels, layered lighting and generous negative space.
- **Custom fireworks engine** — a dependency-free Canvas 2D particle system with `ambient`,
  `calm` and `finale` modes. DPR is capped, particle budgets scale with viewport size, the
  loop pauses when the tab is hidden, and tapping or clicking during the finale launches a
  firework.
- **Opt-in sound** — ambient music is synthesized live with the Web Audio API. It is muted by
  default and only starts after the visitor presses the sound button. No audio files are
  downloaded and nothing plays automatically.
- **Reduced motion** — when `prefers-reduced-motion: reduce` is set, the fireworks canvas is
  not mounted, transitions collapse to gentle fades and CSS animations are disabled.
- **Accessible** — semantic landmarks and headings, focus moved to each stage's heading,
  visible focus rings, 44px+ touch targets, `aria-pressed` state on cards and sound toggle,
  live-region feedback for sharing, and an easy-to-read contrast palette.
- **Share-ready** — Open Graph and Twitter card metadata with a custom 1200×630 preview
  image, a bespoke gold-star favicon, and a share flow that uses the native share sheet,
  then the clipboard, then WhatsApp.
- **No backend, no tracking, no paid services.**

## Tech stack

- [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org)
- [Vite 8](https://vite.dev)
- [Tailwind CSS v4](https://tailwindcss.com) (CSS-first `@theme` tokens)
- [Framer Motion](https://motion.dev) for stage choreography
- [Lucide React](https://lucide.dev) icons
- [Vitest](https://vitest.dev) + [Testing Library](https://testing-library.com) for tests
- [Oxlint](https://oxc.rs) for linting

## Getting started

Requires Node.js 22.12+ (Node 24 LTS recommended).

```bash
npm install
npm run dev       # start the dev server
```

| Script | Purpose |
| --- | --- |
| `npm run dev` | Local development server with HMR |
| `npm run build` | Type-check and build the production bundle to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Type-check the project |
| `npm run lint` | Lint with Oxlint |
| `npm test` | Run Vitest in watch mode |
| `npm run test:run` | Run the test suite once (used in CI) |

## Customising the content

All copy lives in small, typed config files — no component changes needed.

| File | What it controls |
| --- | --- |
| `src/config/messages.ts` | Every greeting (title, paragraphs, eyebrow, sign-off, dedication) plus `DEFAULT_GREETING_ID` and the `getGreeting()` fallback. |
| `src/config/relationships.ts` | The six relationship cards: label, tagline and icon. |
| `src/config/experience.ts` | Shared interface copy for all four stages, including the signature name. |
| `src/index.css` | Design tokens (colours, fonts, easing) in the Tailwind `@theme` block. |
| `src/components/effects/fireworkEngine.ts` | Firework palettes, burst types, cadence and particle budgets. |

To add a relationship, add an entry to `src/types/greeting.ts`, write its message in
`messages.ts` and add its card in `relationships.ts`; the tests will verify that every
category has complete copy.

## Project structure

```
.github/workflows/deploy.yml     GitHub Pages deployment (build → test → deploy)
public/                          favicon.svg, og-image.png
src/
  App.tsx                        Stage orchestration and fireworks mode
  main.tsx                       Entry point and self-hosted font imports
  index.css                      Tailwind v4 theme tokens, atmosphere and utilities
  components/
    effects/                     Canvas fireworks engine and React wrapper
    layout/                      Shell, ambient background, top bar
    stages/                      Welcome, Relationship, Message, Celebration
    ui/                          GoldButton, GlassPanel, SoundToggle
  config/                        messages, relationships, experience copy
  hooks/                         Flow state machine, ambient sound, heading focus
  lib/                           Motion presets, ambient audio synth, class helper
  types/                         Shared TypeScript types
  __tests__/                     Config tests and end-to-end flow tests
```

## Testing

```bash
npm run test:run
```

- `src/__tests__/messages.test.ts` — every relationship has a complete, unique message;
  the universal fallback is complete; unknown ids fall back safely.
- `src/__tests__/experience.test.tsx` — the full journey in jsdom: welcome → selection →
  message → celebration, skip flow, replay, changing the relationship, and reduced motion.

The suite also passed a manual QA pass in headless Chrome across 360×640, 390×844,
768×1024 and 1440×900 viewports, including reduced-motion emulation, sound toggle and share
behaviour, with no console errors and no horizontal overflow.

## Deployment (GitHub Pages)

The workflow in `.github/workflows/deploy.yml` runs on every push to `main` (and can be
started manually from the Actions tab). It installs dependencies with `npm ci`, lints, runs
the tests, builds the site, and deploys `dist/` with the official GitHub Pages actions.

One-time setup after pushing the repository to GitHub:

1. **Settings → Pages → Build and deployment → Source:** choose **GitHub Actions**.
2. Push to `main` (or run the workflow manually) and wait for the deployment to finish.
3. Open https://mirshadhussain.github.io/happy-new-year-2027/.

`vite.config.ts` sets `base: '/happy-new-year-2027/'` to match the project-site URL. If the
repository is ever renamed, update that value together with the `og:url` / `og:image` URLs
in `index.html`.

## Notes

- Sound is entirely synthesized; the app ships zero audio files.
- The site is a static bundle — fonts are the only third-party assets and they are
  self-hosted from `@fontsource-variable`, so no external requests are made at runtime.
- Crafted with care for New Year 2027.
