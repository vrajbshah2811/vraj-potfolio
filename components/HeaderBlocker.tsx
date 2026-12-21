"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SoundToggle, ThemeToggle } from "./Controls";

const links = [
	["Home", "/"],
	["About", "/curiosity"],
	["Project", "/projects"],
	["Blog", "/blog"],
	["Games", "/games"],
	["Contact", "/contact"],
];

export function HeaderBlocker() {
	const pathname = usePathname();
	const [menuOpen, setMenuOpen] = useState(false);

	useEffect(() => setMenuOpen(false), [pathname]);

	return (
		<>
			<header className="site-header">
				<Link href="/" className="brand" aria-label="Vraj Shah, home">
					<Image
						className="brand-avatar"
						src="/vraj%20img.jpeg"
						alt="Vraj Shah as a child"
						width={32}
						height={32}
						sizes="32px"
						priority
					/>
				</Link>
				<button
					className="mobile-menu-toggle"
					type="button"
					aria-label={menuOpen ? "Close navigation" : "Open navigation"}
					aria-expanded={menuOpen}
					aria-controls="site-navigation"
					onClick={() => setMenuOpen((open) => !open)}
				>
					<span />
					<span />
				</button>
				<nav id="site-navigation" className={menuOpen ? "nav-open" : ""} aria-label="Main navigation">
					{links.map(([name, href]) => {
						const isActive = pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
						return (
						<Link
							key={name}
							href={href}
							aria-current={isActive ? "page" : undefined}
							onClick={() => setMenuOpen(false)}
						>
							{name}
						</Link>
						);
					})}
				</nav>
				<div className="header-controls">
					<SoundToggle />
					<ThemeToggle />
				</div>
			</header>
		</>
	);
}
