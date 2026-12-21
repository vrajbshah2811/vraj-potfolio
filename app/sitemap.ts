import type { MetadataRoute } from "next";
import { site } from "@/lib/content";
import { siteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const pages: MetadataRoute.Sitemap = [
    { url: siteUrl, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/curiosity`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/projects`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/blog`, lastModified, changeFrequency: "weekly", priority: 0.8 },
    {
      url: `${siteUrl}/blog/how-i-built-my-personal-portfolio`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    { url: `${siteUrl}/games`, lastModified, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/contact`, lastModified, changeFrequency: "yearly", priority: 0.6 },
  ];
  const projectPages = site.projects.map(
    ({ slug }): MetadataRoute.Sitemap[number] => ({
      url: `${siteUrl}/projects/${slug}`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    }),
  );

  return [...pages, ...projectPages];
}
