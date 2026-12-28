import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import "./interactive.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { SoundProvider } from "@/components/SoundProvider";
import { HeaderBlocker } from "@/components/HeaderBlocker";
import { CustomCursor } from "@/components/CustomCursor";
import { MonochromeUniverse } from "@/components/MonochromeUniverse";
import { FooterPeek } from "@/components/FooterPeek";
import SplashCursor from "@/components/SplashCursor";
import { site } from "@/lib/content";
import { siteUrl } from "@/lib/seo";

const pageTitle = "Vraj Shah | AI/ML Developer & Python Developer";
const pageDescription = "Vraj Shah is an AI/ML and Python developer and AI automation engineer in Ahmedabad, India, building machine-learning applications and useful workflow automation.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: pageTitle, template: "%s | Vraj Shah" },
  description: pageDescription,
  alternates: { canonical: siteUrl },
  openGraph: {
    type: "website",
    siteName: site.name,
    url: siteUrl,
    title: pageTitle,
    description: pageDescription,
    locale: "en_IN",
    images: [{ url: "/og-image.svg" }],
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: pageDescription,
    images: ["/og-image.svg"],
  },
  icons: { icon: { url: "/vraj%20img.jpeg", type: "image/jpeg" } },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  jobTitle: "AI/ML Developer, Python Developer, and AI Automation Engineer",
  url: siteUrl,
  sameAs: [site.linkedin, "https://github.com/vrajbshah2811"],
};

const themeScript = `try{const t=localStorage.getItem('vraj-theme');document.documentElement.dataset.theme=t==='light'||t==='dark'?t:'dark'}catch(e){document.documentElement.dataset.theme='dark'}`;
export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en" suppressHydrationWarning>
			<head>
				<script dangerouslySetInnerHTML={{ __html: themeScript }} />
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
				/>
			</head>
			<body>
				<Script
					src="/kadders-snow.js"
					data-until="2027-01-02"
					data-density="0.6"
					data-marked-only="on"
					data-lights="off"
					strategy="afterInteractive"
				/>
				<ThemeProvider>
					<MonochromeUniverse />
					<SoundProvider>
						<SplashCursor
							rainbow
							size={1}
							force={1}
							swirl={3}
							trail={1}
							quality="low"
							intro={false}
							theme="dark"
							zIndex={5}
						/>
						<CustomCursor />
						<HeaderBlocker />
						{children}
						<FooterPeek />
					</SoundProvider>
				</ThemeProvider>
			</body>
		</html>
	);
}
