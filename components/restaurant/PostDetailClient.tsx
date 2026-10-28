"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { api } from "@/lib/api";
import SafeHtml from "@/components/ui/SafeHtml";
import { getFontById } from "@/lib/fontRegistry";

export default function PostDetailClient({ slug, postId }: { slug: string, postId: string }) {
  const [restaurant, setRestaurant] = useState<any>(null);
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<any>(`/restaurants/${slug}`)
      .then(data => {
        setRestaurant(data);
        if (data && data.posts) {
          const found = data.posts.find((p: any) => p.id === postId || p.slug === postId);
          setPost(found);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [slug, postId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#111111] flex justify-center items-center">
        <div className="w-16 h-16 border-4 border-gray-200 rounded-full animate-spin border-t-theme" style={{ borderTopColor: 'var(--theme-primary, #E8181B)' }}></div>
      </div>
    );
  }

  const isEn = restaurant?.settings?.language === "en";

  if (!restaurant || !post) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#111111] flex flex-col justify-center items-center p-5 text-center">
        <div className="text-8xl mb-6">🤷‍♂️</div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
          {isEn ? "Article Not Found" : "Article Introuvable"}
        </h1>
        <Link href={`/${slug}#actualites`} className="px-6 py-3 bg-gray-900 dark:bg-gray-800 text-white rounded-xl inline-flex items-center">
          <ArrowLeft className="mr-2 w-5 h-5 inline" /> {isEn ? "Back to news" : "Retour aux actualités"}
        </Link>
      </div>
    );
  }

  const themeColor = restaurant.settings?.themeColor || "#E8181B";
  const postImage = post.imageUrl || post.coverUrl;
  const font = getFontById(restaurant.settings?.font);

  return (
    <main
      className="min-h-screen bg-gray-50 dark:bg-[#111111]"
      style={{
        '--theme-primary': themeColor,
        fontFamily: font?.family || undefined,
      } as any}
    >
      <nav className="bg-white dark:bg-[#1A1A1A] p-4 flex items-center shadow-sm sticky top-0 z-50 gap-4">
        <Link
          href={`/${slug}#actualites`}
          className="w-10 h-10 bg-gray-100 dark:bg-[#2D2D2D] hover:bg-gray-200 dark:hover:bg-[#3D3D3D] transition-colors text-gray-900 dark:text-white rounded-full flex items-center justify-center shrink-0"
          title={isEn ? "Back to news" : "Retour aux actualités"}
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="font-bold text-gray-900 dark:text-white truncate">
          {restaurant.name} - {isEn ? "News" : "Actualités"}
        </div>
      </nav>

      <div className="w-full max-w-4xl mx-auto bg-white dark:bg-[#1A1A1A] min-h-[calc(100vh-72px)] shadow-2xl flex flex-col relative md:mt-8 md:rounded-t-3xl overflow-hidden md:min-h-fit md:pb-16">
        {postImage && (
          <div className="relative h-64 md:h-[450px] w-full overflow-hidden bg-neutral-100 dark:bg-neutral-800 shrink-0">
            <img src={postImage} alt={post.title} className="w-full h-full object-cover" />
          </div>
        )}
        
        <div className="p-6 sm:p-8 md:p-12 w-full max-w-full overflow-hidden break-words">
          {post.createdAt && (
            <div className="text-sm font-black uppercase tracking-widest mb-6 inline-block px-3 py-1 rounded-full" style={{ backgroundColor: `${themeColor}20`, color: themeColor }}>
              {new Date(post.createdAt).toLocaleDateString(isEn ? "en-US" : "fr-FR", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </div>
          )}
          <h1 className="text-3xl md:text-5xl font-black text-gray-900 dark:text-white leading-tight mb-8 break-words">{post.title}</h1>
          <SafeHtml html={post.content} className="prose prose-lg dark:prose-invert max-w-none text-gray-600 dark:text-gray-300 w-full break-words [overflow-wrap:anywhere]" />
        </div>
      </div>
    </main>
  );
}
