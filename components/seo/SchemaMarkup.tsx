import React from "react";

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://chopchopweb.vercel.app";

/**
 * Organization & WebSite JSON-LD for site-wide branding
 */
export function OrganizationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${BASE_URL}/#organization`,
        "name": "ChopChop Africa",
        "url": BASE_URL,
        "logo": {
          "@type": "ImageObject",
          "url": `${BASE_URL}/icon.jpg`,
          "caption": "ChopChop Africa"
        },
        "description": "Plateforme SaaS multi-restaurants et commande en ligne en Afrique.",
        "sameAs": [
          "https://facebook.com/chopchopafrica",
          "https://instagram.com/chopchopafrica"
        ]
      },
      {
        "@type": "WebSite",
        "@id": `${BASE_URL}/#website`,
        "url": BASE_URL,
        "name": "ChopChop",
        "description": "Commandez en ligne vos plats préférés auprès des meilleurs restaurants.",
        "publisher": {
          "@id": `${BASE_URL}/#organization`
        },
        "potentialAction": {
          "@type": "SearchAction",
          "target": {
            "@type": "EntryPoint",
            "urlTemplate": `${BASE_URL}/restaurants?search={search_term_string}`
          },
          "query-input": "required name=search_term_string"
        }
      }
    ]
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

/**
 * Restaurant / FoodEstablishment JSON-LD Schema for dynamic restaurant page
 */
export function RestaurantSchema({ restaurant }: { restaurant: any }) {
  if (!restaurant) return null;

  const url = `${BASE_URL}/${restaurant.slug}`;
  const phone = restaurant.settings?.socialLinks?.whatsapp || restaurant.phone || restaurant.owner?.phone || "";

  const schema: any = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "@id": `${url}/#restaurant`,
    "name": restaurant.name,
    "url": url,
    "description": restaurant.description || `Commandez vos plats chez ${restaurant.name} sur ChopChop.`,
    "image": [
      restaurant.coverUrl || restaurant.logoUrl || `${BASE_URL}/icon.jpg`
    ].filter(Boolean),
    "logo": restaurant.logoUrl || undefined,
    "telephone": phone || undefined,
    "priceRange": "$$",
    "servesCuisine": restaurant.speciality || "Cuisine Africaine & Internationale",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": restaurant.address || "Centre-ville",
      "addressLocality": restaurant.city || "Abidjan",
      "addressCountry": restaurant.country || "CI"
    },
    "hasMenu": `${url}#menu`
  };

  if (restaurant.latitude && restaurant.longitude) {
    schema.geo = {
      "@type": "GeoCoordinates",
      "latitude": restaurant.latitude,
      "longitude": restaurant.longitude
    };
  }

  if (restaurant.averageRating && restaurant.averageRating > 0) {
    schema.aggregateRating = {
      "@type": "AggregateRating",
      "ratingValue": restaurant.averageRating,
      "bestRating": "5",
      "worstRating": "1",
      "ratingCount": 12
    };
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

/**
 * BreadcrumbList Schema
 */
export function BreadcrumbSchema({ items }: { items: { name: string; url: string }[] }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": items.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.name,
      "item": item.url.startsWith("http") ? item.url : `${BASE_URL}${item.url}`
    }))
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
