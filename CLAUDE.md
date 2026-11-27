# CLAUDE.md — Annu Singh Portfolio ("The Case Files")

You are building the personal portfolio of **Annu Singh, Content & Growth Strategist**.
Read this whole file before writing code. It is the source of truth for positioning,
content, design, motion and build order. When something here conflicts with your
defaults, this file wins. When something is unclear, ask before guessing.

---

## 1. The brief in one paragraph

A dark, clean, editorial portfolio that feels like **a private archive of high-stakes
work**: part investigative dossier, part financial magazine. It must feel state of the
art: considered motion, magazine-grade typography, tactile "paper" objects in a dark
space. Every animation should make something *clearer*, never just decorate. The site
proves one idea: **Annu makes complicated products easy to buy, believe in, and stay with.**

---

## 2. Positioning & audience

**Line (hero):** I make complicated products easy to buy, believe in, and stay with.
**Title (keep for recruiter search):** Content & Growth Strategist
**Experience (Annu, after Step 10):** 7+ years across marketing agencies, fintech, crypto, AI and emerging tech.
**Proof framework — the three verbs:**
- **Buy** → acquisition & conversion (SEO/AEO, outbound, sales enablement)
- **Believe in** → trust & fundraising (investor comms, AIF launch, pitch narratives)
- **Stay with** → retention & lifecycle (newsletters, recaps, comeback campaigns)

**Audiences, in priority order**
1. Founders of seed–Series B **fintech / wealth-tech / AI & B2B SaaS** startups hiring a
   growth or content lead, or a fractional consultant.
2. Hiring managers for **Product Marketing / Content Strategy lead** roles (India + remote).
3. Web3 is an **"earlier chapter"**: shown as proof of range and speed, never the lead.

**Voice:** confident, precise, numbers-forward, a little wry. Short sentences. No buzzwords
("leverage", "synergy", "passionate"). Let the numbers do the bragging.

---

## 3. Hard rules

- **No orange, red, coral, amber, gold, tan or neon anywhere.** Palette is monochrome + one
  mauve accent (`--accent`, see §4). _Changed in Step 2 at Annu's request: the site needed a
  classy, chic colour to give it life._
- **No em dashes (—) anywhere in site content** (copy, labels, titles, alt text, meta). Use a
  full stop, comma, colon or `·` instead. En dashes in date ranges (Nov 2023 – Mar 2025) are fine.
- **Never show the phone number.** Contact = email + LinkedIn only.
- **Confidential decks are always blurred** with a redaction bar + "CONFIDENTIAL · AVAILABLE
  ON REQUEST" stamp. Never ship a readable confidential page.
- **Only use numbers listed in §6.** Do not invent, round up or embellish metrics.
- Respect `prefers-reduced-motion` everywhere (see §8).
- Performance and accessibility budgets in §11 are requirements, not goals.

---

## 4. Design tokens

### Colour — "Ink & Pearl"
```css
:root {
  --ink:        #101112; /* page background */
  --ink-raised: #17181A; /* folders, cards, pinned sections */
  --line:       #25272A; /* hairlines, grid rules */
  --pearl:      #F0EEEA; /* headlines, primary text */
  --pearl-dim:  #A9ACB0; /* body copy, captions */
  --stone:      #7D8085; /* labels, folios, metadata */
  --silver:     #C3C8CE; /* cool neutral highlight: hairline hovers, secondary detail */
  --accent:     #CC9DB8; /* MAUVE, the one colour */
  --accent-ink: #3A1F2F; /* text on a mauve fill */
  --redact:     #000000; /* redaction bars */
}
```
- **Mauve is scarce but runs through every fold**, never large fills or body text:
  - Everywhere: the file number in every folio label (`FILE NO. 02` in mauve), link and CTA
    underlines, focus rings, text selection, the dots between names in the logo strip.
  - Hero: italic verbs, kicker, case refs on the cover lines.
  - Each later section gets one mauve "hero" detail (proposed, confirm with Annu per step):
    Lifecycle: the travelling investor dot · Case files: folder tab on hover ·
    Ledger: the ₹ / % unit marks · Redacted decks: the CONFIDENTIAL stamp ·
    Web3: the hovered row's result · Contact: "Good." in the headline.
