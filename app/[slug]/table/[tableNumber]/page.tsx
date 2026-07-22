import TableMenuContent from "@/components/public/TableMenuContent";

export default async function TableMenuPage({
  params,
}: {
  params: Promise<{ slug: string; tableNumber: string }>;
}) {
  const { slug, tableNumber } = await params;
  return <TableMenuContent slug={slug} tableNumber={parseInt(tableNumber, 10)} />;
}
