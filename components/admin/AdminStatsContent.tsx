"use client";

import { useState, useEffect } from "react";
import { TrendingUp, Users, ShoppingBag, Activity, ChevronDown, BarChart3, PieChart } from "lucide-react";
import { api } from "@/lib/api";
import dynamic from "next/dynamic";

const RevenueChart = dynamic(() => import("./charts/RevenueChart"), { ssr: false });
const OrdersChart = dynamic(() => import("./charts/OrdersChart"), { ssr: false });
const RestaurantsPieChart = dynamic(() => import("./charts/RestaurantsPieChart"), { ssr: false });

interface EvolutionData {
  date: string;
  orders: number;
  revenue: number;
  users: number;
  restaurants: number;
}

interface ChartData {
  evolution: EvolutionData[];
  cityDistribution: Array<{ city: string; count: number }>;
  statusDistribution: Array<{ status: string; count: number }>;
}

export default function AdminStatsContent() {
  const [timeRange, setTimeRange] = useState("30");
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState({
    totalRestaurants: 0,
    activeRestaurants: 0,
    totalMRR: 0,
    totalUsers: 0,
    recentOrders: 0
  });
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await api.get<typeof stats>("/admin/stats");
        setStats(data);
      } catch (error) {
        console.error("Failed to fetch stats", error);
      }
    };
    fetchStats();
  }, []);

  useEffect(() => {
    const fetchEvolution = async () => {
      setLoading(true);
      try {
        const data = await api.get<ChartData>(`/admin/stats/evolution?days=${timeRange}`);
        setChartData(data);
      } catch (error) {
        console.error("Failed to fetch evolution", error);
      } finally {
        setLoading(false);
      }
    };
    fetchEvolution();
  }, [timeRange]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="font-barlow font-black text-3xl md:text-4xl uppercase tracking-tight text-gray-900 dark:text-white flex items-center gap-3">
            <Activity className="text-[#E8181B]" size={32} />
            Analytics Globales
          </h1>
          <p className="font-inter text-gray-500 dark:text-gray-400 mt-1">Performances de la plateforme ChopChop</p>
        </div>
        
        <div className="relative">
          <select 
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="appearance-none pl-4 pr-10 py-2.5 bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#2D2D2D] rounded-xl font-inter font-semibold text-sm text-gray-700 dark:text-gray-200 shadow-sm outline-none focus:ring-2 focus:ring-[#E8181B]/50 transition-all cursor-pointer"
          >
            <option value="7">7 derniers jours</option>
            <option value="30">30 derniers jours</option>
            <option value="90">3 derniers mois</option>
            <option value="365">Cette année</option>
          </select>
          <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 pointer-events-none" />
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {[
          { label: "MRR Global", value: `${stats.totalMRR.toLocaleString("fr-FR")} F`, color: "text-blue-600", bg: "bg-blue-600/10", icon: <TrendingUp size={24} /> },
          { label: "Restaurants Actifs", value: `${stats.activeRestaurants} / ${stats.totalRestaurants}`, color: "text-[#E8181B]", bg: "bg-[#E8181B]/10", icon: <ShoppingBag size={24} /> },
          { label: "Utilisateurs Inscrits", value: `${stats.totalUsers}`, color: "text-emerald-500", bg: "bg-emerald-500/10", icon: <Users size={24} /> },
        ].map((kpi, i) => (
          <div key={i} className="bg-white dark:bg-[#1A1A1A] p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-[#2D2D2D]/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 group-hover:scale-110 transition-all duration-500">
              {kpi.icon}
            </div>
            <div className="flex items-start justify-between relative z-10">
              <div className={`w-14 h-14 rounded-2xl ${kpi.bg} ${kpi.color} flex items-center justify-center shadow-inner`}>
                {kpi.icon}
              </div>
            </div>
            <div className="mt-6 relative z-10">
              <div className="font-barlow font-black text-4xl text-gray-900 dark:text-white tracking-tight">{kpi.value}</div>
              <div className="text-sm font-semibold text-gray-500 dark:text-gray-400 font-inter mt-1">{kpi.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-[#1A1A1A] rounded-3xl shadow-sm border border-gray-100 dark:border-[#2D2D2D]/50 overflow-hidden mb-8">
        <div className="border-b border-gray-100 dark:border-[#2D2D2D]/50 flex gap-4 px-6 pt-4 font-inter font-semibold text-sm">
          <button 
            onClick={() => setActiveTab('overview')}
            className={`pb-4 px-2 border-b-2 transition-colors ${activeTab === 'overview' ? 'border-[#E8181B] text-[#E8181B]' : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}
          >
            Revenus & Commandes
          </button>
          <button 
            onClick={() => setActiveTab('restaurants')}
            className={`pb-4 px-2 border-b-2 transition-colors ${activeTab === 'restaurants' ? 'border-[#E8181B] text-[#E8181B]' : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}
          >
            Répartition Restaurants
          </button>
        </div>

        <div className="p-6 md:p-8">
          {loading ? (
            <div className="h-72 flex items-center justify-center">
              <div className="w-8 h-8 border-4 border-gray-200 rounded-full animate-spin border-t-[#E8181B]" />
            </div>
          ) : activeTab === 'overview' ? (
            <div className="space-y-8">
              <div>
                <h3 className="font-inter font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                  <BarChart3 className="text-blue-500" size={20} /> Évolution des Revenus
                </h3>
                {chartData?.evolution ? (
                  <RevenueChart data={chartData.evolution} />
                ) : (
                  <div className="h-72 flex items-center justify-center text-gray-400">Aucune donnée</div>
                )}
              </div>
              <div>
                <h3 className="font-inter font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                  <ShoppingBag className="text-emerald-500" size={20} /> Commandes par Jour
                </h3>
                {chartData?.evolution ? (
                  <OrdersChart data={chartData.evolution} />
                ) : (
                  <div className="h-72 flex items-center justify-center text-gray-400">Aucune donnée</div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <h3 className="font-inter font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                <PieChart className="text-purple-500" size={20} /> Répartition par Ville
              </h3>
              {chartData?.cityDistribution && chartData.cityDistribution.length > 0 ? (
                <RestaurantsPieChart data={chartData.cityDistribution} />
              ) : (
                <div className="h-72 flex items-center justify-center text-gray-400">Aucune donnée</div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
