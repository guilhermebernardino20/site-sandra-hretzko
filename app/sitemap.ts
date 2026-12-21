import type { MetadataRoute } from "next";
import { siteUrl as base } from "@/lib/site";
import { posts } from "@/lib/posts";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: base, changeFrequency: "monthly", priority: 1 },
    { url: `${base}/protocolos`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/blog`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/privacidade`, changeFrequency: "yearly", priority: 0.3 },
    ...posts.map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: p.date, changeFrequency: "yearly" as const, priority: 0.6 })),
  ];
}
