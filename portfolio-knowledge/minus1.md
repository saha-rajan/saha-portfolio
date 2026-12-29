# minus1

Sources: the live product (https://minus1.style) and Saha's own project notes. Case study: src/app/pages/Minus1CaseStudy.tsx

## Overview
* **What it is**: minus1 is Saha's own product, a mobile-first web app that builds outfits from the clothes you already own. Tagline: "Style what you already own." You snap your clothes, tell minus1 about your day (occasion and weather), and get up to three outfits from your own wardrobe, each with a short "Why it works".
* **Role**: Saha's own product. Saha did the product thinking, brand, UX and UI, and built and launched it in December 2026.
* **Status**: Live at minus1.style with sign-in (including Google), private photo storage, AI limits and account deletion. As of late December 2026 it had not yet opened to outside testers; inviting the first 10 to 20 testers is the next step.

## How it works
1. **Snap a piece**: from the camera, the photo library or a product link. Four photo tips show before the camera opens. "Tidy" removes the background on the device, so it is free and private; generative editing was rejected because it can alter logos, textures or colours. The original photo is always kept.
2. **Check the details**: AI (Google Gemini, clothing photos only) suggests category, colour, type, occasions, seasons and a style profile (formality, structure, visual weight). AI-suggested fields are marked with a sparkle or "suggested" / "from the photo". The user's edits always win. Anything a photo can't show, like brand or fabric composition, stays blank.
3. **Get three outfits**: the user picks an occasion and weather, or uses automatic local weather. Outfits are chosen by minus1's own deterministic styling rules, not a language model, and appear as swipeable flat-lay cards with plain names (for example "Tonal workday", "Accent brunch"), a word rating such as "Strong match" (no percentage scores) and "Why it works".

## Principles ("Minus the noise")
* Minus shopping: only pieces you own, no ads.
* Minus guesswork: every look says why it works.
* Minus made-up details: what a photo can't show stays blank.
* Minus body rules: an optional fit profile with no BMI maths; it only breaks ties, and coverage preferences are firm. A body photo, if added, is never sent to the AI.
* No chatbot as the main interface, and value from the first two pieces (a top and a bottom), with a progress card saying what to add next.

## Iteration
* The item page was rebuilt mobile-first after it looked "blunt"; the Outfits screen was added and the product renamed minus1.
* The first iPhone test found Tidy closing the page on some photos and product-link adds arriving blank. Fixes: lower memory use with an automatic lighter fallback, and importing photo, name, brand and category from links, with a screenshot route for shops that block it.
* The landing page went through about twenty versions, ending with a dark centred hero where a phone plays the whole flow, and a scroll-driven "Minus the noise" section.

## On the portfolio
* The case study is at `/works/minus1`. Its card is the first card in the homepage works grid (section ID `works`).
* Case study sections (IDs for SCROLL_TO): `overview`, `problem`, `principles`, `add`, `details`, `outfits`, `iteration`, `next`.

## Guardrails
* Don't invent users, testers, usage numbers, revenue, research findings or outcomes for minus1. None exist yet.
* "3,360 possible outfits" is arithmetic for a 30-piece wardrobe, not a result.
* Point people to minus1.style to try it.
