import RestaurantChatWrapper from "@/components/public/RestaurantChatWrapper";

export default async function RestaurantSlugLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <>
      {children}
      <RestaurantChatWrapper slug={slug} />
    </>
  );
}