- Silver is now a neutral highlight only (secondary hovers, hairline detail).
- Hierarchy comes from **contrast and scale, not weight**: pearl headlines, pearl-dim body.
- Add a subtle animated **film grain** overlay (SVG noise or tiny canvas, ~4–6% opacity) so
  black has depth. Disabled under reduced motion (static grain is fine).

### Type
| Role | Font | Notes |
|---|---|---|
| Display / headlines | **Schibsted Grotesk** (variable, 500 + italic) | Huge, tight tracking (-0.045em). Italic for emphasis words. |
| Body / UI | **Schibsted Grotesk** (400, 500) | 17–18px body, 1.6 line-height |
| Data / labels / folios | **JetBrains Mono** (400, 500) | Uppercase, +0.08em tracking, 11–13px |

_Changed in Step 1 at Annu's request: Instrument Serif + Inter Tight felt hard to read and
templated; replaced with one clean, readable grotesque for headlines and body._

Self-host via `@fontsource-variable/schibsted-grotesk` and `@fontsource/jetbrains-mono`.
Preload the display font. Fluid type with `clamp()`:
- Hero display: `clamp(2.75rem, 7.6vw, 8.75rem)`, line-height 0.94, tracking -0.045em, weight 500
- Section titles: `clamp(2.25rem, 5vw, 5rem)`
- Big numbers: `clamp(3.5rem, 10vw, 10rem)` in the display face, tabular figures

