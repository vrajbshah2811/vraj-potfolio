import Link from "next/link";
import { createPageMetadata } from "@/lib/seo";

const articlePath = "/blog/how-i-built-my-personal-portfolio";

export const metadata = createPageMetadata({
  title: "How I Built My Personal Portfolio Website – From Idea to Deployment",
  description:
    "Vraj Shah's first-person case study on planning, designing, building, and deploying his interactive Next.js portfolio.",
  path: articlePath,
});

const contents = [
  ["introduction", "Introduction"],
  ["planning-and-design", "Planning and design"],
  ["technology-stack", "Technology stack"],
  ["main-sections", "Building the main sections"],
  ["interactive-features", "Interactive features"],
  ["responsive-design", "Responsive design"],
  ["challenges", "Challenges and solutions"],
  ["seo", "SEO and discoverability"],
  ["deployment", "Deployment"],
  ["lessons", "What I learned"],
  ["whats-next", "What's next"],
  ["conclusion", "Conclusion"],
] as const;

export default function PortfolioBuildStoryPage() {
  return (
    <main className="standard-page section-shell portfolio-story">
      <Link className="portfolio-story-back" href="/blog">
        <span aria-hidden="true">←</span> Back to the blog
      </Link>

      <header className="portfolio-story-heading">
        <p className="section-kicker">A PERSONAL BUILD STORY · 12 MIN READ</p>
        <h1 className="page-title">
          How I Built My Personal Portfolio Website – From Idea to Deployment
        </h1>
        <p className="section-lead">
          I wanted a portfolio that felt like me: part professional introduction, part
          project showcase, and part interactive playground. Here is how I turned that
          idea into a live website.
        </p>
        <div className="portfolio-story-byline">
          <span>By Vraj Shah</span>
          <span aria-hidden="true">·</span>
          <span>Next.js App Router</span>
          <span aria-hidden="true">·</span>
          <a href="https://vraj-potfolio.vercel.app/" target="_blank" rel="noreferrer">
            View the live site ↗
          </a>
        </div>
      </header>

      <nav className="portfolio-story-toc" aria-label="Article contents">
        <p className="section-kicker">IN THIS STORY</p>
        <ol>
          {contents.map(([id, title]) => (
            <li key={id}>
              <a href={`#${id}`}>{title}</a>
            </li>
          ))}
        </ol>
      </nav>

      <article className="portfolio-story-article">
        <section id="introduction" className="portfolio-story-section">
          <p className="section-kicker">01 · THE IDEA</p>
          <h2>Introduction</h2>
          <p>
            I built my personal portfolio because I wanted one clear place to introduce
            myself, share the work I care about, and make it easy for someone to get in
            touch. A traditional resume can list skills and experience, but it cannot
            always show how I think, what I enjoy building, or the details I put into a
            product.
          </p>
          <p>
            My goal was to create more than an online resume. I wanted a useful
            professional home that could also show my personality: projects with context,
            a little visual playfulness, and interactive details that reward exploration
            without hiding the important information. The live result is{" "}
            <a href="https://vraj-potfolio.vercel.app/" target="_blank" rel="noreferrer">
              vraj-potfolio.vercel.app
            </a>
            .
          </p>
        </section>

        <section id="planning-and-design" className="portfolio-story-section">
          <p className="section-kicker">02 · THE PLAN</p>
          <h2>Planning and design</h2>
          <p>
            Before building components, I thought about the questions a visitor might
            have: Who am I? What do I work on? Can I see examples? How do I contact
            Vraj? Those questions became the backbone of the navigation and page
            structure.
          </p>
          <p>
            I took inspiration from modern product interfaces and creative developer
            portfolios, then shaped the visual language around my own identity. The
            changing light and dark themes, soft gradients, rounded cards, and colorful
            accents give the site a friendly tone. Motion and hover states add feedback;
            they are there to support the content, not compete with it.
          </p>
          <p>
            I also planned for different screen sizes from the start. A project grid or
            illustration that feels balanced on a wide monitor still needs a sensible
            single-column version on a phone. That meant treating spacing, text width,
            and image crops as part of the design rather than a final cleanup step.
          </p>
        </section>

        <section id="technology-stack" className="portfolio-story-section">
          <p className="section-kicker">03 · THE TOOLS</p>
          <h2>Technology stack</h2>
          <p>
            I chose tools that let me build a multi-page site, add useful interactions,
            and keep the code organized as the portfolio grew. The repository uses:
          </p>
          <ul>
            <li>
              <strong>Next.js 14 App Router</strong> for file-based routes, shared layouts,
              server-rendered pages, metadata, and the production build.
            </li>
            <li>
              <strong>React 18</strong> for reusable interface components and the
              interactive parts of the site.
            </li>
            <li>
              <strong>TypeScript 5</strong> for typed page and component code, including
              the portfolio data and interactive state.
            </li>
            <li>
              <strong>Tailwind CSS 3</strong> is installed and configured in the project.
              The visual system itself is mostly authored CSS: the global and
              interaction styles define the layouts, design tokens, and responsive
              details instead of relying heavily on utility classes.
            </li>
            <li>
              <strong>Framer Motion</strong> powers focused animations, including the
              moving hero character and interactive page elements. Motion-sensitive
              components use reduced-motion preferences.
            </li>
            <li>
              <strong>Next.js Image</strong> serves images in components that need
              responsive sizing, and <strong>SVG</strong> gives the hero illustration,
              icons, and decorative graphics crisp scaling.
            </li>
            <li>
              <strong>Custom CSS and WebGL2</strong> create the theme-aware interface,
              transitions, and fluid cursor effect. The sound and musical-keyboard
              interactions use the browser&apos;s Web Audio API.
            </li>
          </ul>
          <p>
            This combination gives me structure without forcing every section into the
            same visual pattern. I can use shared components where consistency matters
            and keep custom page experiences where they make the portfolio more
            memorable.
          </p>
        </section>

        <section id="main-sections" className="portfolio-story-section">
          <p className="section-kicker">04 · THE EXPERIENCE</p>
          <h2>Building the main sections</h2>
          <h3>Home and hero</h3>
          <p>
            The homepage starts with a direct introduction to me as an AI Automation
            Developer, a short description of the work I do, and clear links to my
            projects and contact page. The animated rainbow and yellow-hoodie character
            make the first screen recognizable while keeping the main message readable.
          </p>
          <h3>About, skills, and technology slider</h3>
          <p>
            My introduction, education, experience timeline, and skills are presented on
            the homepage and the interactive About experience at <code>/curiosity</code>.
            Skill categories can be selected, and individual skill cards flip to reveal
            short descriptions. The curiosity page adds an automatically moving,
            horizontally scrollable technology track that pauses during interaction.
          </p>
          <h3>Projects and case studies</h3>
          <p>
            The Projects page presents selected work with filters. Opening a project
            leads to its own case-study route, where I can give the work more room
            through structured details, diagrams, galleries, and related projects. This
            helps visitors understand more than a project name or technology list.
          </p>
          <h3>Blog, games, and contact</h3>
          <p>
            The Blog is where I can explain decisions and lessons in more depth; this
            article is one such case study. The Games page offers small playable
            experiences, including a reaction test, memory matching, tic-tac-toe, a
            number guessing game, and rock-paper-scissors. The Contact page gathers
            ways to reach me alongside a contact form.
          </p>
          <p>
            Shared navigation keeps the main destinations available across the site.
            The header also includes a theme control, while the shared layout keeps
            repeated interface elements in one place.
          </p>
        </section>

        <section id="interactive-features" className="portfolio-story-section">
          <p className="section-kicker">05 · THE DETAILS</p>
          <h2>Interactive features and personal touches</h2>
          <p>
            The dark and light themes use shared CSS variables for surfaces, text,
            borders, and accents. Switching themes updates the document theme and saves
            the preference in local storage, so the interface can return to the
            visitor&apos;s choice.
          </p>
          <p>
            I use motion for small moments of feedback: cards respond to hover, the
            rainbow reacts to a pointer, and the hero character moves. The site also
            respects reduced-motion preferences in its animation-heavy elements. On
            compatible desktop browsers, a WebGL2 canvas adds a fluid rainbow cursor
            trail and a splash on click; the rendering uses a low-quality setting to
            keep the effect more considerate of performance.
          </p>
          <p>
            Personal branding comes from the combination of my portrait, the rainbow,
            and the custom character rather than a generic template. I also use a
            childhood photo as a small identity detail in the shared site header and
            browser icon. That personal element adds a bit of history without taking
            attention away from the work itself.
          </p>
          <p>
            The curiosity playground extends that personality into the interface. It
            includes a technology slider, a generative-art machine with adjustable
            controls and presets, a musical keyboard, and small interactive desk
            elements. These are optional explorations; the core navigation and project
            information remain straightforward.
          </p>
        </section>

        <section id="responsive-design" className="portfolio-story-section">
          <p className="section-kicker">06 · EVERY SCREEN</p>
          <h2>Responsive design</h2>
          <p>
            The portfolio uses CSS Grid, flexible sizing, and media queries to adapt
            between desktop, tablet, and mobile layouts. Multi-column content can
            collapse into a single column; the skills grid reduces its column count;
            and page padding and heading sizes scale down for narrow screens.
          </p>
          <p>
            Navigation also changes on smaller screens to use a compact menu. Images
            rendered with Next.js Image receive responsive size hints, while decorative
            art scales within its layout instead of forcing the page wider. I treat
            touch and keyboard use as part of responsive behavior too: controls remain
            real buttons or links, and the technology track can be scrolled
            horizontally.
          </p>
        </section>

        <section id="challenges" className="portfolio-story-section">
          <p className="section-kicker">07 · THE ITERATION</p>
          <h2>Development challenges and solutions</h2>
          <ul>
            <li>
              <strong>Keeping pages consistent.</strong> I use a shared layout,
              navigation, theme provider, and reusable components so site-wide behavior
              does not need to be recreated for every route.
            </li>
            <li>
              <strong>Making complex layouts fit smaller screens.</strong> I use
              breakpoints to reflow grids, reduce columns, and adjust spacing instead
              of shrinking desktop layouts until they are uncomfortable.
            </li>
            <li>
              <strong>Positioning imagery and illustration.</strong> The hero art,
              portraits, and project visuals need different crops and layering. I
              handle those with dedicated containers, responsive sizing, and
              `object-fit`-style image treatment where the component calls for it.
            </li>
            <li>
              <strong>Balancing motion with usability.</strong> Animated details can
              make an interface feel alive, but they should not block content or run
              unnecessarily. I use pointer-transparent layers for visual effects and
              reduced-motion checks in interactive components.
            </li>
            <li>
              <strong>Being intentional with visual effects.</strong> A canvas effect
              has a real rendering cost, so I keep its quality conservative and rely on
              simpler CSS and SVG for many of the other flourishes.
            </li>
          </ul>
        </section>

        <section id="seo" className="portfolio-story-section">
          <p className="section-kicker">08 · BEING FINDABLE</p>
          <h2>SEO and discoverability</h2>
          <p>
            The site uses page-specific titles and descriptions, canonical URLs, and
            Open Graph and Twitter metadata through a shared metadata helper. The root
            layout also provides site-wide metadata and Person JSON-LD with my name,
            role, website, and public profile links. The sitemap and robots routes are
            generated by Next.js, and the sitemap includes the portfolio&apos;s main
            pages and project case studies.
          </p>
          <p>
            I have also included Google&apos;s HTML verification file in the public
            assets. Verification, sitemap submission, and URL indexing are steps I
            complete in Google Search Console after the site is deployed: verify
            ownership, submit <code>/sitemap.xml</code>, then use URL Inspection to
            request crawling for important new pages. Having the verification file and
            sitemap in the codebase makes the site ready for that workflow, but the
            Search Console dashboard is where I confirm submission and indexing status.
          </p>
          <pre className="portfolio-story-code"><code>{`export const metadata = createPageMetadata({
  title: "How I Built My Personal Portfolio Website",
  description: "A first-person case study of my portfolio build.",
  path: "/blog/how-i-built-my-personal-portfolio",
});`}</code></pre>
        </section>

        <section id="deployment" className="portfolio-story-section">
          <p className="section-kicker">09 · GOING LIVE</p>
          <h2>Deployment</h2>
          <p>
            I use Git to track changes and GitHub to host the source repository. The
            live portfolio is deployed on Vercel at{" "}
            <a href="https://vraj-potfolio.vercel.app/" target="_blank" rel="noreferrer">
              vraj-potfolio.vercel.app
            </a>
            . The project&apos;s build script runs <code>next build</code>, which gives
            me a production build to verify before publishing.
          </p>
          <p>
            In a Git-connected Vercel setup, the workflow is simple: push a change to
            GitHub, let Vercel build the selected branch, and review the resulting
            deployment. Preview deployments are useful for checking a change before it
            becomes the production version; updates to the configured production branch
            can publish automatically. I keep this explanation focused on the workflow
            rather than claiming settings that are not stored in the repository.
          </p>
        </section>

        <section id="lessons" className="portfolio-story-section">
          <p className="section-kicker">10 · LOOKING BACK</p>
          <h2>What I learned</h2>
          <p>
            Building this portfolio has helped me connect frontend engineering with
            communication. A project page is not only a place to show a screenshot; it
            needs enough context for another person to understand the problem and my
            approach. Good interface design is similar: visual polish matters, but so
            do hierarchy, readable copy, and obvious next steps.
          </p>
          <p>
            I have also learned to debug in small steps, check layouts at multiple
            widths, and treat SEO and deployment as part of building a website rather
            than last-minute extras. Most importantly, I learned that a portfolio is
            never really finished. Each new project, skill, and lesson gives me a reason
            to revisit how I present my work.
          </p>
        </section>

        <section id="whats-next" className="portfolio-story-section">
          <p className="section-kicker">11 · KEEP BUILDING</p>
          <h2>What&apos;s next</h2>
          <p>
            I plan to keep adding projects as I build them, improve the interactions
            where they make the experience clearer, and continue tuning performance.
            I also want to keep strengthening accessibility, refine the mobile
            experience, and use the curiosity area for new experiments. The goal is not
            to add motion for its own sake; it is to make each improvement useful to
            the people visiting the site.
          </p>
        </section>

        <section id="conclusion" className="portfolio-story-section">
          <p className="section-kicker">12 · THE NEXT ITERATION</p>
          <h2>Conclusion</h2>
          <p>
            This portfolio began as a way to introduce myself and grew into a small
            product of its own: a place for my projects, experiments, and ideas. Taking
            it from a rough plan to a live site taught me to balance personality with
            clarity and visual ambition with maintainability.
          </p>
          <p>
            I am continuing to grow as an AI Automation Developer, and I expect this
            site to grow with me. I will keep learning by building, improving what is
            already here, and sharing the work along the way.
          </p>
        </section>
      </article>

      <footer className="portfolio-story-footer">
        <p className="section-kicker">KEEP EXPLORING</p>
        <div>
          <Link className="button button-secondary" href="/blog">
            ← Back to the blog
          </Link>
          <Link className="button" href="/projects">
            Explore my projects ↗
          </Link>
        </div>
      </footer>
    </main>
  );
}
