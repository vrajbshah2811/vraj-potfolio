import type { Metadata } from "next";

export const siteUrl = "https://vraj-potfolio.vercel.app";

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
};

export function createPageMetadata({ title, description, path }: PageMetadataInput): Metadata {
  const pageTitle = `${title} | Vraj Shah`;
  const pageUrl = new URL(path, siteUrl).toString();

  return {
    title,
    description,
    alternates: { canonical: pageUrl },
    openGraph: {
      type: "website",
      siteName: "Vraj Shah",
      url: pageUrl,
      title: pageTitle,
      description,
      images: [{ url: "/og-image.svg" }],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description,
      images: ["/og-image.svg"],
    },
  };
}
