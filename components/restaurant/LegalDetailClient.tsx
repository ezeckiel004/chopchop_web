"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { API_URL } from "@/store/auth";
import SafeHtml from "@/components/ui/SafeHtml";

export default function LegalDetailClient({ slug, type }: { slug: string, type: 'mentions' | 'privacy' }) {
  const [restaurant, setRestaurant] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/restaurants/${slug}`)
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        setRestaurant(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#111111] flex justify-center items-center">
        <div className="w-16 h-16 border-4 border-gray-200 rounded-full animate-spin border-t-theme" style={{ borderTopColor: 'var(--theme-primary, #E8181B)' }}></div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#111111] flex flex-col justify-center items-center p-5 text-center">
        <div className="text-8xl mb-6">🤷‍♂️</div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Restaurant Introuvable</h1>
        <Link href={`/`} className="px-6 py-3 bg-gray-900 dark:bg-gray-800 text-white rounded-xl">
          <ArrowLeft className="mr-2 w-5 h-5 inline" /> Retour
        </Link>
      </div>
    );
  }

  const themeColor = restaurant.settings?.themeColor || "#E8181B";
  const title = type === 'mentions' ? 'Mentions Légales' : 'Politique de Confidentialité';
  const content = type === 'mentions' ? restaurant.settings?.legalMentions : restaurant.settings?.privacyPolicy;

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-[#111111]" style={{ '--theme-primary': themeColor } as any}>
      <nav className="bg-white dark:bg-[#1A1A1A] p-4 flex items-center shadow-sm sticky top-0 z-50 gap-4">
        <Link href={`/${slug}`} className="w-10 h-10 bg-gray-100 dark:bg-[#2D2D2D] hover:bg-gray-200 dark:hover:bg-[#3D3D3D] transition-colors text-gray-900 dark:text-white rounded-full flex items-center justify-center shrink-0">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="font-bold text-gray-900 dark:text-white truncate">{restaurant.name}</div>
      </nav>

      <div className="w-full max-w-4xl mx-auto bg-white dark:bg-[#1A1A1A] min-h-[calc(100vh-72px)] shadow-2xl flex flex-col relative md:mt-8 md:rounded-t-3xl md:overflow-hidden md:min-h-fit md:pb-16 p-8 md:p-12">
        <h1 className="text-3xl md:text-5xl font-black text-gray-900 dark:text-white leading-tight mb-12 pb-6 border-b border-gray-100 dark:border-[#2D2D2D]">{title}</h1>
        
        {content ? (
          <SafeHtml html={content} className="prose prose-lg dark:prose-invert max-w-none text-gray-600 dark:text-gray-300" />
        ) : (
          <div className="text-gray-500 py-10 text-center text-lg italic">Aucun contenu défini pour cette section.</div>
        )}
      </div>
    </main>
  );
}
