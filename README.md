# Vraj Shah — Next.js Portfolio

A playful, original, Josh Comeau-inspired portfolio built with Next.js App Router, TypeScript, Tailwind CSS, Framer Motion and the Web Audio API. It does not copy Josh Comeau's artwork, text or branding.

## Requirements
- Node.js 20.9+ (recommended)
- npm
- VS Code

## Run locally
1. Extract this folder and open it in VS Code.
2. Open Terminal → New Terminal.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open http://localhost:3000.

## Edit your content
All personal copy and project links live in `lib/content.ts`. Replace the GitHub placeholder URL with your real GitHub profile and repository URLs.

## Resume
Replace `public/resume.pdf` with your latest PDF resume, keeping the filename `resume.pdf`.

## Contact form
The contact form uses Formspree. Create a form at https://formspree.io, copy its endpoint, then:
1. Copy `.env.example` to `.env.local`.
2. Set `NEXT_PUBLIC_FORMSPREE_ENDPOINT=https://formspree.io/f/YOUR_FORM_ID`.
3. Restart the dev server.
Until configured, the form displays a friendly setup message and the mailto link still works.

## Deploy to Vercel
1. Push the project to GitHub.
2. Import the repository at https://vercel.com/new.
3. Keep the default Next.js build settings.
4. Add `NEXT_PUBLIC_FORMSPREE_ENDPOINT` in Vercel Project Settings → Environment Variables if using Formspree.
5. Deploy.

## Notes
- Theme choice and sound preference are stored in localStorage.
- Sound is off by default and only uses synthesized Web Audio tones.
- The hero mascot is original inline SVG artwork.
- `prefers-reduced-motion` is respected through CSS and Framer Motion.
- The GitHub links are editable placeholders in `lib/content.ts`.
- Update `metadataBase` in `app/layout.tsx` to your deployed domain before launch.
