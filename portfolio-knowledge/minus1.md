# minus1

Sources: the live product (https://minus1.style) and Saha's own project notes. Case study: src/app/pages/Minus1CaseStudy.tsx

## Overview
* **What it is**: minus1 is Saha's own product, a mobile-first web app that builds outfits from the clothes you already own. Tagline: "Style what you already own." You snap your clothes, tell minus1 about your day (occasion and weather), and get up to three outfits from your own wardrobe, each with a short "Why it works".
* **Role**: Founder: product, brand, UX and engineering. Saha owned the strategy, interface, styling engine, data model and launch, and shipped it in December 2026.
* **Status**: Live at minus1.style with sign-in (including Google), private photo storage, per-user AI limits and account deletion. Tested by 10+ people on the live product.

## How it works
1. **Snap a piece**: from the camera, the photo library or a product link. Four photo tips show before the camera opens. "Tidy" removes the background on the device, so it is free and private; generative editing was rejected because it can alter logos, textures or colours. The original photo is always kept.
2. **Check the details**: AI (Google Gemini, clothing photos only) suggests category, colour, type, occasions, seasons and a style profile (formality, structure, visual weight). AI-suggested fields are marked with a sparkle or "suggested" / "from the photo". The user's edits always win. Anything a photo can't show, like brand or fabric composition, stays blank.
3. **Get three outfits**: the user picks an occasion and weather, or uses automatic local weather. Outfits are chosen by minus1's own deterministic styling rules, not a language model, and appear as swipeable flat-lay cards with plain names (for example "Tonal workday", "Accent brunch"), a word rating such as "Strong match" (no percentage scores) and "Why it works".

## Principles ("Four things minus1 leaves out")
* Minus shopping: only pieces you own, no ads.
* Minus guesswork: every look says why it works.
* Minus made-up details: what a photo can't show stays blank.
* Minus body rules: an optional fit profile with no BMI maths; it only breaks ties, and coverage preferences are firm. A body photo, if added, is never sent to the AI.
* No chatbot as the main interface, and value from the first two pieces (a top and a bottom), with a progress card saying what to add next.

## The styling engine
* AI (Gemini vision) only reads garments; an eight-layer deterministic engine makes every styling decision, so results are reproducible and explainable. No LLM chooses outfits.
* Layers: 1) Evidence (every attribute records its source; user edits win; unknown stays unknown), 2) Style ontology (colour, texture, visual weight, formality 1-10, structure 1-5, aesthetic), 3) Pair compatibility (harmony or tension per dimension, with evidence quality reported separately), 4) Whole-outfit reasoning (intentional contrast; named states, never percentages), 5) Context (occasion maps to formality ranges; at 15°C or below outerwear is required), 6) Composition (beam search, scales to thousands of items), 7) Ranking (strict lexicographic order: hard conflicts, structure, context, function, overall tier, core tensions, personal fit, style, optional tensions, rotation, evidence), 8) Shortlist (diversity filter; tiers: fits, stretches the occasion, unconfirmed, best available).
* Tested with a Synthetic Style Laboratory of seeded wardrobes and 228 automated tests. Lessons: unanalysed items once won every ranking (fixed with evidence-ordered tiers); cold looks lacked coats (outerwear became required at 15°C and below).

## How it was built
* Decisions document first, then the engine and test lab, then a mobile-first product, then hardening (private storage, AI limits, Google sign-in, account deletion, link import with screenshot fallback, lighter Tidy mode).
* Stack: Next.js, TypeScript, Tailwind, Supabase, Gemini vision, on-device background removal, Open-Meteo weather, GSAP.

## On the portfolio
* The case study is at `/works/minus1`. Its card is the first card in the homepage works grid (section ID `works`).
* Case study sections (IDs for SCROLL_TO): `overview`, `short`, `decisions`, `engine`, `product`, `build`, `testing`, `reflections`.

## Guardrails
* Saha reports 10+ people tested the live product. Don't invent other user numbers, revenue, quotes, research findings or outcomes.
* "3,360 possible outfits" is arithmetic for a 30-piece wardrobe, not a result.
* Point people to minus1.style to try it.
