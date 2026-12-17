import Link from "next/link";
import { RainbowText } from "@/components/RainbowText";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Portfolio Build Guide",
  description: "A practical guide by Vraj Shah to building this Next.js portfolio, covering its App Router structure, design choices, interactions, and production checks.",
  path: "/blog",
});

const steps = [
  {
    number: "01",
    title: "Set up Next.js",
    copy: "Start with the App Router, TypeScript, and a clean project structure. Keep reusable UI in components and page-specific content in app routes.",
  },
  {
    number: "02",
    title: "Define the visual system",
    copy: "Choose a restrained color palette, typography, spacing scale, and reusable tokens. A consistent system keeps the portfolio polished as it grows.",
  },
  {
    number: "03",
    title: "Build the core sections",
    copy: "Create the home, projects, curiosity, and contact experiences as focused pages. Use shared layout components for navigation and the footer.",
  },
  {
    number: "04",
    title: "Add useful interactions",
    copy: "Introduce motion, theme switching, filters, and small interactive details only where they support the experience rather than distract from it.",
  },
  {
    number: "05",
    title: "Optimize and verify",
    copy: "Use Next.js Image, semantic markup, responsive CSS, and accessible controls. Validate with TypeScript, a production build, and real device previews.",
  },
];

export default function BlogPage() {
  return (
    <main className="standard-page section-shell blog-page">
      <header className="page-heading blog-heading">
        <p className="section-kicker">BLOG · BUILD NOTES</p>
        <h1 className="page-title">How I built this <RainbowText>portfolio.</RainbowText></h1>
        <p className="section-lead">
          A practical walkthrough of the structure, design decisions, interactions, and verification process behind this Next.js portfolio.
        </p>
      </header>

      <article className="blog-featured">
        <div className="blog-featured-meta">
          <span>PORTFOLIO GUIDE</span>
          <span>8 MIN READ</span>
          <span>NEXT.JS · TYPESCRIPT · CSS</span>
        </div>

        <div className="blog-intro">
          <p>
            A strong portfolio does not need to be complicated. It needs a clear story, a thoughtful visual system, and enough
            interaction to make the work feel memorable. This project uses Next.js 14, TypeScript, and CSS to keep that balance.
          </p>
          <p>
            The goal was to create a personal site that feels expressive without becoming difficult to maintain. Every page uses
            shared navigation, theme tokens, and responsive patterns while still giving each section its own purpose.
          </p>
        </div>

        <section className="blog-section" aria-labelledby="portfolio-structure-title">
          <p className="section-kicker">THE FOUNDATION</p>
          <h2 id="portfolio-structure-title">Start with a simple structure</h2>
          <p>
            The App Router makes each major experience easy to find: the home page introduces the portfolio, projects present
            selected work, curiosity showcases experiments, and contact provides a clear next step. Reusable components handle
            elements that should stay consistent across routes.
          </p>
          <div className="blog-code">
            <span>app/</span>
            <span>├── page.tsx</span>
            <span>├── projects/page.tsx</span>
            <span>├── curiosity/page.tsx</span>
            <span>├── blog/page.tsx</span>
            <span>└── contact/page.tsx</span>
          </div>
        </section>

        <section className="blog-section" aria-labelledby="implementation-steps-title">
          <p className="section-kicker">IMPLEMENTATION</p>
          <h2 id="implementation-steps-title">Five steps to implement it</h2>
          <div className="blog-steps">
            {steps.map((step) => (
              <div className="blog-step" key={step.number}>
                <span>{step.number}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.copy}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="blog-section" aria-labelledby="design-system-title">
          <p className="section-kicker">DESIGN SYSTEM</p>
          <h2 id="design-system-title">Keep the identity consistent</h2>
          <p>
            The portfolio relies on shared CSS variables for backgrounds, surfaces, text, borders, accents, and shadows. That
            approach lets the light and dark themes use the same layout without duplicating the entire interface.
          </p>
          <div className="blog-tech-grid">
            <div><strong>Next.js</strong><span>Routing, metadata, and rendering</span></div>
            <div><strong>TypeScript</strong><span>Safer component and data contracts</span></div>
            <div><strong>Framer Motion</strong><span>Focused, reduced-motion-aware animation</span></div>
            <div><strong>CSS Grid</strong><span>Responsive dashboard-style layouts</span></div>
          </div>
        </section>

        <section className="blog-section" aria-labelledby="quality-title">
          <p className="section-kicker">QUALITY CHECKS</p>
          <h2 id="quality-title">Build it, then prove it works</h2>
          <p>
            A portfolio should be as reliable as it is visual. Run the TypeScript compiler, create a production build, test the
            important routes, and inspect desktop, tablet, and mobile layouts. Check images, navigation, keyboard access, and
            browser console errors before considering the work complete.
          </p>
          <div className="blog-callout">
            <strong>Useful rule:</strong>
            <span>Use animation to guide attention, but keep every core action understandable without it.</span>
          </div>
        </section>

        <footer className="blog-footer">
          <div>
            <p className="section-kicker">NEXT STEP</p>
            <h2>Explore the work behind the guide.</h2>
          </div>
          <Link className="button" href="/projects">View my projects ↗</Link>
        </footer>
      </article>
    </main>
  );
}
