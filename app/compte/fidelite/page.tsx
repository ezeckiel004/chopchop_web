import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mes points — ChopChop",
  description: "Consultez vos points de fidélité ChopChop.",
};

export default function FidelitePage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 min-h-screen bg-gray-50 dark:bg-[#111111] flex flex-col items-center justify-center text-center">
      <div className="text-6xl mb-4">⭐</div>
      <h1 className="font-['Barlow_Condensed',sans-serif] font-black text-3xl uppercase text-gray-900 dark:text-white mb-2">
        Programme de fidélité
      </h1>
      <p className="text-gray-500 dark:text-gray-400 max-w-sm">
        Accumulez des points à chaque commande et échangez-les contre des réductions. Bientôt disponible !
      </p>
    </div>
  );
}
