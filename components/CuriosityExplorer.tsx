"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { site } from "@/lib/content";
import { useSound } from "./SoundProvider";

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
        <div className="topic-cloud">
          {site.curiosity.topics.map((topic, index) => (
            <div className="topic-tile" key={topic.name}>
              <span className={`topic-mark topic-mark-${index % 5}`} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <strong>{topic.name}</strong>
              <small>{topic.group}</small>
            </div>
          ))}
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