import LegalDetailClient from "@/components/restaurant/LegalDetailClient";

export default async function LegalPage({ params }: { params: Promise<{ slug: string, type: 'mentions' | 'privacy' }> }) {
  const resolvedParams = await params;
  return <LegalDetailClient slug={resolvedParams.slug} type={resolvedParams.type} />;
}
