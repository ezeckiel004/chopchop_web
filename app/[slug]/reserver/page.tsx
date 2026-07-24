import ReservationPageContent from "@/components/public/ReservationPageContent";

export default async function ReservationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ReservationPageContent slug={slug} />;
}
