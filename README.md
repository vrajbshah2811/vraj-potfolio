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
The homepage download button serves `public/vraj-resume.jpeg` as `Vraj-Shah-Resume.jpeg`. Replace that image with your original resume to update the download.

## Contact form
The contact form submits to the server-side `/api/contact` route, which validates the fields and forwards them to Formspree. The supplied Formspree endpoint is the server-side default; set `FORMSPREE_ENDPOINT` in `.env.local` to override it locally.

The Formspree form must have `vrajshah803@gmail.com` configured and verified as its notification recipient. For a different endpoint, set `FORMSPREE_ENDPOINT` in Vercel Project Settings → Environment Variables, then redeploy. Keep it server-side; do not use a `NEXT_PUBLIC_` prefix. If Formspree rejects a submission, the form displays an error and the email link remains available as a fallback.

## Deploy to Vercel
1. Push the project to GitHub.
2. Import the repository at https://vercel.com/new.
3. Keep the default Next.js build settings.
4. Optionally add `FORMSPREE_ENDPOINT` in Vercel Project Settings → Environment Variables to override the Formspree default.
5. Deploy.

## Notes
- Theme choice and sound preference are stored in localStorage.
- Sound is off by default and only uses synthesized Web Audio tones.
- The hero mascot is original inline SVG artwork.
- `prefers-reduced-motion` is respected through CSS and Framer Motion.
- The GitHub links are editable placeholders in `lib/content.ts`.
- Update `metadataBase` in `app/layout.tsx` to your deployed domain before launch.
