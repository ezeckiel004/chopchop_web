"use client";

import { useState, useEffect } from "react";
import { Check, CreditCard, Download, Zap, AlertCircle } from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { api } from "@/lib/api";

type Plan = "STARTER" | "CROISSANCE" | "BUSINESS";

type Invoice = {
  id: string;
  invoiceDate: string;
  amount: string;
  status: "PAID" | "PENDING";
};

export default function AbonnementContent() {
  const { accessToken } = useAuthStore();
  const [currentPlan, setCurrentPlan] = useState<Plan>("STARTER");
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isChangingPlan, setIsChangingPlan] = useState(false);

  useEffect(() => {
    if (accessToken) {
      api.get<any>('/manager/subscription')
      .then(data => {
        if (data) {
          setCurrentPlan(data.currentPlan as Plan);
          setInvoices(data.invoices || []);
        }
      })
      .catch(console.error);
    }
  }, [accessToken]);

  const [billingCycle, setBillingCycle] = useState<"MONTHLY" | "ANNUAL">("MONTHLY");

  const plans = [
    {
      id: "STARTER",
      name: "Starter",
      monthlyPrice: 15000,
      annualPrice: 150000,
      commission: "5%",
      description: "Pour les petits restaurants et snacks qui se lancent en ligne.",
      features: [
        "Jusqu'à 100 commandes / mois",
        "Commission ChopChop : 5%",
        "Menu digital & QR Code de table",
        "Gestion des commandes en direct",
        "Support par email & WhatsApp standard"
      ],
      recommended: false,
    },
    {
      id: "CROISSANCE",
      name: "Croissance",
      monthlyPrice: 40000,
      annualPrice: 400000,
      commission: "2.5%",
      description: "L'idéal pour développer vos ventes et fidéliser votre clientèle.",
      features: [
        "Commandes illimitées",
        "Commission réduite : 2.5%",
        "Programme de fidélité & codes promos",
        "Module de réservations de tables",
        "Statistiques avancées des ventes",
        "Support prioritaire 7j/7"
      ],
      recommended: true,
    },
    {
      id: "BUSINESS",
      name: "Business",
      monthlyPrice: 75000,
      annualPrice: 750000,
      commission: "0%",
      description: "Pour les grandes enseignes et franchises exigeantes.",
      features: [
        "Commandes illimitées",
        "0% de commission (100% de vos ventes pour vous)",
        "Gestion multi-établissements",
        "Personnalisation graphique avancée",
        "Gestionnaire de compte dédié",
        "Support VIP téléphonique 24/7"
      ],
      recommended: false,
    }
  ];

  const handleChangePlan = async (planId: Plan) => {
    if (!accessToken) return;
    try {
      await api.put('/manager/subscription/plan', { planName: planId });
      setCurrentPlan(planId);
      setIsChangingPlan(false);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Abonnement & Facturation</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Gérez votre plan actuel et consultez vos factures</p>
      </div>

      {!isChangingPlan ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Current Plan Summary */}
          <div className="lg:col-span-2 bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] p-6 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Plan {plans.find(p => p.id === currentPlan)?.name}</h2>
                    <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs px-2.5 py-0.5 rounded-full font-medium">
                      Actif
                    </span>
                  </div>
                  <p className="text-gray-500 dark:text-gray-400">Prochain prélèvement le 01 Août 2026</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-black text-gray-900 dark:text-white">
                    {plans.find(p => p.id === currentPlan)?.monthlyPrice.toLocaleString("fr-FR")} FCFA
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">par mois</div>
                  <div className="mt-1.5 inline-block text-xs font-bold px-2 py-0.5 rounded-md bg-red-50 dark:bg-red-950/30 text-[#E8181B]">
                    Commission : {plans.find(p => p.id === currentPlan)?.commission}
                  </div>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Commandes incluses</span>
                  <span className="font-medium text-gray-900 dark:text-white">Illimité</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-[#2D2D2D] rounded-full h-2">
                  <div className="bg-[#E8181B] h-2 rounded-full" style={{ width: '45%' }}></div>
                </div>
                <div className="flex justify-between items-center text-sm text-gray-500">
                  <span>450 réalisées</span>
                  <span>(Volume actuel)</span>
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <button 
                onClick={() => setIsChangingPlan(true)}
                className="flex-1 bg-[#E8181B] hover:bg-red-700 text-white px-4 py-2.5 rounded-xl font-medium transition-colors"
              >
                Changer de plan
              </button>
              <button className="px-4 py-2.5 rounded-xl font-medium text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-[#2D2D2D] hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                Annuler l'abonnement
              </button>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] p-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Moyen de paiement</h2>
            
            <div className="flex items-center gap-4 p-4 border border-gray-200 dark:border-[#2D2D2D] rounded-xl mb-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                <CreditCard className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <div className="font-semibold text-gray-900 dark:text-white">Visa terminant par 4242</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Expire le 12/28</div>
              </div>
            </div>
            
            <button className="w-full py-2.5 text-sm font-medium text-[#E8181B] hover:bg-red-50 dark:hover:bg-red-900/10 rounded-xl transition-colors">
              Mettre à jour le moyen de paiement
            </button>
          </div>

          {/* Billing History */}
          <div className="lg:col-span-3 bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] p-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Historique de facturation</h2>
            
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-500 dark:text-gray-400 uppercase bg-gray-50 dark:bg-[#1A1A1A]/50 rounded-lg">
                  <tr>
                    <th className="px-4 py-3 font-semibold rounded-l-lg">Facture</th>
                    <th className="px-4 py-3 font-semibold">Date</th>
                    <th className="px-4 py-3 font-semibold">Montant</th>
                    <th className="px-4 py-3 font-semibold">Statut</th>
                    <th className="px-4 py-3 font-semibold text-right rounded-r-lg">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((invoice) => (
                    <tr key={invoice.id} className="border-b border-gray-100 dark:border-[#2D2D2D] last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                      <td className="px-4 py-4 font-medium text-gray-900 dark:text-white">{invoice.id}</td>
                      <td className="px-4 py-4 text-gray-500 dark:text-gray-400">{new Date(invoice.invoiceDate).toLocaleDateString()}</td>
                      <td className="px-4 py-4 font-medium text-gray-900 dark:text-white">{invoice.amount} FCFA</td>
                      <td className="px-4 py-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${invoice.status === 'PAID' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'}`}>
                          {invoice.status === 'PAID' ? 'Payée' : 'En attente'}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <button className="text-gray-500 hover:text-[#E8181B] transition-colors p-2 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 inline-flex">
                          <Download className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {invoices.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-gray-500">Aucune facture disponible</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <button 
              onClick={() => setIsChangingPlan(false)}
              className="text-gray-500 hover:text-gray-900 dark:hover:text-white font-medium text-sm flex items-center gap-1 cursor-pointer"
            >
              &larr; Retour à mon abonnement
            </button>

            {/* Cycle Toggle */}
            <div className="inline-flex items-center p-1 rounded-xl bg-gray-100 dark:bg-[#2D2D2D] self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setBillingCycle("MONTHLY")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  billingCycle === "MONTHLY"
                    ? "bg-white dark:bg-[#1A1A1A] text-gray-900 dark:text-white shadow-sm"
                    : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                Facturation mensuelle
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle("ANNUAL")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  billingCycle === "ANNUAL"
                    ? "bg-white dark:bg-[#1A1A1A] text-gray-900 dark:text-white shadow-sm"
                    : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                <span>Facturation annuelle</span>
                <span className="bg-[#E8181B] text-white text-[10px] px-1.5 py-0.5 rounded-full font-extrabold animate-pulse">
                  -2 mois
                </span>
              </button>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan) => {
              const displayPrice = billingCycle === "ANNUAL" ? plan.annualPrice : plan.monthlyPrice;
              const periodText = billingCycle === "ANNUAL" ? "/ an (soit 2 mois offerts)" : "/ mois";
              return (
                <div 
                  key={plan.id}
                  className={`relative bg-white dark:bg-[#1A1A1A] rounded-2xl p-6 border-2 transition-all flex flex-col h-full ${
                    currentPlan === plan.id 
                      ? "border-[#E8181B] shadow-md ring-4 ring-red-50 dark:ring-red-900/20" 
                      : plan.recommended 
                        ? "border-blue-500 shadow-md"
                        : "border-gray-100 dark:border-[#2D2D2D] hover:border-gray-300 dark:hover:border-gray-600"
                  }`}
                >
                  {plan.recommended && currentPlan !== plan.id && (
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-blue-500 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1 shadow-sm">
                      <Zap className="w-3 h-3 fill-current" />
                      Recommandé
                    </div>
                  )}
                  
                  {currentPlan === plan.id && (
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#E8181B] text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                      Plan actuel
                    </div>
                  )}
                  
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">{plan.name}</h3>
                    <span className="text-xs font-extrabold px-2.5 py-1 rounded-md bg-red-50 dark:bg-red-950/30 text-[#E8181B]">
                      {plan.commission === "0%" ? "0% commission" : `${plan.commission} comm.`}
                    </span>
                  </div>

                  <div className="mb-4">
                    <span className="text-3xl font-black text-gray-900 dark:text-white">
                      {displayPrice.toLocaleString("fr-FR")} FCFA
                    </span>
                    <span className="text-gray-500 dark:text-gray-400 text-xs font-medium block mt-0.5">
                      {periodText}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">{plan.description}</p>
                  
                  <ul className="space-y-3 mb-8 flex-1">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                        <Check className="w-4 h-4 text-[#E8181B] shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  
                  <button 
                    onClick={() => handleChangePlan(plan.id as Plan)}
                    disabled={currentPlan === plan.id}
                    className={`w-full py-3 rounded-xl font-bold transition-all cursor-pointer ${
                      currentPlan === plan.id
                        ? "bg-gray-100 dark:bg-[#2D2D2D] text-gray-400 cursor-not-allowed"
                        : "bg-[#E8181B] hover:bg-red-700 text-white shadow-md shadow-red-500/20"
                    }`}
                  >
                    {currentPlan === plan.id ? "Plan actuel" : "Choisir ce plan"}
                  </button>
                </div>
              );
            })}
          </div>
          
          <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-xl p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-orange-800 dark:text-orange-400">Le changement de plan est immédiat</h4>
              <p className="text-sm text-orange-700 dark:text-orange-300 mt-1">
                Le montant au prorata du mois en cours sera automatiquement calculé et facturé (ou déduit) lors du prochain cycle de facturation.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
