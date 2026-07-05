"use client";

import { useState, useEffect } from "react";
import { ShieldAlert, Check, X, AlertTriangle, MessageSquare, Image as ImageIcon, Search } from "lucide-react";
import { useAuthStore, API_URL } from "@/store/auth";

export default function ModerationContent() {
  const [activeTab, setActiveTab] = useState("reports");
  const [search, setSearch] = useState("");
  const { accessToken } = useAuthStore();
  const [reports, setReports] = useState<any[]>([]);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await fetch(`${API_URL}/admin/moderation-logs`, {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          // Map backend moderation logs to frontend format
          const mapped = data.map((log: any) => {
            const dateObj = new Date(log.createdAt);
            const formattedDate = new Intl.DateTimeFormat('fr-FR', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            }).format(dateObj).replace(',', ' à');

            return {
              id: log.id,
              type: "review", // We default to review or system
              title: `Action: ${log.actionType} - ${log.reason || ''}`,
              source: log.restaurant?.name || "Restaurant inconnu",
              date: formattedDate,
              severity: log.actionType === 'SUSPENDED' ? 'high' : log.actionType === 'REJECTED' ? 'medium' : 'low'
            };
          });
          setReports(mapped);
        }
      } catch (error) {
        console.error("Failed to fetch moderation logs", error);
      }
    };
    if (accessToken) {
      fetchLogs();
    }
  }, [accessToken]);

  const handleAction = (id: string) => {
    // Dans le vrai système, on ferait un appel API pour archiver ou supprimer le signalement
    setReports(reports.filter(r => r.id !== id));
  };

  const filteredReports = reports.filter(r => r.title.toLowerCase().includes(search.toLowerCase()) || r.source.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="font-barlow font-black text-3xl md:text-4xl uppercase tracking-tight text-gray-900 dark:text-white flex items-center gap-3">
            <ShieldAlert className="text-[#E8181B]" size={36} />
            Modération
          </h1>
          <p className="font-inter text-gray-500 dark:text-gray-400 mt-1">Gérez les signalements et la conformité des restaurants</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white dark:bg-[#1A1A1A] p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D]/50">
            <nav className="space-y-2 font-inter text-sm font-semibold">
              <button 
                onClick={() => setActiveTab("reports")}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${activeTab === 'reports' ? 'bg-[#E8181B]/10 text-[#E8181B]' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50'}`}
              >
                <div className="flex items-center gap-3"><AlertTriangle size={18} /> Signalements</div>
                {reports.length > 0 && <span className="bg-[#E8181B] text-white text-xs px-2 py-0.5 rounded-full">{reports.length}</span>}
              </button>
              <button 
                onClick={() => setActiveTab("reviews")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'reviews' ? 'bg-[#E8181B]/10 text-[#E8181B]' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50'}`}
              >
                <MessageSquare size={18} /> Avis
              </button>
              <button 
                onClick={() => setActiveTab("images")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'images' ? 'bg-[#E8181B]/10 text-[#E8181B]' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50'}`}
              >
                <ImageIcon size={18} /> Médias
              </button>
            </nav>
          </div>
          
          <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-6 text-white shadow-lg shadow-orange-500/20 relative overflow-hidden">
            <div className="absolute -right-4 -top-4 opacity-20">
              <ShieldAlert size={100} />
            </div>
            <h3 className="font-barlow font-bold text-xl mb-2 relative z-10">Règles strictes</h3>
            <p className="font-inter text-sm text-white/80 relative z-10 mb-4">Tout contenu illégal ou frauduleux doit être supprimé immédiatement.</p>
            <button className="bg-white dark:bg-[#1A1A1A]/20 hover:bg-white dark:bg-[#1A1A1A]/30 px-4 py-2 rounded-lg text-sm font-semibold backdrop-blur-sm transition-colors relative z-10">
              Voir la politique
            </button>
          </div>
        </div>

        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white dark:bg-[#1A1A1A] rounded-3xl shadow-sm border border-gray-100 dark:border-[#2D2D2D]/50 overflow-hidden">
            <div className="p-6 border-b border-gray-100 dark:border-[#2D2D2D]/50 flex flex-col sm:flex-row justify-between gap-4 items-start sm:items-center">
              <h2 className="font-inter font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                <AlertTriangle className="text-amber-500" size={20} /> Historique des Actions
              </h2>
              <div className="relative w-full sm:w-64">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="text" 
                  placeholder="Rechercher..." 
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-[#111111] border border-gray-200 dark:border-[#2D2D2D] rounded-xl text-sm font-inter outline-none focus:ring-2 focus:ring-[#E8181B]/50 dark:text-white transition-all"
                />
              </div>
            </div>

            <div className="p-6 space-y-4">
              {filteredReports.length === 0 ? (
                <div className="text-center py-12 flex flex-col items-center">
                  <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-500 rounded-full flex items-center justify-center mb-4">
                    <Check size={32} />
                  </div>
                  <h3 className="font-barlow font-bold text-xl text-gray-900 dark:text-white">Tout est en ordre !</h3>
                  <p className="font-inter text-gray-500 dark:text-gray-400 mt-2">Aucun signalement ou log en attente.</p>
                </div>
              ) : (
                filteredReports.map((report) => (
                  <div key={report.id} className="group border border-gray-100 dark:border-[#2D2D2D]/50 rounded-2xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-[#1A1A1A] hover:shadow-md hover:border-gray-200 dark:hover:border-gray-600 transition-all duration-300">
                    <div className="flex gap-4 items-start">
                      <div className={`mt-1 w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        report.severity === 'high' ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' :
                        report.severity === 'medium' ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400' :
                        'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400'
                      }`}>
                        {report.severity === 'high' ? <ShieldAlert size={20} /> : <AlertTriangle size={20} />}
                      </div>
                      <div>
                        <div className="font-inter font-bold text-base text-gray-900 dark:text-white mb-1">{report.title}</div>
                        <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                          <span className="font-semibold">{report.source}</span>
                          <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600"></span>
                          <span>{report.date}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 w-full md:w-auto mt-2 md:mt-0">
                      <button 
                        onClick={() => handleAction(report.id)}
                        className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-[#2D2D2D] text-gray-700 dark:text-gray-200 font-semibold text-sm hover:bg-emerald-500 hover:text-white dark:hover:bg-emerald-500 transition-colors"
                      >
                        <Check size={16} /> <span className="hidden sm:inline">Vu</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
