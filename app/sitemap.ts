import type { MetadataRoute } from "next";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://chopchop-api-t158.onrender.com";
const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://chopchopweb.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/restaurants`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/a-propos`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/avis`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.6,
    },
  ];

  try {
    const res = await fetch(`${API_URL}/restaurants`, { next: { revalidate: 3600 } });
    if (res.ok) {
      const restaurants = await res.json();
      if (Array.isArray(restaurants)) {
        const dynamicRoutes: MetadataRoute.Sitemap = restaurants.map((r: any) => ({
          url: `${BASE_URL}/${r.slug}`,
          lastModified: r.updatedAt ? new Date(r.updatedAt) : new Date(),
          changeFrequency: "daily",
          priority: 0.8,
        }));
        return [...staticRoutes, ...dynamicRoutes];
      }
    }
  } catch (e) {
    console.error("Sitemap fetch error:", e);
  }

  return staticRoutes;
}
