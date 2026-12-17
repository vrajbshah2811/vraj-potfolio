import type { MetadataRoute } from "next";
import { site } from "@/lib/content";

const baseUrl = "https://vraj-potfolio.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const pages: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/curiosity`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/projects`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/blog`, lastModified, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/games`, lastModified, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/contact`, lastModified, changeFrequency: "yearly", priority: 0.6 },
  ];
  const projectPages = site.projects.map(
    ({ slug }): MetadataRoute.Sitemap[number] => ({
      url: `${baseUrl}/projects/${slug}`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    }),
  );

  return [...pages, ...projectPages];
}
