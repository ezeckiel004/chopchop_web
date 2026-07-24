"use client";

import { useState, useEffect } from "react";
import { Star, CheckCircle, XCircle, Trash2, MessageSquare, Filter } from "lucide-react";
import { api } from "@/lib/api";
import type { ReviewStatus } from "@/types/api";

interface Review {
  id: string;
  authorName?: string;
  customerName?: string;
  rating: number;
  comment: string;
  status: ReviewStatus;
  createdAt: string;
  product?: { id: string; name: string };
}

const STATUS_LABELS: Record<ReviewStatus, string> = {
  PENDING: "En attente",
  APPROVED: "Approuvé",
  REJECTED: "Rejeté",
};

const STATUS_COLORS: Record<ReviewStatus, string> = {
  PENDING: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  APPROVED: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  REJECTED: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
};

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={`w-4 h-4 ${i <= rating ? "text-yellow-400 fill-current" : "text-gray-200 dark:text-gray-700"}`} />
      ))}
    </div>
  );
}

export default function ModerationContent() {
  const [tab, setTab] = useState<"testimonials" | "reviews">("testimonials");
  const [testimonials, setTestimonials] = useState<Review[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<ReviewStatus | "">("");

  useEffect(() => {
    fetchData();
  }, [tab, filterStatus]);

  const fetchData = () => {
    setLoading(true);
    const qs = filterStatus ? `?status=${filterStatus}` : "";
    if (tab === "testimonials") {
      api.get<Review[]>(`/manager/testimonials${qs}`).then((data) => { setTestimonials(data); setLoading(false); });
    } else {
      api.get<Review[]>(`/manager/reviews${qs}`).then((data) => { setReviews(data); setLoading(false); });
    }
  };

  const moderateTestimonial = (id: string, status: ReviewStatus) => {
    api.patch(`/manager/testimonials/${id}/status`, { status }).then(() => fetchData());
  };

  const moderateReview = (id: string, status: ReviewStatus) => {
    api.patch(`/manager/reviews/${id}/status`, { status }).then(() => fetchData());
  };

  const deleteTestimonial = (id: string) => {
    if (confirm("Supprimer ce témoignage ?")) {
      api.delete(`/manager/testimonials/${id}`).then(() => fetchData());
    }
  };

  const deleteReview = (id: string) => {
    if (confirm("Supprimer cet avis ?")) {
      api.delete(`/manager/reviews/${id}`).then(() => fetchData());
    }
  };

  const items = tab === "testimonials" ? testimonials : reviews;

  return (
    <div className="p-4 sm:p-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <MessageSquare className="text-[#E8181B]" /> Modération des avis
          </h1>
          <p className="text-gray-500">Approuvez ou rejetez les avis clients avant publication.</p>
        </div>
      </div>

      <div className="flex gap-3 mb-6">
        <button
          onClick={() => setTab("testimonials")}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${tab === "testimonials" ? "bg-[#E8181B] text-white" : "bg-gray-100 dark:bg-[#2D2D2D] text-gray-600 dark:text-gray-400"}`}
        >
          Témoignages
        </button>
        <button
          onClick={() => setTab("reviews")}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${tab === "reviews" ? "bg-[#E8181B] text-white" : "bg-gray-100 dark:bg-[#2D2D2D] text-gray-600 dark:text-gray-400"}`}
        >
          Avis produits
        </button>
        <div className="ml-auto relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as ReviewStatus | "")}
            className="pl-10 pr-4 py-2 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-sm text-gray-900 dark:text-white appearance-none"
          >
            <option value="">Tous</option>
            {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Chargement...</div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>Aucun avis trouvé</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {items.map((item) => (
            <div key={item.id} className="bg-white dark:bg-[#1A1A1A] p-5 rounded-2xl border border-gray-200 dark:border-[#2D2D2D]">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-bold text-gray-900 dark:text-white">{item.customerName || item.authorName}</span>
                    <Stars rating={item.rating} />
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS_COLORS[item.status]}`}>
                      {STATUS_LABELS[item.status]}
                    </span>
                  </div>
                  {item.product && (
                    <p className="text-xs text-gray-400 mb-1">Produit: {item.product.name}</p>
                  )}
                  <p className="text-gray-600 dark:text-gray-300 text-sm">{item.comment}</p>
                  <p className="text-xs text-gray-400 mt-2">{new Date(item.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  {item.status !== "APPROVED" && (
                    <button
                      onClick={() => tab === "testimonials" ? moderateTestimonial(item.id, "APPROVED") : moderateReview(item.id, "APPROVED")}
                      className="px-3 py-1.5 bg-green-500 text-white rounded-lg text-xs font-semibold hover:bg-green-600 flex items-center gap-1"
                    >
                      <CheckCircle className="w-3.5 h-3.5" /> Approuver
                    </button>
                  )}
                  {item.status !== "REJECTED" && (
                    <button
                      onClick={() => tab === "testimonials" ? moderateTestimonial(item.id, "REJECTED") : moderateReview(item.id, "REJECTED")}
                      className="px-3 py-1.5 bg-red-500 text-white rounded-lg text-xs font-semibold hover:bg-red-600 flex items-center gap-1"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Rejeter
                    </button>
                  )}
                  <button
                    onClick={() => tab === "testimonials" ? deleteTestimonial(item.id) : deleteReview(item.id)}
                    className="px-3 py-1.5 bg-gray-200 dark:bg-[#2D2D2D] text-gray-600 dark:text-gray-400 rounded-lg text-xs font-semibold hover:bg-gray-300 dark:hover:bg-black/50 flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
