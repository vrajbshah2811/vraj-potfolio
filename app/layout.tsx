import type { Metadata } from "next";
import "./globals.css";
import "./interactive.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { SoundProvider } from "@/components/SoundProvider";
import { HeaderBlocker } from "@/components/HeaderBlocker";
import { CustomCursor } from "@/components/CustomCursor";
import { FooterPeek } from "@/components/FooterPeek";
import { PageTransition } from "@/components/PageTransition";
import SplashCursor from "@/components/SplashCursor";
export const metadata: Metadata = {
 metadataBase: new URL("http://localhost:3000"),
 title: "Vraj Shah — AI Automation Developer",
 description: "Vraj Shah is an AI Automation Developer in Ahmedabad, India, building useful AI systems and thoughtful workflow automation.",
 openGraph: { title: "Vraj Shah — AI Automation Developer", description: "Curious about AI, practical projects and thoughtful automation.", images: ["/og-image.svg"], type: "website" },
 twitter: { card: "summary_large_image", title: "Vraj Shah — AI Automation Developer", images: ["/og-image.svg"] },
 icons: { icon: "/favicon.svg" }
};
const themeScript = `try{const t=localStorage.getItem('vraj-theme');document.documentElement.dataset.theme=t==='light'||t==='dark'?t:'dark'}catch(e){document.documentElement.dataset.theme='dark'}`;
export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en" suppressHydrationWarning>
			<head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
			<body>
				<ThemeProvider>
					<SoundProvider>
						<SplashCursor
							colors={["#C987FF", "#6266FF", "#FFD04A"]}
							rainbow={false}
							size={0.45}
							force={0.55}
							swirl={1.5}
							trail={0.65}
							intensity={0.55}
							glow={0.12}
							quality="low"
							clickSplash={false}
							intro={false}
							theme="dark"
							zIndex={5}
						/>
						<CustomCursor />
						<HeaderBlocker />
						<PageTransition>{children}</PageTransition>
						<FooterPeek />
					</SoundProvider>
				</ThemeProvider>
			</body>
		</html>
	);
}
