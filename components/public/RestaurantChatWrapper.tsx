"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import ChatWidget from "@/components/public/ChatWidget";
import { api } from "@/lib/api";

export default function RestaurantChatWrapper({ slug }: { slug: string }) {
  const pathname = usePathname();
  const [restaurantName, setRestaurantName] = useState<string | null>(null);

  const isTablePage = pathname?.includes("/table/");

  useEffect(() => {
    api.get<any>(`/restaurants/${slug}`)
      .then((data) => setRestaurantName(data.name))
      .catch(() => {});
  }, [slug]);

  if (isTablePage || !restaurantName) return null;

  return <ChatWidget restaurantSlug={slug} restaurantName={restaurantName} />;
}
