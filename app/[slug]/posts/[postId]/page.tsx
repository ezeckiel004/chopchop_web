import PostDetailClient from "@/components/restaurant/PostDetailClient";

export default async function PostPage({ params }: { params: Promise<{ slug: string, postId: string }> }) {
  const resolvedParams = await params;
  return <PostDetailClient slug={resolvedParams.slug} postId={resolvedParams.postId} />;
}
