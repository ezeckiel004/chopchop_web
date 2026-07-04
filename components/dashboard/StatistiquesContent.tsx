"use client";

import { useState } from "react";
import { TrendingUp, ShoppingBag, Users, Star, ArrowUpRight, ArrowDownRight, Download } from "lucide-react";

const kpis = [
  { label: "Chiffre d'affaires", value: "2,847,500", suffix: " FCFA", trend: "+12.5%", up: true, icon: <TrendingUp size={22} />, color: "text-[#E8181B]", bg: "bg-red-50", trendColor: "text-emerald-500", trendBg: "bg-emerald-50" },
  { label: "Commandes du mois", value: "1,284", suffix: "", trend: "+8.3%", up: true, icon: <ShoppingBag size={22} />, color: "text-blue-500", bg: "bg-blue-50", trendColor: "text-emerald-500", trendBg: "bg-emerald-50" },
  { label: "Clients actifs", value: "463", suffix: "", trend: "+21%", up: true, icon: <Users size={22} />, color: "text-emerald-500", bg: "bg-emerald-50", trendColor: "text-emerald-500", trendBg: "bg-emerald-50" },
  { label: "Note moyenne", value: "4.8", suffix: "/5", trend: "-0.1", up: false, icon: <Star size={22} />, color: "text-amber-500", bg: "bg-amber-50", trendColor: "text-rose-500", trendBg: "bg-rose-50" },
];

const topDishes = [
  { name: "Burger Diallo Spécial", sales: 284, revenue: 994000, pct: 85 },
  { name: "Jollof Rice Royal", sales: 217, revenue: 607600, pct: 65 },
  { name: "Suya Royale", sales: 189, revenue: 793800, pct: 58 },
  { name: "Alloco Croustillant", sales: 142, revenue: 213000, pct: 43 },
  { name: "Bowl Tropical", sales: 98, revenue: 215600, pct: 30 },
];

const weeklyData = [
  { day: "Lun", orders: 42, revenue: 147000 },
  { day: "Mar", orders: 61, revenue: 213500 },
  { day: "Mer", orders: 55, revenue: 192500 },
  { day: "Jeu", orders: 78, revenue: 273000 },
  { day: "Ven", orders: 94, revenue: 329000 },
  { day: "Sam", orders: 112, revenue: 392000 },
  { day: "Dim", orders: 89, revenue: 311500 },
];

function CountUpNum({ value }: { value: string }) {
  return <span>{value}</span>;
}

