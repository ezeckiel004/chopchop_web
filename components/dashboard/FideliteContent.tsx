"use client";

import { useState, useEffect } from 'react';
import { Gift, Star, Award, TrendingUp, Save, CheckCircle } from 'lucide-react';
import { useAuthStore, API_URL } from "@/store/auth";

export default function FideliteContent() {
  const { accessToken } = useAuthStore();
  const [settings, setSettings] = useState({
    isActive: true,
    pointsPerCurrency: 10,
    pointsToDiscount: 500,
    discountValue: 5,
    minOrderAmount: 15
  });

  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (accessToken) {
      fetch(`${API_URL}/manager/loyalty`, {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      })
      .then(res => res.json())
      .then(data => {
        if (data && data.id) {
          setSettings({
            isActive: data.isActive,
            pointsPerCurrency: data.pointsPerCurrency,
            pointsToDiscount: data.pointsToDiscount,
            discountValue: Number(data.discountValue),
            minOrderAmount: Number(data.minOrderAmount)
          });
        }
      })
      .catch(console.error);
    }
  }, [accessToken]);

  const handleSave = async () => {
    if (!accessToken) return;
    try {
      const res = await fetch(`${API_URL}/manager/loyalty`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify(settings)
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Fidélité</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Paramétrez votre programme de fidélité client</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Programme activé</span>
          <button
            onClick={() => setSettings({ ...settings, isActive: !settings.isActive })}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.isActive ? 'bg-[#E8181B]' : 'bg-gray-200 dark:bg-[#2D2D2D]'}`}
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.isActive ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-[#1A1A1A] p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D]">
          <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-full flex items-center justify-center mb-4">
            <Star size={24} />
          </div>
          <h3 className="font-bold text-xl dark:text-white mb-1">1,245</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">Clients fidélisés</p>
        </div>
        <div className="bg-white dark:bg-[#1A1A1A] p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D]">
          <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mb-4">
            <Gift size={24} />
          </div>
          <h3 className="font-bold text-xl dark:text-white mb-1">320</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">Récompenses réclamées</p>
        </div>
        <div className="bg-white dark:bg-[#1A1A1A] p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D]">
          <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-full flex items-center justify-center mb-4">
            <TrendingUp size={24} />
          </div>
          <h3 className="font-bold text-xl dark:text-white mb-1">+15%</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">Augmentation rétention</p>
        </div>
      </div>

      <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-[#2D2D2D]">
          <h3 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
            <Award size={20} className="text-[#E8181B]" />
            Règles d'attribution
          </h3>
        </div>
        
        <div className="p-6 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <label className="block">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Points gagnés par Euro/FCFA dépensé</span>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Combien de points un client gagne par unité monétaire.</p>
                <div className="relative">
                  <input
                    type="number"
                    value={settings.pointsPerCurrency}
                    onChange={(e) => setSettings({ ...settings, pointsPerCurrency: Number(e.target.value) })}
                    disabled={!settings.isActive}
                    className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#2D2D2D] rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E8181B] focus:border-transparent outline-none transition-all disabled:opacity-50"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium">pts</div>
                </div>
              </label>

              <label className="block">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Montant minimum de commande</span>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Montant minimum pour gagner des points.</p>
                <div className="relative">
                  <input
                    type="number"
                    value={settings.minOrderAmount}
                    onChange={(e) => setSettings({ ...settings, minOrderAmount: Number(e.target.value) })}
                    disabled={!settings.isActive}
                    className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#2D2D2D] rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E8181B] focus:border-transparent outline-none transition-all disabled:opacity-50"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium">FCFA</div>
                </div>
              </label>
            </div>

            <div className="space-y-4">
              <label className="block">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Seuil de points pour récompense</span>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Nombre de points requis pour débloquer une réduction.</p>
                <div className="relative">
                  <input
                    type="number"
                    value={settings.pointsToDiscount}
                    onChange={(e) => setSettings({ ...settings, pointsToDiscount: Number(e.target.value) })}
                    disabled={!settings.isActive}
                    className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#2D2D2D] rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E8181B] focus:border-transparent outline-none transition-all disabled:opacity-50"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium">pts</div>
                </div>
              </label>

              <label className="block">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Valeur de la récompense</span>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Montant de la réduction accordée.</p>
                <div className="relative">
                  <input
                    type="number"
                    value={settings.discountValue}
                    onChange={(e) => setSettings({ ...settings, discountValue: Number(e.target.value) })}
                    disabled={!settings.isActive}
                    className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#2D2D2D] rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E8181B] focus:border-transparent outline-none transition-all disabled:opacity-50"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium">FCFA</div>
                </div>
              </label>
            </div>
          </div>
          
          <div className="bg-blue-50 dark:bg-blue-950/20 rounded-xl p-4 border border-blue-100 dark:border-blue-900/50 flex items-start gap-3">
            <div className="text-blue-500 mt-0.5">
              <Star size={18} />
            </div>
            <div>
              <p className="text-sm font-medium text-blue-900 dark:text-blue-300">Simulation pour le client :</p>
              <p className="text-sm text-blue-700 dark:text-blue-400 mt-1">
                Un client devra dépenser <span className="font-bold">{Math.ceil(settings.pointsToDiscount / settings.pointsPerCurrency)} FCFA</span> 
                {' '}pour obtenir <span className="font-bold">{settings.discountValue} FCFA</span> de réduction 
                (soit un retour d'environ {((settings.discountValue / Math.ceil(settings.pointsToDiscount / settings.pointsPerCurrency)) * 100).toFixed(1)}%).
              </p>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button
              onClick={handleSave}
              disabled={!settings.isActive}
              className={`flex items-center gap-2 px-6 py-2 rounded-xl text-white transition-all ${
                saved ? 'bg-green-500' : 'bg-[#E8181B] hover:bg-red-700'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {saved ? (
                <>
                  <CheckCircle size={18} />
                  <span>Enregistré !</span>
                </>
              ) : (
                <>
                  <Save size={18} />
                  <span>Sauvegarder les règles</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
