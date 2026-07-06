import RestaurantCartClient from "@/components/restaurant/RestaurantCartClient";

export default async function RestaurantCartPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  return <RestaurantCartClient slug={resolvedParams.slug} />;
}
