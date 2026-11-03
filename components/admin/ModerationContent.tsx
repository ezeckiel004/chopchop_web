"use client";

import { useState, useEffect } from "react";
import { ShieldAlert, Check, X, AlertTriangle, MessageSquare, Image as ImageIcon, Search, Trash2, Star, Store, RefreshCw } from "lucide-react";
import { api } from "@/lib/api";

export default function ModerationContent() {
  const [activeTab, setActiveTab] = useState<"reports" | "reviews" | "images">("reports");
  const [search, setSearch] = useState("");
  const [reports, setReports] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  const fetchModerationData = async () => {
    setLoading(true);
    try {
      const [logsData, reviewsData] = await Promise.all([
        api.get<any[]>("/admin/moderation-logs"),
        api.get<any[]>("/admin/reviews").catch(() => []),
      ]);

      setReports(logsData || []);
      setReviews(reviewsData || []);
    } catch (error) {
      console.error("Failed to fetch moderation data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchModerationData();
  }, []);

  const handleDeleteLog = async (id: string) => {
    try {
      await api.delete(`/admin/moderation-logs/${id}`);
      setReports((prev) => prev.filter((r) => r.id !== id));
      setFeedback("Log de modération archivé.");
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: any) {
      alert(err.message || "Erreur lors de la suppression.");
    }
  };

  const handleReviewStatus = async (id: string, status: "APPROVED" | "REJECTED") => {
    try {
      await api.patch(`/admin/reviews/${id}/status`, { status });
      setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
      setFeedback(`Avis ${status === "APPROVED" ? "approuvé" : "rejeté"} avec succès.`);
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: any) {
      alert(err.message || "Erreur lors de la modération de l'avis.");
    }
  };

  const handleDeleteReview = async (id: string) => {
    if (!confirm("Voulez-vous supprimer définitivement cet avis ?")) return;
    try {
      await api.delete(`/admin/reviews/${id}`);
      setReviews((prev) => prev.filter((r) => r.id !== id));
      setFeedback("Avis supprimé définitivement.");
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: any) {
      alert(err.message || "Erreur lors de la suppression.");
    }
  };

  const filteredReports = reports.filter(
    (r) =>
      r.reason?.toLowerCase().includes(search.toLowerCase()) ||
      r.actionType?.toLowerCase().includes(search.toLowerCase()) ||
      (r.restaurant?.name || "").toLowerCase().includes(search.toLowerCase())
  );

  const filteredReviews = reviews.filter(
    (r) =>
      r.authorName?.toLowerCase().includes(search.toLowerCase()) ||
      r.comment?.toLowerCase().includes(search.toLowerCase()) ||
      (r.product?.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (r.product?.restaurant?.name || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="font-barlow font-black text-3xl md:text-4xl uppercase tracking-tight text-gray-900 dark:text-white flex items-center gap-3">
            <ShieldAlert className="text-[#E8181B]" size={36} />
            Modération & Conformité
          </h1>
          <p className="font-inter text-gray-500 dark:text-gray-400 mt-1">
            Gérez les actions disciplinaires, validez les avis clients et surveillez le contenu
          </p>
        </div>

        <button
          onClick={fetchModerationData}
          disabled={loading}
          className="p-2.5 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-gray-500 hover:text-[#E8181B] transition-all flex items-center gap-2 text-xs font-bold cursor-pointer"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Actualiser
        </button>
      </div>

      {feedback && (
        <div className="p-4 rounded-2xl text-sm font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-200 flex justify-between items-center">
          <span>{feedback}</span>
          <button onClick={() => setFeedback(null)} className="font-bold ml-4 cursor-pointer">✕</button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Navigation Sidebar */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white dark:bg-[#1A1A1A] p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D]/50">
            <nav className="space-y-2 font-inter text-sm font-semibold">
              <button
                onClick={() => setActiveTab("reports")}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all cursor-pointer ${
                  activeTab === "reports"
                    ? "bg-[#E8181B]/10 text-[#E8181B]"
                    : "text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                }`}
              >
                <div className="flex items-center gap-3">
                  <AlertTriangle size={18} /> Actions & Signalements
                </div>
                {reports.length > 0 && (
                  <span className="bg-[#E8181B] text-white text-xs px-2 py-0.5 rounded-full">{reports.length}</span>
                )}
              </button>

              <button
                onClick={() => setActiveTab("reviews")}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all cursor-pointer ${
                  activeTab === "reviews"
                    ? "bg-[#E8181B]/10 text-[#E8181B]"
                    : "text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                }`}
              >
                <div className="flex items-center gap-3">
                  <MessageSquare size={18} /> Avis Clients
                </div>
                {reviews.length > 0 && (
                  <span className="bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">{reviews.length}</span>
                )}
              </button>

              <button
                onClick={() => setActiveTab("images")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all cursor-pointer ${
                  activeTab === "images"
                    ? "bg-[#E8181B]/10 text-[#E8181B]"
                    : "text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                }`}
              >
                <ImageIcon size={18} /> Médias Plats
              </button>
            </nav>
          </div>

          <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-6 text-white shadow-lg shadow-orange-500/20 relative overflow-hidden">
            <div className="absolute -right-4 -top-4 opacity-20">
              <ShieldAlert size={100} />
            </div>
            <h3 className="font-barlow font-bold text-xl mb-2 relative z-10">Charte de Modération</h3>
            <p className="font-inter text-sm text-white/90 relative z-10">
              Les avis diffamatoires et propos haineux sont systématiquement rejetés pour protéger la réputation des partenaires.
            </p>
          </div>
        </div>

        {/* Tab Content */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white dark:bg-[#1A1A1A] rounded-3xl shadow-sm border border-gray-100 dark:border-[#2D2D2D]/50 overflow-hidden">
            <div className="p-6 border-b border-gray-100 dark:border-[#2D2D2D]/50 flex flex-col sm:flex-row justify-between gap-4 items-start sm:items-center">
              <h2 className="font-inter font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                {activeTab === "reports" && (
                  <>
                    <AlertTriangle className="text-amber-500" size={20} /> Historique des Actions & Décisions
                  </>
                )}
                {activeTab === "reviews" && (
                  <>
                    <MessageSquare className="text-blue-500" size={20} /> Modération des Avis Produits
                  </>
                )}
                {activeTab === "images" && (
                  <>
                    <ImageIcon className="text-purple-500" size={20} /> Galerie des Visuels Produits
                  </>
                )}
              </h2>

              <div className="relative w-full sm:w-64">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Filtrer..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-[#111111] border border-gray-200 dark:border-[#2D2D2D] rounded-xl text-sm font-inter outline-none focus:border-[#E8181B] dark:text-white transition-all"
                />
              </div>
            </div>

            <div className="p-6 space-y-4">
              {/* TAB 1: REPORTS / MODERATION LOGS */}
              {activeTab === "reports" && (
                <>
                  {filteredReports.length === 0 ? (
                    <div className="text-center py-12 flex flex-col items-center">
                      <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-500 rounded-full flex items-center justify-center mb-4">
                        <Check size={32} />
                      </div>
                      <h3 className="font-barlow font-bold text-xl text-gray-900 dark:text-white">Tout est en ordre !</h3>
                      <p className="font-inter text-gray-500 text-sm mt-1">Aucun signalement ou action en attente.</p>
                    </div>
                  ) : (
                    filteredReports.map((report) => (
                      <div
                        key={report.id}
                        className="border border-gray-100 dark:border-[#2D2D2D]/50 rounded-2xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gray-50/50 dark:bg-[#111111]/50 hover:bg-white dark:hover:bg-[#1A1A1A] transition-all"
                      >
                        <div className="flex gap-4 items-start">
                          <div
                            className={`mt-1 w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                              report.actionType === "SUSPENDED"
                                ? "bg-red-100 text-red-600 dark:bg-red-950/40"
                                : "bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40"
                            }`}
                          >
                            <ShieldAlert size={20} />
                          </div>
                          <div>
                            <div className="font-bold text-base text-gray-900 dark:text-white">
                              {report.actionType} : {report.reason || "Sans motif précisé"}
                            </div>
                            <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                              <span className="font-bold text-[#E8181B]">{report.restaurant?.name || "Restaurant"}</span>
                              <span>•</span>
                              <span>
                                Par : {report.admin?.firstName} {report.admin?.lastName || "SuperAdmin"}
                              </span>
                              <span>•</span>
                              <span>{new Date(report.createdAt).toLocaleString("fr-FR")}</span>
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => handleDeleteLog(report.id)}
                          className="px-3.5 py-2 rounded-xl bg-gray-100 dark:bg-[#2D2D2D] hover:bg-red-50 hover:text-red-500 text-gray-600 dark:text-gray-300 text-xs font-bold transition-colors cursor-pointer self-end md:self-center"
                        >
                          Archiver
                        </button>
                      </div>
                    ))
                  )}
                </>
              )}

              {/* TAB 2: REVIEWS MODERATION */}
              {activeTab === "reviews" && (
                <>
                  {filteredReviews.length === 0 ? (
                    <div className="text-center py-12 text-gray-500 text-sm">
                      Aucun avis client soumis pour le moment.
                    </div>
                  ) : (
                    filteredReviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="border border-gray-100 dark:border-[#2D2D2D]/50 rounded-2xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gray-50/50 dark:bg-[#111111]/50 hover:bg-white dark:hover:bg-[#1A1A1A] transition-all"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-gray-900 dark:text-white">{rev.authorName}</span>
                            <div className="flex items-center text-amber-500">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  size={13}
                                  className={i < rev.rating ? "fill-amber-400 text-amber-400" : "text-gray-300 dark:text-gray-600"}
                                />
                              ))}
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                rev.status === "APPROVED"
                                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
                                  : rev.status === "REJECTED"
                                  ? "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400"
                                  : "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400"
                              }`}
                            >
                              {rev.status}
                            </span>
                          </div>

                          <p className="text-sm text-gray-700 dark:text-gray-300 italic">&ldquo;{rev.comment}&rdquo;</p>

                          <div className="flex items-center gap-3 text-xs text-gray-400">
                            <span>Plat : <strong>{rev.product?.name || "Plat inconnu"}</strong></span>
                            <span>•</span>
                            <span>Resto : <strong>{rev.product?.restaurant?.name || "Restaurant"}</strong></span>
                            <span>•</span>
                            <span>{new Date(rev.createdAt).toLocaleDateString("fr-FR")}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end md:self-center">
                          {rev.status !== "APPROVED" && (
                            <button
                              onClick={() => handleReviewStatus(rev.id, "APPROVED")}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                            >
                              Approuver
                            </button>
                          )}
                          {rev.status !== "REJECTED" && (
                            <button
                              onClick={() => handleReviewStatus(rev.id, "REJECTED")}
                              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                            >
                              Rejeter
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteReview(rev.id)}
                            className="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </>
              )}

              {/* TAB 3: IMAGES / MEDIA */}
              {activeTab === "images" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {reviews
                    .filter((r) => r.product?.imageUrl)
                    .map((item) => (
                      <div
                        key={item.id}
                        className="rounded-2xl border border-gray-100 dark:border-[#2D2D2D] p-3 bg-gray-50 dark:bg-[#111111] space-y-2"
                      >
                        <img
                          src={item.product.imageUrl}
                          alt={item.product.name}
                          className="w-full h-40 object-cover rounded-xl"
                        />
                        <div className="text-xs font-bold text-gray-900 dark:text-white truncate">
                          {item.product.name}
                        </div>
                        <div className="text-[11px] text-gray-400 truncate">
                          {item.product.restaurant?.name}
                        </div>
                      </div>
                    ))}

                  {reviews.filter((r) => r.product?.imageUrl).length === 0 && (
                    <div className="col-span-full py-12 text-center text-gray-500 text-sm">
                      Aucune image de plat récemment soumise pour modération.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
