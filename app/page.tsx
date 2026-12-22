"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { site } from "@/lib/content";
import { HeroRainbow } from "@/components/HeroRainbow";
import { RainbowText } from "@/components/RainbowText";
import { Reveal } from "@/components/Sections";
import { Timeline } from "@/components/Timeline";

const skillDescriptions: Record<string, string> = {
  Python: "Write automation scripts and build practical AI/ML applications and prototypes.",
  C: "Apply programming fundamentals to write structured, efficient C programs.",
  "Machine Learning": "Explore data-driven models for prediction, classification, and pattern recognition.",
  "Deep Learning": "Experiment with neural-network approaches using tools such as TensorFlow.",
  "Generative AI": "Build useful generative-AI applications, from chat experiences to creative tools.",
  "Agentic AI": "Explore AI agents that use tools and coordinate multi-step tasks.",
  NLP: "Analyze and compare text for practical tasks such as resume-to-role matching.",
  "Computer Vision": "Process images and video for applications such as vehicle detection and counting.",
  RAG: "Combine knowledge retrieval and generated responses in RAG-based systems.",
  TensorFlow: "Experiment with deep-learning models for AI and machine-learning applications.",
  "Scikit-learn": "Apply machine-learning tools to text analysis and other data workflows.",
  FastAPI: "Build Python APIs for application features and AI-backed services.",
  LangChain: "Build LLM-powered applications, retrieval pipelines, and intelligent agents.",
  OpenCV: "Work with image and video processing for computer-vision applications.",
  NumPy: "Use numerical arrays and core scientific-computing operations in Python.",
  Pandas: "Load, inspect, and transform structured data for analysis workflows.",
  Matplotlib: "Visualize data and experiment results with charts and plots.",
  Streamlit: "Create lightweight interactive interfaces for Python applications.",
  MySQL: "Store and query structured data for application workflows.",
  n8n: "Connect services and automate AI-enabled workflows with visual automation.",
  "VS Code": "Organize coding, debugging, and project work in Visual Studio Code.",
  Excel: "Organize and review tabular data with spreadsheet workflows.",
  "API Integration": "Connect applications and services through their APIs.",
  "Workflow Automation": "Coordinate applications and services to reduce repetitive tasks.",
};

function SkillFlipCard({ skill, index }: { skill: string; index: number }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <button
      type="button"
      className={`skill-card skill-card-${index % 6}${flipped ? " is-flipped" : ""}`}
      aria-pressed={flipped}
      aria-label={`${skill}: ${flipped ? "show skill name" : "show skill details"}`}
      onClick={() => setFlipped((current) => !current)}
    >
      <span className="skill-card-inner">
        <span className="skill-card-face skill-card-front" aria-hidden={flipped}>
          <span className="skill-card-mark" aria-hidden="true">
            {skill.split(/\s+/).map((word) => word[0]).join("").slice(0, 2).toUpperCase()}
          </span>
          <span className="skill-card-name">{skill}</span>
        </span>
        <span className="skill-card-face skill-card-back" aria-hidden={!flipped}>
          <span className="skill-card-back-title">{skill}</span>
          <span className="skill-card-description">{skillDescriptions[skill]}</span>
          <span className="skill-card-hint">Click to flip back</span>
        </span>
      </span>
    </button>
  );
}

