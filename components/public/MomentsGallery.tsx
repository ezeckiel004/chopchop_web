"use client";


import Image from "next/image";
import { useTranslations } from "@/lib/i18n";

const moments = [
  { src: "/food_plate1_1783116969107.jpg", alt: "Jollof Rice royal", span: "col-span-1 row-span-2" },
  { src: "/food_plate3_1783117052655.jpg", alt: "Suya brochettes", span: "col-span-1 row-span-1" },
  { src: "/food_plate2_1783117008418.jpg", alt: "Alloco croustillant", span: "col-span-1 row-span-1" },
  { src: "/restaurant_moments_1783117423032.jpg", alt: "Moments restaurant", span: "col-span-2 row-span-2" },
  { src: "/food_plate5_1783117621160.jpg", alt: "Bowl tropical", span: "col-span-1 row-span-1" },
  { src: "/food_plate4_1783117192682.jpg", alt: "Puff puff maison", span: "col-span-1 row-span-1" },
];

export default function MomentsGallery() {
  const t = useTranslations("home");
  // Section is always visible — no need for IntersectionObserver

  return (
    <section className="py-20 px-6 bg-[#FAFAF8] dark:bg-[#111111]">
      <div className="max-w-[1280px] mx-auto">
        {/* Header */}
        <div className="flex flex-wrap justify-between items-center mb-10 gap-4">
          <div>
            <div className="inline-block bg-[rgba(232,24,27,0.08)] text-[#E8181B] text-[12px] font-bold tracking-[2px] uppercase px-3.5 py-1.5 rounded-full mb-3 [font-family:'Inter',sans-serif]">
              {t("gallery.badge")}
            </div>
            <h2 className="[font-family:'Barlow_Condensed',sans-serif] font-black text-[clamp(36px,5vw,52px)] uppercase text-[#1A1A1A] dark:text-white leading-[1.05] m-0 tracking-[-0.5px]">
              {t("gallery.headline")}
            </h2>
          </div>
          <button
            id="gallery-view-all-btn"
            className="inline-flex items-center gap-2 bg-[#1A1A1A] dark:bg-white text-white dark:text-[#1A1A1A] px-5 py-2.5 rounded-full border-none cursor-pointer [font-family:'Inter',sans-serif] font-semibold text-[13px] transition-colors duration-200 hover:bg-[#E8181B] dark:hover:bg-[#E8181B] dark:hover:text-white"
          >
            {t("gallery.viewOnInstagram")}
          </button>
        </div>

        {/* Mosaic grid */}
        <div className="reveal moments-grid grid grid-cols-2 md:grid-cols-4 auto-rows-auto md:grid-rows-[repeat(2,minmax(140px,220px))] gap-1.5 min-[480px]:gap-2 md:gap-3">
          {moments.map((item, idx) => {
            const isColSpan2 = item.span.includes("col-span-2");
            const isRowSpan2 = item.span.includes("row-span-2");

            return (
              <div
                key={idx}
                className={`group relative rounded-2xl overflow-hidden cursor-pointer min-h-[90px] min-[480px]:min-h-[120px] md:min-h-[140px] ${isColSpan2 ? "col-span-2 aspect-[2/1] md:aspect-auto" : "col-span-1 aspect-square md:aspect-auto"} ${isRowSpan2 ? "row-span-1 md:row-span-2" : "row-span-1"}`}
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover transition-transform duration-[400ms] ease-out group-hover:scale-[1.06]"
                />
                <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.5)_0%,transparent_60%)] opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100" />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