export default function StatistiquesContent() {
  const [period, setPeriod] = useState("Semaine");
  const [isExporting, setIsExporting] = useState(false);
  const maxOrders = Math.max(...weeklyData.map((d) => d.orders));

  const handleExport = () => {
    setIsExporting(true);
    setTimeout(() => setIsExporting(false), 1500);
  };

  return (
    <div className="p-4 md:p-8 overflow-auto h-screen bg-gray-50 dark:bg-[#111111] pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-4">
        <div>
          <h1 className="font-['Barlow_Condensed'] font-black text-3xl md:text-4xl uppercase text-gray-900 dark:text-white tracking-tight">
            Statistiques
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-['Inter'] font-medium">
            Mise à jour il y a 5 min
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center p-1 bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#2D2D2D] rounded-xl shadow-sm">
            {["Semaine", "Mois", "Année"].map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-4 py-1.5 text-sm font-semibold font-['Inter'] rounded-lg transition-colors ${
                  period === p ? "bg-gray-100 dark:bg-[#2D2D2D] text-gray-900 dark:text-white" : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          
          <button
            onClick={handleExport}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-['Inter'] font-bold text-sm text-white transition-all shadow-sm transform hover:-translate-y-0.5 ${
              isExporting ? "bg-emerald-500 shadow-emerald-500/30" : "bg-gray-900 hover:shadow-gray-900/30 hover:bg-gray-800"
            }`}
          >
            {isExporting ? "Export..." : <><Download size={16} /> Exporter</>}
          </button>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6 mb-6 md:mb-8">
        {kpis.map((kpi, idx) => (
          <div
            key={idx}
            className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-5 md:p-6 shadow-sm border border-gray-100 dark:border-[#2D2D2D] hover:shadow-md transition-shadow group"
          >
            <div className="flex justify-between items-center mb-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${kpi.bg} ${kpi.color} group-hover:scale-110 transition-transform`}>
                {kpi.icon}
              </div>
              <span className={`flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${kpi.trendColor} ${kpi.trendBg}`}>
                {kpi.up ? <ArrowUpRight size={14} strokeWidth={3} /> : <ArrowDownRight size={14} strokeWidth={3} />}
                {kpi.trend}
              </span>
            </div>
            <div>
              <div className="font-['Barlow_Condensed'] font-black text-3xl md:text-4xl text-gray-900 dark:text-white leading-none tracking-tight">
                <CountUpNum value={kpi.value} /><span className="text-xl md:text-2xl text-gray-500 dark:text-gray-400">{kpi.suffix}</span>
              </div>
              <div className="text-sm font-semibold text-gray-500 dark:text-gray-400 mt-2 font-['Inter']">
                {kpi.label}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6 md:mb-8">
        {/* Bar chart - weekly orders */}
        <div className="lg:col-span-2 bg-white dark:bg-[#1A1A1A] rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-[#2D2D2D] hover:shadow-md transition-shadow">
          <div className="flex justify-between items-center mb-8">
            <h3 className="font-['Inter'] font-bold text-lg text-gray-900 dark:text-white">
              Commandes de la semaine
            </h3>
            <span className="text-xs font-bold text-[#E8181B] bg-red-50 px-3 py-1.5 rounded-full">
              531 au total
            </span>
          </div>
          {/* Bar chart */}
          <div className="flex items-end gap-2 sm:gap-4 h-48 md:h-64">
            {weeklyData.map((day, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-3 h-full group">
                <div className="flex-1 w-full flex items-end relative">
                  <div
                    className={`w-full rounded-t-xl transition-all duration-300 relative ${
                      idx === 5 ? "bg-[#E8181B] group-hover:bg-red-700" : "bg-red-100 group-hover:bg-red-200"
                    }`}
                    style={{ height: `${(day.orders / maxOrders) * 100}%` }}
                  >
                    <div className="opacity-0 group-hover:opacity-100 absolute -top-10 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs font-bold px-2 py-1 rounded-lg whitespace-nowrap transition-opacity pointer-events-none z-10 shadow-lg">
                      {day.orders} cmds
                      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
                    </div>
                  </div>
                </div>
                <span className={`text-xs sm:text-sm font-bold font-['Inter'] ${idx === 5 ? 'text-[#E8181B]' : 'text-gray-500 dark:text-gray-400'}`}>
                  {day.day}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Top dishes */}
        <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-[#2D2D2D] hover:shadow-md transition-shadow">
          <h3 className="font-['Inter'] font-bold text-lg text-gray-900 dark:text-white mb-6">
            Plats les plus vendus
          </h3>
          <div className="flex flex-col gap-5">
            {topDishes.map((dish, idx) => (
              <div key={idx} className="group">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-black shrink-0 ${
                        idx === 0 ? "bg-[#E8181B] text-white shadow-sm shadow-red-500/20" : "bg-gray-100 dark:bg-[#2D2D2D] text-gray-500 dark:text-gray-400"
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="text-sm font-semibold text-gray-800 dark:text-gray-200 font-['Inter'] group-hover:text-[#E8181B] transition-colors line-clamp-1">
                      {dish.name}
                    </span>
                  </div>
                  <span className="font-['Barlow_Condensed'] font-bold text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap ml-2">
                    {dish.sales} cmds
                  </span>
                </div>
                <div className="h-1.5 bg-gray-100 dark:bg-[#2D2D2D] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-1000 ${
                      idx === 0 ? "bg-[#E8181B]" : "bg-red-200"
                    }`}
                    style={{ width: `${dish.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Revenue table */}
      <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-[#2D2D2D] hover:shadow-md transition-shadow mb-8 overflow-x-auto">
        <h3 className="font-['Inter'] font-bold text-lg text-gray-900 dark:text-white mb-6">
          Détail hebdomadaire
        </h3>
        <table className="w-full min-w-[600px] border-collapse">
          <thead>
            <tr>
              {["Jour", "Commandes", "CA (FCFA)", "Ticket moyen", "Tendance"].map((col) => (
                <th
                  key={col}
                  className="px-4 py-3 text-left text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 dark:border-[#2D2D2D] font-['Inter']"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeklyData.map((row, idx) => {
              const avg = Math.floor(row.revenue / row.orders);
              const isTop = idx === 5;
              return (
                <tr
                  key={idx}
                  className={`border-b border-gray-50 hover:bg-gray-50 dark:bg-[#111111] transition-colors ${isTop ? "bg-red-50/30" : ""}`}
                >
                  <td className={`px-4 py-4 font-bold text-sm ${isTop ? "text-[#E8181B]" : "text-gray-900 dark:text-white"}`}>
                    {row.day} {isTop && "🔥"}
                  </td>
                  <td className="px-4 py-4 font-['Barlow_Condensed'] font-black text-lg text-gray-900 dark:text-white">
                    {row.orders}
                  </td>
                  <td className="px-4 py-4 font-['Barlow_Condensed'] font-black text-lg text-gray-900 dark:text-white">
                    {row.revenue.toLocaleString("fr-FR")}
                  </td>
                  <td className="px-4 py-4 text-sm font-semibold text-gray-500 dark:text-gray-400 font-['Inter']">
                    {avg.toLocaleString("fr-FR")} F
                  </td>
                  <td className="px-4 py-4">
                    <div className="h-2 bg-gray-100 dark:bg-[#2D2D2D] rounded-full w-24 overflow-hidden">
                      <div
                        className="h-full bg-[#E8181B] rounded-full"
                        style={{ width: `${(row.orders / maxOrders) * 100}%` }}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