export default function Home() {
  const [activeSkillGroup, setActiveSkillGroup] = useState("AI & Machine Learning");
  const selectedSkillGroup = site.skills.find((group) => group.group === activeSkillGroup) ?? site.skills[0];

  return (
    <main id="home">
      <HeroRainbow />

      <section id="about" className="home-about-full section-shell" aria-labelledby="home-about-title">
        <Reveal>
          <p className="section-kicker">A LITTLE ABOUT ME</p>
          <div className="home-about-intro">
            <div className="home-about-title">
              <span className="home-about-index">01 / ABOUT</span>
              <h2 id="home-about-title">Curious by nature.<br /><RainbowText>Builder by choice.</RainbowText></h2>
              <span className="home-about-title-accent" aria-hidden="true">✦</span>
            </div>
            <div className="home-about-bio">
              <p className="hero-role">{site.role} <span>·</span> {site.location}</p>
              <p>{site.intro}</p>
              {site.about.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              <a className="button button-secondary home-resume-link" href="/vraj-resume.jpeg" download="Vraj-Shah-Resume.jpeg">Download resume ↓</a>
            </div>
          </div>
        </Reveal>

        <div className="home-about-details">
          <Reveal className="home-about-profile-reveal">
            <div className="profile-visual home-about-profile" aria-label="Vraj Shah, AI Automation Developer">
              <Image
                className="profile-photo"
                src="/profile.jpg"
                alt="Vraj Shah"
                fill
                sizes="(max-width: 700px) calc(100vw - 36px), (max-width: 850px) 32vw, 28vw"
              />
              <span className="profile-orbit orbit-a" />
              <span className="profile-orbit orbit-b" />
              <span className="profile-location">{site.location}</span>
            </div>
          </Reveal>

          <Reveal className="home-about-education-reveal">
            <div className="home-about-card home-about-education">
              <p className="section-kicker">EDUCATION</p>
              <h3>Foundations for <RainbowText>what's next.</RainbowText></h3>
              <div className="education-grid">
                {site.education.map((item) => (
                  <article className="education-card" key={item.school}>
                    <span>EDUCATION</span>
                    <h4>{item.school}</h4>
                    <p>{item.degree}</p>
                    <small>{item.detail}</small>
                  </article>
                ))}
              </div>
            </div>
          </Reveal>
        </div>

        <section className="home-about-journey page-section" aria-labelledby="home-about-journey-title">
          <Reveal>
            <p className="section-kicker">THE AI & AUTOMATION JOURNEY</p>
            <h3 id="home-about-journey-title">Learning by <RainbowText>building.</RainbowText></h3>
            <p className="home-about-supporting-copy">My internships have let me explore practical Python, AI, Generative AI, Agentic AI, deep learning, and workflow automation through hands-on application work.</p>
            <Timeline items={site.experiences} />
          </Reveal>
        </section>

        <section className="home-about-skills page-section" aria-labelledby="home-about-skills-title">
          <Reveal>
            <p className="section-kicker">SKILLS & AREAS OF INTEREST</p>
            <h3 id="home-about-skills-title">Tools I like <RainbowText>to think with.</RainbowText></h3>
            <div className="skills-tabs" role="tablist" aria-label="Skill categories">
              {site.skills.map((group) => (
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeSkillGroup === group.group}
                  aria-controls="skills-panel"
                  className={activeSkillGroup === group.group ? "skills-tab is-active" : "skills-tab"}
                  key={group.group}
                  onClick={() => setActiveSkillGroup(group.group)}
                >
                  {group.group}
                </button>
              ))}
            </div>
            <div className="skills-grid" id="skills-panel" role="tabpanel" aria-label={`${selectedSkillGroup.group} skills`}>
              {selectedSkillGroup.items.map((skill, index) => (
                <SkillFlipCard key={skill} skill={skill} index={index} />
              ))}
            </div>
            <div className="home-about-interest-card">
              <div>
                <span className="home-about-interest-mark" aria-hidden="true">✦</span>
                <div><p className="section-kicker">WHAT I'M CURIOUS ABOUT</p><p className="home-about-interest-copy">Generative AI, agentic AI, retrieval-augmented generation, and thoughtful workflow automation.</p></div>
              </div>
              <Link className="text-link" href="/curiosity">Explore my About page ↗</Link>
            </div>
          </Reveal>
        </section>

        <section className="home-about-finish page-section" aria-label="More about Vraj">
          <Reveal>
            <div className="home-about-card home-about-certifications">
              <p className="section-kicker">CERTIFICATIONS</p>
              <div className="cert-list">
                {site.certifications.map((certification, index) => (
                  <div key={certification}><span>✦ 0{index + 1}</span>{certification}</div>
                ))}
              </div>
            </div>
          </Reveal>
          <Reveal>
            <div className="home-about-card home-about-off-clock">
              <p className="section-kicker">OFF THE CLOCK</p>
              <h3>Still following <RainbowText>curiosity.</RainbowText></h3>
              <p>I speak {site.languages.join(", ")} and enjoy learning new tools, sketching ideas, and turning workflows into small experiments beyond the day-to-day work.</p>
              <Link className="text-link" href="/curiosity">Visit my About page ↗</Link>
            </div>
          </Reveal>
        </section>
      </section>
    </main>
  );
}
