import RestaurantPublicContent from "@/components/restaurant/RestaurantPublicContent";

export default async function RestaurantSlugPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  return <RestaurantPublicContent slug={resolvedParams.slug} />;
}
