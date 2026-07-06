import ItemDetailClient from "@/components/restaurant/ItemDetailClient";

export default async function ItemPage({ params }: { params: Promise<{ slug: string, itemId: string }> }) {
  const resolvedParams = await params;
  return <ItemDetailClient slug={resolvedParams.slug} itemId={resolvedParams.itemId} />;
}
