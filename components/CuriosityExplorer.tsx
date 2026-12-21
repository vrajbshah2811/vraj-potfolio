"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { site } from "@/lib/content";
import { useSound } from "./SoundProvider";

const technologyLogos: Record<string, string> = {
  Python: "/technology-logos/python.svg",
  LangChain: "/technology-logos/langchain.svg",
  LangGraph: "/technology-logos/langgraph.svg",
  n8n: "/technology-logos/n8n.svg",
  FastAPI: "/technology-logos/fastapi.svg",
};

function TechnologyIcon({ name }: { name: string }) {
  const logo = technologyLogos[name];
  if (logo) {
    return <Image className="topic-brand-logo" src={logo} alt="" aria-hidden="true" width={40} height={40} />;
  }

  let glyph: React.ReactNode;
  switch (name) {
    case "AI / ML":
      glyph = (
        <>
          <path d="m12 16 9-7m-9 7 10 10m-1-17 9 5m-9-5 7-5m2 10h8m-8 0 5 14m-12-2-7 11m14-9 8 8" />
          <circle cx="12" cy="16" r="3" />
          <circle cx="21" cy="9" r="3" />
          <circle cx="30" cy="14" r="3" />
          <circle cx="22" cy="26" r="3" />
          <circle cx="15" cy="37" r="3" />
          <circle cx="35" cy="36" r="3" />
        </>
      );
      break;
    case "LLMs":
      glyph = (
        <>
          <path d="M11 10h24a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6H22l-9 7v-7a6 6 0 0 1-6-6V16a6 6 0 0 1 6-6Z" />
          <path d="M16 19h17M16 24h12" />
          <circle cx="17" cy="29" r="1" />
          <circle cx="23" cy="29" r="1" />
          <circle cx="29" cy="29" r="1" />
        </>
      );
      break;
    case "Generative AI":
      glyph = (
        <>
          <path d="m24 5 4.5 13.5L42 23l-13.5 4.5L24 41l-4.5-13.5L6 23l13.5-4.5L24 5Z" />
          <path d="m38 31 2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5ZM11 4l1.5 4.5L17 10l-4.5 1.5L11 16l-1.5-4.5L5 10l4.5-1.5L11 4Z" />
        </>
      );
      break;
    case "Agentic AI":
      glyph = (
        <>
          <path d="M24 17v7m0 0H13m11 0h11m-11 0v11M24 9V5" />
          <circle cx="24" cy="14" r="5" />
          <circle cx="13" cy="24" r="4" />
          <circle cx="35" cy="24" r="4" />
          <circle cx="24" cy="36" r="4" />
          <path d="M10 8a18 18 0 0 1 27 1m1 31a18 18 0 0 1-28 0" />
        </>
      );
      break;
    case "RAG":
      glyph = (
        <>
          <path d="M11 6h16l8 8v13M27 6v9h9M16 21h11m-11 5h8" />
          <path d="M11 6v36h12" />
          <circle cx="33" cy="33" r="7" />
          <path d="m38 38 5 5" />
        </>
      );
      break;
    case "AI Automation":
      glyph = (
        <>
          <rect x="5" y="12" width="10" height="10" rx="2" />
          <rect x="33" y="12" width="10" height="10" rx="2" />
          <rect x="19" y="30" width="10" height="10" rx="2" />
          <path d="M15 17h18M24 22v8" />
          <path d="m29 26-5 5-5-5" />
        </>
      );
      break;
    case "Vector databases":
      glyph = (
        <>
          <ellipse cx="17" cy="11" rx="10" ry="4" />
          <path d="M7 11v22c0 2.2 4.5 4 10 4 2.2 0 4.2-.3 5.9-.8M27 11v10M7 19c0 2.2 4.5 4 10 4 2.4 0 4.5-.3 6.3-.9M7 27c0 2.2 4.5 4 10 4 2.4 0 4.5-.3 6.3-.9" />
          <path d="m31 35 10-10m0 0v7m0-7h-7" />
        </>
      );
      break;
    default:
      glyph = null;
  }

  return (
    <svg className="topic-category-glyph" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {glyph}
    </svg>
  );
}

export function CuriosityExplorer() {
  const [ideaIndex, setIdeaIndex] = useState(0);
  const { play } = useSound();
  const reducedMotion = useReducedMotion();
  const ideas = site.curiosity.ideas;

  const nextIdea = () => {
    setIdeaIndex((current) => (current + 1 + Math.floor(Math.random() * (ideas.length - 1))) % ideas.length);
    play("pop");
  };

  return (
    <div className="curiosity-explorer">
      <section className="curiosity-section">
        <div className="section-kicker">AI EXPERIMENTS</div>
        <h2>Ideas tested <span className="rainbow-text">in practice.</span></h2>
        <div className="experiment-grid">
          {site.curiosity.experiments.map((experiment, index) => (
            <motion.article className={`experiment-card experiment-${experiment.color}`} key={experiment.title} whileHover={reducedMotion ? undefined : { y: -4 }}>
              <span className="experiment-index">0{index + 1}</span>
              <h3>{experiment.title}</h3>
              <p>{experiment.detail}</p>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="curiosity-section">
        <div className="section-kicker">TECHNOLOGY DISCOVERIES</div>
        <h2>My technical <span className="rainbow-text">orbit.</span></h2>
        <p className="section-lead">A mix of tools already in my toolbox and topics I want to understand more deeply.</p>
        <div className="technology-slider" role="region" aria-label="Technology skills slider" tabIndex={0}>
          <div className="technology-track">
            {[false, true].map((isClone) => (
              <div className="technology-group" role="list" aria-hidden={isClone || undefined} key={String(isClone)}>
                {site.curiosity.topics.map((topic) => (
                  <article className="topic-tile" role="listitem" key={topic.name}>
                    <span className="topic-icon">
                      <TechnologyIcon name={topic.name} />
                    </span>
                    <strong>{topic.name}</strong>
                    <small>{topic.group}</small>
                  </article>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="curiosity-section curiosity-bottom-grid">
        <div>
          <div className="section-kicker">LEARNING TIMELINE</div>
          <ol className="learning-path">
            {site.curiosity.learningPath.map((step, index) => (
              <li key={step.title}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div><h3>{step.title}</h3><p>{step.detail}</p></div>
              </li>
            ))}
          </ol>
        </div>
        <div className="idea-generator">
          <div className="section-kicker">RANDOM CURIOSITY</div>
          <motion.p key={ideaIndex} initial={reducedMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="idea-prompt">{ideas[ideaIndex]}</motion.p>
          <button type="button" className="idea-button" onClick={nextIdea}>Generate an idea <span aria-hidden="true">↗</span></button>
        </div>
      </section>
    </div>
  );
}