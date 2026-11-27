# Saha's Portfolio — Project Context & Guidelines

## Overview
Personal portfolio website for Thiruvenkata Saha Rajan (Founding Designer).
- **Tech Stack:** React 18, Vite, TypeScript, Tailwind CSS, Framer Motion, Three.js (WebGL), Lucide icons.
- **Hosting:** Vercel (connected to custom domain, deploys automatically on push to `main`).
- **Repository:** https://github.com/saha-rajan/saha-portfolio

## Development Commands
- `npm run dev` — Starts local development server (Vite)
- `npm run build` — Builds production bundle to `dist/`
- `npm run preview` — Locally previews the production build

## Architecture & File Structure
- `src/app/App.tsx` — Main router and application layout.
- `src/app/pages/` — Main pages and case studies:
  - `Home.tsx` — Hero, Studio preview, Write, Recommendations.
  - `ChemoBuddyCaseStudy.tsx` — Chemo Buddy UX Case Study.
  - `AuraCaseStudy.tsx` — Aura 3D / UX Case Study.
  - `AIsleCaseStudy.tsx` — AIsle Product Design Case Study.
  - `ArizonaYogaCaseStudy.tsx` — Arizona Yoga Studio Study.
  - `StudioDetail.tsx` — Creative Studio canvas with Dr. Strange effect, interactive items, and posters.
  - `About.tsx` & `Contact.tsx`.
- `src/app/components/` — Shared UI components:
  - `Hero.tsx` — Landing page hero with rotating greetings and project cards.
  - `CustomCursor.tsx` — Custom cursor tracking logic.
  - `AntigravityExperiment.tsx` — Tao Mandala Doctor Strange hand-tracking experiment.
  - `Aura3DEmotionObject.tsx` — Three.js WebGL 3D emotion objects.
- `api/` — Vercel serverless backend functions (`gemini.ts`, `live-token.ts`) powering Chakku AI.
- `portfolio-knowledge/` — Markdown documentation used by Chakku AI knowledge base.

## Important Rules & Safety
1. **Never commit secrets:** All API keys must remain strictly in `.env.local` (which is in `.gitignore`) or Vercel Environment Variables. Never hardcode keys into code.
2. **Preserve Production Stability:** Always test `npm run build` before pushing to `main`, because pushing to `main` immediately triggers a live production deployment on Vercel.
3. **Performance Sensitivity:** The portfolio has heavy media (MP4 videos, 3D GLB models). Keep bundle size, lazy-loading, and hardware acceleration top of mind.