### Layout
- 12-column grid, 24px gutters, max content width 1440px, generous margins (6–8vw).
- Magazine furniture on every section: **folio label** top-left (`FILE NO. 03 · BETTERINVEST`),
  running header top-right (`ANNU SINGH / CASE FILES`, no year: removed at Annu's request), hairline rules in `--line`.
- Asymmetric compositions. Large negative space. Text never full-width on desktop (max ~62ch).

---

## 5. Site architecture

Single page with deep-linkable sections, plus one route per in-depth case study.

```
/                      Home (all sections below)
/files/betterinvest    Case file 01
/files/jobscoot        Case file 02
/files/geniffy         Case file 03
/files/narratives      Case file 04 (fundraising decks)
```

Home sections, in order:
1. **Hero**: The Tangle (a knot of lines combs itself into three proof rows)
2. **Logo strip**: clients & brands
3. **The Lifecycle**: Acquire → Convert → Retain → Raise (pinned)
4. **The Case Files**: four manila-style folders (in dark)
5. **The Ledger**: selected numbers
6. **Earlier Chapter: Web3**: editorial index list
7. **The Range**: draggable artifact wall
8. **How I Work**: AI-native stack + method
9. **On the Record** (File No. 08): the most credible testimonials
10. **Contact**: with the sleeping dog

---

## 6. Content (verified — use exactly)

### Hero: "The Tangle" (current)
_Replaced The Edit at Annu's request ("didn't like it, try a different approach"); direction
chosen by Claude._ Name (h1, letters rise), kicker, line, 7+ years line and CTAs on the left. On
the right, three strands draw themselves as a turning knot, "Fig. 1 · A complicated product".
_Made scroll-driven at Annu's request:_ the knot waits ("↓ Scroll to untangle"); scrolling combs it
straight (scrubbed, so scrolling back re-knots it). When the whole hero fits on screen (wide, tall
enough), the hero holds still on a short CSS-sticky runway (~75vh) while it untangles, a deliberate
second "held" section alongside the Lifecycle pin, approved by the request; on phones/short screens
it just scrubs as the rows scroll into view. It combs itself straight, verb end first, into the leader lines of three proof rows
under "Fig. 2 · The same product, made easy": *buy* → 25% (Jobscoot) · *believe in* →
₹100 Cr → ₹500 Cr+ (BetterInvest) · *stay with* → ₹8.3 Cr (BetterInvest); ends tie off with mauve
dots, numbers count up. Landed lines are strings: moving the pointer across one makes it vibrate
("Pluck a line"). Verbs live on `hero.json` → `coverLines[].verb`.
Built in `HeroTangle.astro` + `scripts/motion/hero-tangle.ts`; scroll/key/tap skips the intro;
reduced motion and no-JS show the finished rows with plain hairlines.

### Interactive layer (added at Annu's request: "add other interactive elements to the entire page")
- Magnetic CTAs (`scripts/motion/magnetic.ts`): hero CTAs, contact links/copy, LinkedIn link,
  next-file link lean towards the pointer and spring back. Mouse only.
- Logo strip (`scripts/motion/marquee.ts`): drifts; drag to move, fling to glide with momentum,
  hover slows it to a stop. Cursor label "Drag". Reduced motion: static row.
- Ledger: pointing at an entry re-writes its figure (rises again) and quietens the others.
- Earlier Chapter 30-day grid: point at / tap day N to light days 1 to N; caption reads
  "Day N · N of 30 written" (web3.json → engagement.dayLabel).
- On the Record: pointing at one voice quietens the other two.

### Final check fixes
- Ledger figures now tally as they are written in (₹500 Cr+ climbs from ₹100 Cr, `countFrom` in
  ledger.json); counts elsewhere start as soon as a number is on screen (no visible "0").
- Phones: the grain overlay is clipped to the screen and the Contact section clips the waiting dog,
  so the page is never wider than the screen (it was making phones zoom out).
- Email Copy falls back to a classic copy before opening the mail app.

### Hero: "The Edit" (spare, after Step 10; not in use)
_Changed after Step 10 at Annu's request ("looks like a basic portfolio, I want out of the box").
The first fold now shows her method instead of describing it:_ a bloated jargon sentence
(copy in `hero.json` → `edit.draft`) is struck through phrase by phrase while a mono editor bar
counts Words / Read time / Jargon down; a note says "Too complicated. Say it simply."; the draft
lifts away and the line rises word by word in its place ("Draft 01" → "Final"). Then the byline
("Edited by" · Annu Singh · role · 7+ years line), CTAs, a "Replay the edit" button, and the three
proof cover lines below. Built in `HeroEdit.astro` + `scripts/motion/hero-edit.ts`; any scroll,
key or tap skips to the end; reduced motion shows the final state only. The previous cover
(`Hero.astro`) is kept in the repo, unused.

### Hero: "The Cover" (previous, kept for reference)
_Changed in Step 2 at Annu's request. The opening is a magazine cover, not a scramble on one word._
- Masthead (h1, sized to fill the content width exactly): **Annu Singh**
  (screen readers hear "Annu Singh, Content & Growth Strategist")
- Issue rule (mono, between two hairlines): `FILE NO. 00 · THE CASE FILES · INDIA / REMOTE` (no year)
  (first item in mauve)
- Kicker (mono, mauve): `CONTENT & GROWTH STRATEGIST · 7+ YEARS`
- Line: "I make complicated products easy to *buy*, *believe in*, and *stay with*."
  (verbs italic, mauve)
- Cover lines (right column, each links to its case, with a mauve case ref below the caption):
  - **₹100 Cr → ₹500 Cr+**: GTV growth during my tenure at BetterInvest (Nov 2023 – Mar 2025) · `CASE 01 · BETTERINVEST`
  - **₹8.3 Cr**: from one organic retention campaign, ₹0 paid media, 2 months · `CASE 01 · BETTERINVEST`
  - **25%**: demo-to-close rate from a sales playbook built from zero · `CASE 02 · JOBSCOOT`
- CTAs: `Open the case files` (scroll) · `Say hello` (mailto)
- Barcode detail, bottom left: `7+ YRS · FINTECH · AI · B2B SAAS`

### Logo strip
BetterInvest · Jobscoot · Geniffy · Nitro Network · Blockwiz · ChainUp · Inbox Ninjas
_(Bybit, Tron and Walken removed after Step 10: they were Blockwiz's clients, not Annu's.)_
· (add others as assets arrive). Monochrome pearl at 50% opacity,
100% on hover. Slow infinite marquee; pauses on hover; static row under reduced motion.

### The Lifecycle (signature section)
Intro: "Most marketers own a stage. I own the journey."
Sub (changed at Annu's request: the stages span different audiences, not one investor): "Win the customer. Keep the investor. Pitch the round."
| Stage | Verb | Proof |
|---|---|---|
| 01 Acquire | Buy | AEO/SEO frameworks; 0→1 organic across LinkedIn, Instagram, Reddit, WhatsApp; Smartlead outbound: 895 emails, up to 93% opens, up to 15% replies, <0.5% bounce |
| 02 Convert | Buy | Sales playbook (discovery, objections, pricing, closing) → 25% demo-to-close (7 of 28); landing pages, demo decks, 7-day trial funnel |
| 03 Retain | Stay with | Investor newsletters, 3- & 6-month recaps, onboarding emails, monthly webinars; Comeback campaign → ₹8.3 Cr, ₹0 paid |
| 04 Raise | Believe in | Investor pitch decks (CredX, Geniffy), AIF launch narrative, investor relations |

### Case File 01 · BetterInvest (the flagship)
- Title: **"The whole investor journey."**
- Role: Content & Marketing Strategist, Growth & Communications · Chennai · Nov 2023 – Mar 2025
- Headline number: **₹100 Cr → ₹500 Cr+ GTV** during tenure
- Framing: "I didn't just write the emails. I decided what to send, to whom, and when.
  Then I tracked how each message moved the numbers."
- Four chapters:
  1. **Investor lifecycle**: owned investor communication from onboarding to retention:
     monthly newsletters (The BetterInvest Insider), 3- and 6-month performance recaps,
     purchaser onboarding emails, event alerts, monthly webinars, success stories, and
     trust content like "Has BetterInvest ever defaulted?". Comeback campaign for at-risk
     investors → **₹8.3 Cr in 2 months, ₹0 paid media**.
  2. **New initiatives**: growth for new launches incl. corporate comms, investor relations
     and GTM for an Alternative Investment Fund in entertainment (AIF decks, "Financing for
     Movies"), BI Wallet announcement, channel partner material.
  3. **Bollywood, in person** (expanded by Annu in Step 5): business development for the
     Hindi-speaking market. Annu was chosen to fly to Mumbai and meet Bollywood production
     houses for BetterInvest, to find out first-hand whether invoice discounting was something
     they needed and how it could help them.
  4. **The Meta ads engine** (expanded by Annu in Step 5): owned the entire creative strategy
     for BetterInvest's Meta ads, the paid lead engine that fuelled the growth from ₹100 Cr to
     ₹500 Cr+ GTV.
- Supporting results: +40% engagement across social, newsletters and investor campaigns;
  +35% audience engagement and +20% lead-to-client conversion from webinars, case studies
  and website revamps; founder personal branding; escalation communications.
- Artifacts (Drive → `E-Materials`, `Newsletter`, `One Pagers`, `Decks`, `PPC`):
  newsletters, recaps, webinar decks, brochures, ebook, one-pagers. **Decks = blurred.**
- AIF (confirmed by Annu in Step 4 from the AIF deck): BetterInvest Media & Entertainment Fund,
  AIF Cat II, close-ended, fund size **₹300 Cr + ₹200 Cr green-shoe option**. Do NOT publish the
  target IRR or fund term: return figures for an AIF should not be marketed publicly. The deck
  itself stays blurred.

### Case File 02 · Jobscoot
- Title: **"A growth engine, from zero."** · US career-services startup (0→1) · 2025 – present
- Organic acquisition from zero across LinkedIn, Instagram, Facebook, Reddit, WhatsApp
  communities; content calendar; case-study library.
- Multi-part Sales Playbook + cold-call/SDR frameworks → **25% demo-to-close (7 of 28)**.
- Smartlead outbound: **195+ segmented leads, 895 emails, up to 93% open, up to 15% reply,
  <0.5% bounce**; 7-day trial funnel + nurture that converts with zero sales-team involvement.
- Pricing & positioning around a success-fee model; sales collateral, landing pages, demo decks.
- Client case study she wrote (Sukrith → Business Analyst, US Bank: 520+ applications,
  141 recruiters, 38 positive responses, 11 interviews, 1 offer).
- Artifacts: Smartlead dashboard screenshot (`Campaign Metrics`), client brochure,
  case study PDF.

### Case File 03 · Geniffy
- Title: **"Positioning a pivot."** · AI work-coordination platform (0→1)
- 3 customer-facing positioning hypotheses around workplace coordination & follow-through,
  validated with founders, product, ops and CS leaders; benchmarked against Granola,
  Fireflies, Circleback and Highlight AI.
- Pivot from individual users to B2B (Series B/C startups) with a phased GTM:
  pilot 20 PMs → free onboarding of 100 → scale to 200.
- Content, LinkedIn and founder branding to build category authority pre-launch; visual and
  brand direction; product-experience docs; fundraising narrative and deck (**blurred**).

### Case File 04 · Fundraising narratives
- Title: **"Decks that raise."**
- CredX investor deck (sister brand of Jobscoot), Geniffy pitch deck, BetterInvest AIF decks,
  "Financing for Movies" deck, company overview decks. **All blurred + stamped.**
- Show as a fanned stack; each card hover-reveals: company, purpose, Annu's role.
  Built in Step 5 as a fanned stack plus a plain index (company · purpose · role · request access),
  so nothing depends on hover. Role wording per deck is Claude's draft: confirm with Annu.

### The Ledger (selected numbers)
_Trimmed in Step 9 at Annu's request: one number per entry, no count label. After Step 10 the
gDex 385,000 entry was removed: it is a client result from a Blockwiz case study, not Annu's own.
Two-number entries (Nitro Network, Inbox Ninjas) and the 93% (shown in Lifecycle/Jobscoot)
were dropped as confusing; their numbers stay valid elsewhere._
Large display numbers, mono captions, mauve units:
- ₹500 Cr+ GTV (from ₹100 Cr) · BetterInvest
- ₹8.3 Cr retention revenue, ₹0 paid · BetterInvest
- 25% demo-to-close · Jobscoot
- 45% client onboarding lift · Blockwiz (30 case studies in 30 days)

### Earlier Chapter: Web3
Intro: "Before fintech, I learned growth at internet speed."
_Rethought after Step 10 with Annu's clarification. It is ONE engagement:_
- **Blockwiz: 30 B2B case studies in 30 days → +45% client onboarding for Blockwiz.** That
  result is Annu's. Shown as a 30-day grid that fills one square a day (day 30 in mauve),
  a big "30" that tallies, and "+45%" in mauve.
- **Inside the thirty:** listed biggest metric first: Tron, Bybit, gDex, Arcade2Earn, Walken. They are clients FEATURED IN those
  case studies. Their numbers are the clients' results the case studies told, always labelled
  "Featured result" (gDex: 385,000 YouTube views in 7 days; Arcade2Earn: 25,000+ organic
  visitors in 90 days; Bybit: 600K reach in 30 days of campaigning; Tron: 8.3 Million reach in
  30 days, TRON Grand Hackathon 2022; Walken: 25K visitors through press release in 15 days,
  confirmed from the case-study covers). Never present them as Annu's own campaigns.
  Each file = request email.
- How many of the 30 Annu has on hand is context only: never write it on the site.
- Not shown: Nitro Network (no case study), Rola, Fashion League, Adaswap, ChainUp, C-Trade,
  Caldance, The Assembly NFT, Legacy Suit.

### The Range (artifact wall)
Formats: investor decks · newsletters · webinar decks · ebooks & brochures · one-pagers ·
LinkedIn carousels · Meta creatives · WhatsApp creatives · PPC creatives · short- & long-form
video · whitepapers (Legacy Network) · technical content · blogs · memes · creative writing.
Source: the matching Google Drive folders.

### How I Work
_Rebuilt in Step 10 at Annu's request to be more impactful._
- Method as the hero: five full-width rows in display type, lit one by one with scroll
  (opacity + transform), number turns mauve when reached. Each step has a one-line meaning
  (Claude's draft in Annu's voice, confirm with Annu):
  - Diagnose: Find where the journey leaks: who drops off, where, and why.
  - Position: Turn the complicated thing into one clear reason to say yes.
  - Build the system: Content, outbound and lifecycle wired into one engine, not loose campaigns.
  - Measure: Every message tied to a number, so the next decision is obvious.
  - Compound: Keep what works, cut what doesn't, and let the wins stack.
- Statement: "I also train teams to put AI into their marketing workflows, *and keep the
  judgement human.*" (accent part in mauve italic)
- AI-native stack in a framed panel, "22 tools · one workflow", grouped as tags:
  AI & automation (Claude, ChatGPT, Perplexity, Notion AI, Midjourney, Runway, HeyGen, Kling,
  Cursor, v0, Make, Zapier) · Search & analytics (Ahrefs, SEMrush, SurferSEO, GA4, Search
  Console) · CRM & growth (HubSpot, Salesforce, Smartlead, Mixpanel, Webflow).

### Testimonials ("On the record")
_Added in Step 4 at Annu's request._ Source: Annu's LinkedIn recommendations, stored word for word
in `src/content/data/testimonials.json` (10 people). Rules: never reword; trim only with "…";
show name + relationship + month/year, no photos; drop em dashes by trimming, not rewriting.
  Testimonials are set **upright, weight 400, near-neutral tracking (about -0.015em large,
  0 small) and open leading (1.2 to 1.55)**, never the tight headline tracking. No italic.
- **Only the most credible are shown** (Annu's call): people who managed Annu, hired her, or
  reported to her, with recent, specific recommendations. The other six stay stored, unused.
  - Home layout (rethought at Annu's request: the cream letter drew too much attention; no one
    testimony may stand out, yet it must be clear these are three different people): three equal
    columns divided by hairlines, each with its tag (Exhibit A · From my manager / B · From a
    client / C · From a colleague), the quote at the same size, and a signature with an outlined
    mauve monogram. Tags, quotes and signatures align across columns (subgrid). They "speak in
    turn" left to right with identical motion (divider draws, quote rises, ring draws). Hovering
    one quietens the other two. Visible title "On the Record" + intro line (testimonials.json).
  - Home, File No. 08 · On the Record: Ruthvik Sai (lead; managed Annu, builds CredX),
    Tripadh Naidu (client), Kshitij Deshmukh (fintech & alternative investments). Ends with a
    link to all recommendations on LinkedIn.
  - BetterInvest case page: Ramya Shree (reported to Annu at BetterInvest).
  - Jobscoot case page (Step 5): Ruthvik Sai.

### Contact
- Folio: `FILE NO. 09 · OPEN`
- Display: "Got a complicated product? *Good.*"
- Sub: "Open to senior growth & content roles and select consulting. Based in India, working globally."
- Email: annu.singh19397@gmail.com (copy-to-clipboard + mailto) · LinkedIn
- Footer: © Annu Singh · "Made with too many dogs nearby." (no year, at Annu's request)

---

## 7. Signature interactions (spec)

1. **Hero: the cover prints itself.** The masthead name rises letter by letter out of its
   baseline (the one hero moment, ~1.2s). The issue rules draw left to right, the line rises
   out of line masks, kicker and CTAs fade up, and the cover lines slide in from the right as
   their rules draw and numbers count up (in "A → B", A holds and B climbs from A).
   Reduced motion: everything fades in over 200ms.
2. **The ₹ Ledger margin counter.** A fixed mono counter in the left margin
   (`₹ 100 CR`), like a page number. Inside the BetterInvest case file and the Lifecycle
   section it scrubs from ₹100 Cr → ₹500 Cr with scroll progress. Elsewhere it shows the
   current section's key number. Hidden on mobile (becomes inline).
3. **The Lifecycle conveyor.** One pinned section (the ONLY scroll-pinned section on home).
   Horizontal track of 4 stages; a small silver "investor" dot travels along a hairline path.
   At each stage, real artifacts (email, recap, webinar slide, deck) slide in as paper cards.
   Mobile: vertical, unpinned, stage cards stack.
4. **Case-file folders.** Four dark "folders" with tabs (`--ink-raised`, tab label in mono).
   Hover: folder lifts 8px, tab brightens to silver. Click: GSAP **Flip** transition — the
   folder expands into the case-file page; documents fan out of it.
   _Expanded after Step 10 at Annu's request, to invite the click:_ folders land on the table
   (tilt, settle) as they enter, papers rise out, headline numbers count up; while on screen,
   one folder at a time has its papers "tug" up and back; on hover (mouse only) the folder lifts
   and tilts towards the cursor in 3D and its papers fan. Reduced motion: still folders.
5. **Redacted decks.** Blurred thumbnail (CSS `filter: blur(14px)` on a pre-blurred image
   asset — never ship the sharp image), a black redaction bar, rotated outline stamp
   `CONFIDENTIAL · AVAILABLE ON REQUEST` in silver. Hover: one-pass scan-line sweep.
   Click: opens a small "request access" mailto with prefilled subject.
6. **The Range rails.** _Changed after Step 10 at Annu's request ("more effortless and
   impactful"); the Matter.js drag table was removed._ Statement "Sixteen formats. One clear
   voice." over two tilted rails of paper cards drifting in opposite directions (GSAP loops).
   Scroll speed boosts the drift and scroll direction steers it; hover or focus eases a rail to a
   stop; click opens the lightbox. Reduced motion: still rails, scrollable sideways.
7. **Web3 index.** Rows: number · project · result (mono, right-aligned). Hover: a preview image
   follows the cursor with lerp + slight motion blur/RGB-free distortion (OGL shader or CSS
   fallback). Row text shifts 12px right.
8. **The sleeping dog.** In Contact, a small line-drawn dog (SVG, pearl strokes) walks in from
   the right when the section enters, circles once, and lies down on the "Say hello" button;
   tiny "z" glyphs float up. Hovering the button wakes it (ears up). Keep it subtle and
   charming; static sleeping pose under reduced motion.
9. **Custom cursor.** Small pearl dot + ring; ring grows to show labels ("Open", "Drag",
   "Request") over interactive elements. Disabled on touch devices.
10. **Page transitions.** Between home and case files: a full-screen ink panel wipes with the
    next folio label in mono, ~600ms. Use Astro View Transitions + GSAP.
    _Built in Step 9 as a GSAP wipe around normal page loads (transition.ts) instead of Astro's
    ClientRouter, so every page's scripts start fresh; same look and timing. Folder clicks keep
    their own Flip expansion. Cursor labels: Open (folders, cover lines), Drag (Range cards on
    the physics table), Request (decks), Next (next-file link)._

---

## 8. Motion rules

**Shared motion grammar (added after Step 10): "an archive coming to life".** Every file opens
the same way, as quiet layers under each section's one hero moment (scripts/motion/section-motion.ts):
1. File label written in: each folio's rule draws left to right, label and running header slide in.
2. Title rises: section titles lift out of their baseline in line masks (echoes the masthead).
3. Lines ruled: hairlines in lists and tables (`.ruled`) draw across in reading order.
4. Numbers tallied: figures count up as they arrive (`data-count-view`); bars grow and marks
   swell (`data-grow`). Backstop: anything not yet revealed plays when the page end is reached.

- **Meaning over decoration**: every motion reveals, clarifies, or responds.
- One easing family: `expo.out` for entrances, `power2.inOut` for scrubs. Durations 0.6–1.2s.
- One hero moment per section. Everything else is quiet (fades, 24–40px rises, mask reveals).
- Smooth scroll with **Lenis** (lerp ~0.1). No scroll-jacking except the Lifecycle pin.
- Text reveals with SplitText by line (masks), not by character, except the masthead name.
- Never animate layout properties; transform/opacity only. 60fps on a mid-range laptop.
- `prefers-reduced-motion: reduce` → no Lenis, no pinning, no masthead or count-up animation, no physics, no
  cursor; content appears with simple 200ms opacity fades. Site must be fully usable.

---

## 9. Tech stack

- **Astro 5** (static output), TypeScript, vanilla CSS with custom properties (no Tailwind).
- **GSAP 3** (ScrollTrigger, SplitText, Flip — all free now) via npm `gsap`.
- **Lenis** for smooth scroll (`lenis`).
- ~~Matter.js~~ removed after Step 10 (the Range is now GSAP rails).
- **OGL** for the Web3 hover distortion (`ogl`), lazy-loaded; CSS fallback.
- Fonts via `@fontsource-variable/schibsted-grotesk`, `@fontsource/jetbrains-mono`.
- Images: Astro `<Image />`, AVIF/WebP, explicit sizes, lazy below the fold.
- Deploy: **GitHub Pages, same address as the current site**: see §13. Do not change the URL.

### Folder structure
```
src/
  components/
    hero/Hero.astro
    ledger/LedgerCounter.astro
    lifecycle/Lifecycle.astro
    files/Folder.astro, RedactedDeck.astro
    range/RangeWall.astro
    web3/IndexList.astro
    contact/Contact.astro, Dog.astro
    ui/Cursor.astro, Grain.astro, Folio.astro, Marquee.astro
  content/
    files/*.md            # case-file content (Astro content collections)
    data/ledger.json, web3.json, range.json, logos.json
  layouts/Base.astro
  pages/index.astro, files/[slug].astro
  scripts/motion/*.ts     # one module per interaction, all respect reduced motion
  styles/tokens.css, base.css, type.css
public/assets/            # optimised images; decks pre-blurred
```
Keep all copy in `src/content` — never hard-code copy inside components.

---

## 10. Assets

Source: Annu's Google Drive "Updated Portfolio | Annu" (folders: Campaign Metrics, Case
Studies, Certifications, Creative Writing, Decks, E-Materials, LinkedIn Carousels, Long Form
Videos, Memes Portfolio, Meta Creatives, Newsletter, One Pagers, PPC, Regular Blogs, Short
Form Videos, Technical Content, WhatsApp Creatives).
- Annu will export images into `/raw-assets` (git-ignored). Write a small script
  (`scripts/prepare-assets.mjs`, using `sharp`) that: resizes, converts to AVIF/WebP, and
  **produces pre-blurred versions for anything in `/raw-assets/confidential`** (the sharp
  original must never be copied to `public/`).
- Until assets exist, use tasteful placeholders: dark paper cards with mono labels.
- Logos: monochrome SVGs, pearl fill.

---

## 11. Quality bars (must pass before "done")

- Lighthouse (mobile): Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO = 100.
- LCP < 2.5s, CLS < 0.05. Initial JS < 120 KB gzipped (lazy-load physics & WebGL).
- Text contrast ≥ 4.5:1 (pearl-dim on ink passes; check stone on ink for small text — use
  only for ≥ 13px labels or bump it).
- Full keyboard navigation, visible silver focus rings, skip link, semantic landmarks,
  alt text on every artifact, `aria-hidden` on decorative motion.
- Works at 360px, 768px, 1280px, 1920px. Touch-friendly; no hover-only information.
- SEO: title "Annu Singh · Content & Growth Strategist", meta description from the hero line,
  Open Graph image (dark, display-face name + line), JSON-LD `Person`, sitemap.

---

## 12. Build order (one step at a time — stop and show Annu after each)

0. In this (new, empty) local folder: `git init`, add a `.gitignore` (node_modules, dist,
   .astro, raw-assets, .env). Commit `CLAUDE.md` as the first commit. No GitHub remote yet.
1. Scaffold Astro project, tokens, fonts, base layout, grain, folio furniture, Lenis.
2. Hero ("The Cover", incl. masthead entrance) + logo marquee.
3. The Lifecycle (pinned conveyor) + ₹ ledger counter.
4. Case-file folders on home + `/files/[slug]` template + BetterInvest content.
5. Remaining case files + redacted deck component.
6. Ledger numbers section + Web3 index list with hover preview.
7. The Range wall (Matter.js; replaced by GSAP rails after Step 10).
8. How I Work + Contact + the dog.
9. Cursor, page transitions, polish pass.
10. Reduced-motion pass, accessibility pass, performance pass, SEO, deploy.

After each step: run the dev server, check mobile + desktop + reduced motion, and summarise
what changed in 3–5 bullets. Don't move to the next step until Annu approves.

**Iteration & version history (local only for now):**
- After Annu approves a step, make a git commit: `step-N: <short summary>`.
- If Annu asks to try an alternative ("what if the hero did X?"), do it on a temporary
  branch (`try/<idea>`) so the approved version is safe; merge only if she prefers it.
- If she says "go back", restore the last approved commit. Never lose approved work.
- Do NOT add a GitHub remote, push, or touch the live site. Deployment happens at the very
  end with a separate DEPLOY.md.

---

## 13. Deployment (later — not part of building)

The finished site will replace the old one at the SAME address:
https://agirlwithtoomanydogs.github.io/annu-portfolio/ — that is handled at the end with a
separate DEPLOY.md. While building, only these two things matter so nothing breaks later:

```js
// astro.config.mjs — set this from Step 1
export default defineConfig({
  site: 'https://agirlwithtoomanydogs.github.io',
  base: '/annu-portfolio',
  trailingSlash: 'always',
  output: 'static',
});
```
- Every internal link, asset path and fetch must use `import.meta.env.BASE_URL`
  (never hard-code `/`). Locally the site runs at http://localhost:4321/annu-portfolio/
- Add `public/.nojekyll`.
