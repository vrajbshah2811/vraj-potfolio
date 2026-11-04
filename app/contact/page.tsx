import type { Metadata } from "next";
import { ContactExperience } from "@/components/ContactExperience";

export const metadata: Metadata = {
  title: "Contact — Vraj Shah",
  description: "Get in touch with Vraj Shah about AI, automation, creative projects, and interesting opportunities.",
};

export default function ContactPage() {
  return <ContactExperience />;
}
