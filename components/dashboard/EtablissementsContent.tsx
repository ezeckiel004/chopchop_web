"use client";

import { useState } from "react";
import { Building2, Search, ArrowRight, TrendingUp, TrendingDown, Star, MapPin, Store } from "lucide-react";

type Etablissement = {
  id: string;
  name: string;
  address: string;
  ca: string;
  caTrend: number;
  orders: number;
  ordersTrend: number;
  rating: number;
  status: "actif" | "inactif";
};

const mockEtablissements: Etablissement[] = [
  { id: "1", name: "ChopChop Cocody", address: "Cocody Centre, Abidjan", ca: "2 450 000 FCFA", caTrend: 12.5, orders: 450, ordersTrend: 8.2, rating: 4.8, status: "actif" },
  { id: "2", name: "ChopChop Plateau", address: "Le Plateau, Abidjan", ca: "3 800 000 FCFA", caTrend: 5.4, orders: 620, ordersTrend: 2.1, rating: 4.6, status: "actif" },
  { id: "3", name: "ChopChop Marcory", address: "Zone 4, Marcory", ca: "1 950 000 FCFA", caTrend: -3.2, orders: 380, ordersTrend: -1.5, rating: 4.2, status: "actif" },
  { id: "4", name: "ChopChop Yopougon", address: "Yopougon Niangon", ca: "850 000 FCFA", caTrend: 0, orders: 120, ordersTrend: 0, rating: 4.0, status: "inactif" },
];

export default function EtablissementsContent() {
  const [activeId, setActiveId] = useState<string>("1");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredEtablissements = mockEtablissements.filter(e => e.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Établissements</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Gérez vos différentes franchises et comparez leurs performances</p>
        </div>
        <button className="bg-[#E8181B] hover:bg-red-700 text-white px-5 py-2.5 rounded-full font-medium transition-transform hover:scale-105 shadow-md flex items-center gap-2">
          <Store className="w-4 h-4" />
          Ajouter un établissement
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Fast Switcher */}
        <div className="lg:col-span-1 bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] p-5 flex flex-col h-full">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Sélecteur rapide</h2>
          
          <div className="relative mb-4">
            <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Rechercher..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-gray-50 dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#2D2D2D] text-gray-900 dark:text-white rounded-full py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-[#E8181B]/50 focus:border-[#E8181B]"
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-2">
            {filteredEtablissements.map((etablissement) => (
              <button
                key={etablissement.id}
                onClick={() => setActiveId(etablissement.id)}
                className={`w-full text-left p-4 rounded-xl border transition-all ${
                  activeId === etablissement.id 
                    ? "border-[#E8181B] bg-red-50 dark:bg-red-900/10 shadow-sm" 
                    : "border-transparent hover:border-gray-200 dark:hover:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className={`font-semibold ${activeId === etablissement.id ? "text-[#E8181B]" : "text-gray-900 dark:text-white"}`}>
                    {etablissement.name}
                  </span>
                  <span className={`w-2 h-2 rounded-full ${etablissement.status === 'actif' ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'}`}></span>
                </div>
                <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                  <MapPin className="w-3 h-3 mr-1" />
                  {etablissement.address}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Performance Table */}
        <div className="lg:col-span-2 bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] p-5">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Comparateur de performances</h2>
            <select className="bg-gray-50 dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#2D2D2D] text-gray-700 dark:text-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8181B]/50 focus:border-[#E8181B]">
              <option>Ce mois-ci</option>
              <option>Mois précédent</option>
              <option>Cette année</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-gray-500 dark:text-gray-400 uppercase bg-gray-50 dark:bg-[#1A1A1A]/50 rounded-lg">
                <tr>
                  <th className="px-4 py-3 font-semibold rounded-l-lg">Établissement</th>
                  <th className="px-4 py-3 font-semibold">Chiffre d'affaires</th>
                  <th className="px-4 py-3 font-semibold">Commandes</th>
                  <th className="px-4 py-3 font-semibold">Note moyenne</th>
                  <th className="px-4 py-3 font-semibold rounded-r-lg">Action</th>
                </tr>
              </thead>
              <tbody>
                {mockEtablissements.map((etablissement) => (
                  <tr key={etablissement.id} className="border-b border-gray-100 dark:border-[#2D2D2D] last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                    <td className="px-4 py-4 font-medium text-gray-900 dark:text-white flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-gray-400" />
                      {etablissement.name}
                    </td>
                    <td className="px-4 py-4">
                      <div className="font-semibold text-gray-900 dark:text-white">{etablissement.ca}</div>
                      <div className={`text-xs flex items-center mt-1 ${etablissement.caTrend > 0 ? "text-green-500" : etablissement.caTrend < 0 ? "text-red-500" : "text-gray-500"}`}>
                        {etablissement.caTrend > 0 ? <TrendingUp className="w-3 h-3 mr-1" /> : etablissement.caTrend < 0 ? <TrendingDown className="w-3 h-3 mr-1" /> : null}
                        {Math.abs(etablissement.caTrend)}%
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="font-semibold text-gray-900 dark:text-white">{etablissement.orders}</div>
                      <div className={`text-xs flex items-center mt-1 ${etablissement.ordersTrend > 0 ? "text-green-500" : etablissement.ordersTrend < 0 ? "text-red-500" : "text-gray-500"}`}>
                        {etablissement.ordersTrend > 0 ? <TrendingUp className="w-3 h-3 mr-1" /> : etablissement.ordersTrend < 0 ? <TrendingDown className="w-3 h-3 mr-1" /> : null}
                        {Math.abs(etablissement.ordersTrend)}%
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1 font-semibold text-gray-900 dark:text-white">
                        <Star className="w-4 h-4 text-yellow-400 fill-current" />
                        {etablissement.rating.toFixed(1)}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <button className="text-[#E8181B] hover:text-red-700 p-2 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
