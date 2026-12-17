import { ContactExperience } from "@/components/ContactExperience";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Contact",
  description: "Contact Vraj Shah, an AI/ML and Python developer, about machine learning, AI automation, collaboration, and project opportunities.",
  path: "/contact",
});

export default function ContactPage() {
  return <ContactExperience />;
}
