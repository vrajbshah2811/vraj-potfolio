"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { site } from "@/lib/content";
import { YellowHoodieMascot } from "./YellowHoodieMascot";

type ContactField = "name" | "email" | "subject" | "message";
type ContactForm = Record<ContactField, string>;
type FormNotice = { kind: "success" | "error"; message: string } | null;

const initialForm: ContactForm = { name: "", email: "", subject: "", message: "" };

function isRealGithubUrl(url: string) {
  return /^https:\/\/github\.com\/[^/]+(?:\/.*)?$/.test(url)
    && !url.includes("your-github-username");
}

function ContactIcon({ name }: { name: "email" | "phone" | "location" | "linkedin" | "github" }) {
  const paths = {
    email: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4 7 8 6 8-6" /></>,
    phone: <path d="M7 3h3l2 5-2 2a15 15 0 0 0 4 4l2-2 5 2v3c0 1.1-.9 2-2 2A16 16 0 0 1 5 5c0-1.1.9-2 2-2Z" />,
    location: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    linkedin: <><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M8 10v7M8 7v.01M12 17v-7m0 3a3 3 0 0 1 6 0v4" /></>,
    github: <><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 6v-3.9a3.4 3.4 0 0 0-.9-2.7c3-.3 6.1-1.5 6.1-6.7a5.2 5.2 0 0 0-1.4-3.6 4.8 4.8 0 0 0-.1-3.6S17.5 1.2 15 3a13.4 13.4 0 0 0-7 0C5.5 1.2 4.3 2.5 4.3 2.5a4.8 4.8 0 0 0-.1 3.6A5.2 5.2 0 0 0 2.8 9.7c0 5.2 3.1 6.4 6.1 6.7A3.4 3.4 0 0 0 8 19v3" /></>,
  };

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}

