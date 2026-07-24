"use client";

import { useState, useEffect } from "react";
import { Share2, Copy, Check, Users, Gift, TrendingUp, Award } from "lucide-react";
import { api } from "@/lib/api";

export default function ParrainageContent() {
  const [code, setCode] = useState("");
  const [stats, setStats] = useState({ totalReferrals: 0, completedReferrals: 0, pendingRewards: 0, totalRewarded: 0 });
  const [referrals, setReferrals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [rewardId, setRewardId] = useState<string | null>(null);
  const [rewardAmount, setRewardAmount] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = () => {
    Promise.all([
      api.get<any>("/manager/referrals/code"),
      api.get<any>("/manager/referrals/stats"),
      api.get<any[]>("/manager/referrals/all"),
    ]).then(([codeData, statsData, referralsData]) => {
      setCode(codeData.code);
      setStats(statsData);
      setReferrals(referralsData);
      setLoading(false);
    });
  };

  const copyCode = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReward = (id: string) => {
    if (!rewardAmount) return;
    api.patch(`/manager/referrals/${id}/reward`, { rewardAmount: Number(rewardAmount) }).then(() => {
      setRewardId(null);
      setRewardAmount("");
      fetchData();
    });
  };

  if (loading) return <div className="p-8 text-center text-gray-400">Chargement...</div>;

  return (
    <div className="p-4 sm:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <Share2 className="text-[#E8181B]" /> Programme de Parrainage
        </h1>
        <p className="text-gray-500">Partagez votre code et récompensez vos clients fidèles.</p>
      </div>

      <div className="bg-white dark:bg-[#1A1A1A] p-6 rounded-3xl border border-gray-200 dark:border-[#2D2D2D] mb-6">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Votre code de parrainage</h2>
        <div className="flex items-center gap-3">
          <div className="flex-1 px-5 py-3 bg-gray-50 dark:bg-black rounded-xl border border-gray-200 dark:border-[#2D2D2D] font-mono text-2xl font-black text-[#E8181B] tracking-widest">
            {code}
          </div>
          <button
            onClick={copyCode}
            className="px-5 py-3 bg-[#E8181B] text-white rounded-xl font-semibold hover:bg-[#c91417] transition-colors flex items-center gap-2"
          >
            {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
            {copied ? "Copié !" : "Copier"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <div className="bg-white dark:bg-[#1A1A1A] p-5 rounded-2xl border border-gray-200 dark:border-[#2D2D2D] text-center">
          <Users className="w-8 h-8 mx-auto mb-2 text-[#E8181B]" />
          <p className="text-2xl font-black text-gray-900 dark:text-white">{stats.totalReferrals}</p>
          <p className="text-xs text-gray-500">Parrainages</p>
        </div>
        <div className="bg-white dark:bg-[#1A1A1A] p-5 rounded-2xl border border-gray-200 dark:border-[#2D2D2D] text-center">
          <TrendingUp className="w-8 h-8 mx-auto mb-2 text-green-500" />
          <p className="text-2xl font-black text-gray-900 dark:text-white">{stats.completedReferrals}</p>
          <p className="text-xs text-gray-500">Complétés</p>
        </div>
        <div className="bg-white dark:bg-[#1A1A1A] p-5 rounded-2xl border border-gray-200 dark:border-[#2D2D2D] text-center">
          <Gift className="w-8 h-8 mx-auto mb-2 text-yellow-500" />
          <p className="text-2xl font-black text-gray-900 dark:text-white">{stats.pendingRewards}</p>
          <p className="text-xs text-gray-500">À récompenser</p>
        </div>
        <div className="bg-white dark:bg-[#1A1A1A] p-5 rounded-2xl border border-gray-200 dark:border-[#2D2D2D] text-center">
          <Award className="w-8 h-8 mx-auto mb-2 text-purple-500" />
          <p className="text-2xl font-black text-gray-900 dark:text-white">{stats.totalRewarded.toLocaleString()}</p>
          <p className="text-xs text-gray-500">DA récompensés</p>
        </div>
      </div>

      <div className="bg-white dark:bg-[#1A1A1A] p-6 rounded-3xl border border-gray-200 dark:border-[#2D2D2D]">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Historique des parrainages</h2>
        {referrals.length === 0 ? (
          <p className="text-gray-400 text-center py-8">Aucun parrainage enregistré</p>
        ) : (
          <div className="grid gap-3">
            {referrals.map((r) => (
              <div key={r.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 bg-gray-50 dark:bg-black/30 rounded-xl">
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {r.referredPhone || "Client parrainé"}
                  </p>
                  <p className="text-xs text-gray-400">
                    {new Date(r.createdAt).toLocaleDateString("fr-FR")} — Code: {r.referrerCode}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    r.status === "REWARDED" ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" :
                    r.status === "COMPLETED" ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" :
                    "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                  }`}>
                    {r.status === "REWARDED" ? "Récompensé" : r.status === "COMPLETED" ? "Complété" : "En attente"}
                  </span>
                  {r.status === "COMPLETED" && (
                    rewardId === r.id ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          value={rewardAmount}
                          onChange={(e) => setRewardAmount(e.target.value)}
                          placeholder="Montant"
                          className="w-24 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-black text-sm"
                        />
                        <button onClick={() => handleReward(r.id)} className="px-3 py-1.5 bg-green-500 text-white rounded-lg text-xs font-semibold">OK</button>
                        <button onClick={() => setRewardId(null)} className="text-gray-400 text-xs">Annuler</button>
                      </div>
                    ) : (
                      <button onClick={() => setRewardId(r.id)} className="px-3 py-1.5 bg-[#E8181B] text-white rounded-lg text-xs font-semibold">
                        Récompenser
                      </button>
                    )
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