export function ContactExperience() {
  const reducedMotion = useReducedMotion();
  const [form, setForm] = useState<ContactForm>(initialForm);
  const [errors, setErrors] = useState<Partial<Record<ContactField, string>>>({});
  const [notice, setNotice] = useState<FormNotice>(null);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState("");
  const copiedTimer = useRef<number | null>(null);

  useEffect(() => () => {
    if (copiedTimer.current !== null) window.clearTimeout(copiedTimer.current);
  }, []);

  const copyToClipboard = async (label: string, value: string) => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard access is unavailable in this browser.");
      await navigator.clipboard.writeText(value);
      setCopied(`${label} copied`);
    } catch {
      setCopied(`Couldn't copy ${label.toLowerCase()}. Please select and copy it.`);
    }
    if (copiedTimer.current !== null) window.clearTimeout(copiedTimer.current);
    copiedTimer.current = window.setTimeout(() => setCopied(""), 2600);
  };

  const updateField = (field: ContactField, value: string) => {
    setForm(current => ({ ...current, [field]: value }));
    setErrors(current => {
      const next = { ...current };
      delete next[field];
      return next;
    });
    setNotice(null);
  };

  const validate = () => {
    const next: Partial<Record<ContactField, string>> = {};
    if (!form.name.trim()) next.name = "Please enter your name.";
    if (!form.email.trim()) next.email = "Please enter your email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = "Enter a valid email address.";
    if (!form.subject.trim()) next.subject = "Please add a subject.";
    if (!form.message.trim()) next.message = "Please write a short message.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submitForm = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting || !validate()) return;

    const endpoint = process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT?.trim();
    if (!endpoint) {
      setNotice({
        kind: "error",
        message: "The contact form isn't connected yet. Please email me directly using the email card.",
      });
      return;
    }

    setSubmitting(true);
    setNotice(null);
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!response.ok) {
        setNotice({ kind: "error", message: "Your message couldn't be sent. Please try again or email me directly." });
        return;
      }
      setForm(initialForm);
      setErrors({});
      setNotice({ kind: "success", message: "Your message is on its way. Thanks for reaching out!" });
    } catch {
      setNotice({ kind: "error", message: "A connection issue stopped your message from sending. Please try again or email me directly." });
    } finally {
      setSubmitting(false);
    }
  };

  const githubAvailable = isRealGithubUrl(site.github);
  const entrance = (delay = 0) => reducedMotion
    ? { initial: false as const }
    : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.55, delay } };

  return (
    <main className="contact-page">
      <div className="contact-page-inner">
        <motion.section className="contact-hero" {...entrance()}>
          <div className="contact-hero-copy">
            <p className="contact-eyebrow"><span /> LET&apos;S CONNECT</p>
            <h1>Have an idea? Let&apos;s build something <span>amazing.</span></h1>
            <p className="contact-intro">
              I&apos;m always open to discussing AI, automation, creative projects, and interesting opportunities.
            </p>
          </div>
          <div className="contact-hero-art" aria-hidden="true">
            <svg className="contact-rainbow" viewBox="0 0 220 150">
              <path d="M18 132a92 92 0 0 1 184 0" />
              <path d="M36 132a74 74 0 0 1 148 0" />
              <path d="M54 132a56 56 0 0 1 112 0" />
              <path d="M72 132a38 38 0 0 1 76 0" />
            </svg>
            <div className="contact-mascot"><YellowHoodieMascot reducedMotion={Boolean(reducedMotion)} /></div>
          </div>
        </motion.section>

        <div className="contact-content-grid">
          <section className="contact-details-column" aria-label="Ways to contact Vraj">
            <motion.article className="contact-info-card contact-email-card" {...entrance(0.08)}>
              <div className="contact-card-icon"><ContactIcon name="email" /></div>
              <div className="contact-card-copy">
                <span className="contact-card-label">EMAIL</span>
                <a className="contact-card-value" href={`mailto:${site.email}`}>{site.email}</a>
              </div>
              <div className="contact-card-actions">
                <button type="button" onClick={() => copyToClipboard("Email", site.email)} aria-label="Copy email address">Copy</button>
                <a href={`mailto:${site.email}`} aria-label="Open email">↗</a>
              </div>
            </motion.article>

            <motion.article className="contact-info-card" {...entrance(0.14)}>
              <div className="contact-card-icon contact-phone-icon"><ContactIcon name="phone" /></div>
              <div className="contact-card-copy">
                <span className="contact-card-label">PHONE</span>
                <a className="contact-card-value" href={`tel:${site.phone.replaceAll(" ", "")}`}>{site.phone}</a>
              </div>
              <div className="contact-card-actions">
                <button type="button" onClick={() => copyToClipboard("Phone number", site.phone)} aria-label="Copy phone number">Copy</button>
                <a href={`tel:${site.phone.replaceAll(" ", "")}`} aria-label="Call Vraj">↗</a>
              </div>
            </motion.article>

            <motion.article className="contact-info-card contact-location-card" {...entrance(0.2)}>
              <div className="contact-card-icon contact-location-icon"><ContactIcon name="location" /></div>
              <div className="contact-card-copy">
                <span className="contact-card-label">LOCATION</span>
                <span className="contact-card-value">Ahmedabad, Gujarat, India</span>
              </div>
              <div className="contact-mini-map" aria-hidden="true">
                <span className="contact-map-grid" />
                <span className="contact-map-pin" />
              </div>
            </motion.article>

            <div className="contact-social-grid">
              <motion.a className="contact-social-card" href={site.linkedin} target="_blank" rel="noopener noreferrer" {...entrance(0.26)}>
                <ContactIcon name="linkedin" /><span>LinkedIn</span><span className="contact-social-arrow">↗</span>
              </motion.a>
              {githubAvailable && (
                <motion.a className="contact-social-card" href={site.github} target="_blank" rel="noopener noreferrer" {...entrance(0.32)}>
                  <ContactIcon name="github" /><span>GitHub</span><span className="contact-social-arrow">↗</span>
                </motion.a>
              )}
            </div>
            <p className="contact-copy-feedback" aria-live="polite">{copied}</p>
          </section>

          <motion.section className="contact-form-card" aria-labelledby="contact-form-title" {...entrance(0.16)}>
            <div className="contact-form-heading">
              <span className="contact-card-label">A NOTE TO VRAJ</span>
              <h2 id="contact-form-title">Let&apos;s start a conversation.</h2>
              <p>Tell me a little about what you have in mind.</p>
            </div>
            {!process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT?.trim() && (
              <p className="contact-config-note">
                The form is awaiting an endpoint. Set <code>NEXT_PUBLIC_FORMSPREE_ENDPOINT</code> to enable sending, or email me directly.
              </p>
            )}
            <form className="contact-page-form" noValidate onSubmit={submitForm}>
              <div className="contact-form-row">
                <label>
                  Full Name
                  <input name="name" autoComplete="name" value={form.name} onChange={event => updateField("name", event.target.value)} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "contact-name-error" : undefined} placeholder="Your name" />
                  {errors.name && <span className="contact-field-error" id="contact-name-error">{errors.name}</span>}
                </label>
                <label>
                  Email Address
                  <input name="email" type="email" autoComplete="email" value={form.email} onChange={event => updateField("email", event.target.value)} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "contact-email-error" : undefined} placeholder="you@example.com" />
                  {errors.email && <span className="contact-field-error" id="contact-email-error">{errors.email}</span>}
                </label>
              </div>
              <label>
                Subject
                <input name="subject" value={form.subject} onChange={event => updateField("subject", event.target.value)} aria-invalid={Boolean(errors.subject)} aria-describedby={errors.subject ? "contact-subject-error" : undefined} placeholder="What would you like to discuss?" />
                {errors.subject && <span className="contact-field-error" id="contact-subject-error">{errors.subject}</span>}
              </label>
              <label>
                Message
                <textarea name="message" rows={5} value={form.message} onChange={event => updateField("message", event.target.value)} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? "contact-message-error" : undefined} placeholder="A few details about your idea..." />
                {errors.message && <span className="contact-field-error" id="contact-message-error">{errors.message}</span>}
              </label>
              {notice && <p className={`contact-form-notice ${notice.kind}`} role={notice.kind === "error" ? "alert" : "status"}>{notice.message}</p>}
              <button className="contact-submit-button" type="submit" disabled={submitting}>
                {submitting ? "Sending..." : "Send a hello ↗"}
              </button>
              <p className="contact-form-alternative">Prefer email? <a href={`mailto:${site.email}`}>Write to me directly ↗</a></p>
            </form>
          </motion.section>
        </div>
      </div>
    </main>
  );
}
