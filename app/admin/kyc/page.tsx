"use client";

import { useState, useEffect } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { ShieldCheck, Check, X, ExternalLink, Clock, User, Bike } from "lucide-react";
import { api } from "@/lib/api";

export default function AdminKYCPage() {
  const [kycs, setKycs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [rejectReason, setRejectReason] = useState<{ [key: string]: string }>({});

  const loadKYCs = async () => {
    setLoading(true);
    try {
      const data = await api.get<any[]>("/drivers/kyc/all");
      setKycs(data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadKYCs();
  }, []);

  const handleReview = async (driverId: string, action: "APPROVE" | "REJECT") => {
    setActionLoading(true);
    try {
      await api.patch(`/drivers/kyc/${driverId}/review`, {
        action,
        reason: action === "REJECT" ? (rejectReason[driverId] || "Document non conforme") : undefined,
      });
      loadKYCs();
    } catch (err: any) {
      alert(err.message || "Erreur lors de la modération KYC.");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-7 h-7 text-[#E8181B]" /> Modération des Dossiers KYC Livreurs
            </h1>
            <p className="text-sm text-gray-500">Validez les pièces d&apos;identité et permis des livreurs partenaires ChopChop</p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-10 h-10 border-4 border-[#E8181B] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : kycs.length === 0 ? (
          <div className="bg-white dark:bg-[#1A1A1A] p-12 rounded-2xl text-center border border-gray-100 dark:border-[#2D2D2D]">
            <p className="text-gray-500 font-medium">Aucun dossier KYC soumis pour le moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {kycs.map((item) => (
              <div key={item.id} className="bg-white dark:bg-[#1A1A1A] p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-[#E8181B]/10 text-[#E8181B] flex items-center justify-center font-black text-lg">
                      {item.user?.firstName?.[0]}
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-gray-900 dark:text-white">
                        {item.user?.firstName} {item.user?.lastName}
                      </h3>
                      <p className="text-xs text-gray-400">{item.user?.phone} | {item.user?.email || "Pas d'email"}</p>
                    </div>
                  </div>

                  <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                    item.kycStatus === "APPROVED" ? "bg-green-100 text-green-700" :
                    item.kycStatus === "REJECTED" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"
                  }`}>
                    {item.kycStatus}
                  </span>
                </div>

                <div className="bg-gray-50 dark:bg-[#111111] p-4 rounded-2xl space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Moyen de transport :</span>
                    <span className="font-bold text-gray-900 dark:text-white">{item.vehicleType} ({item.registrationNumber || "Non spécifié"})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Carte d&apos;Identité :</span>
                    {item.identityCardUrl ? (
                      <a href={item.identityCardUrl} target="_blank" rel="noopener noreferrer" className="text-[#E8181B] font-bold flex items-center gap-1">
                        Consulter <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <span className="text-gray-400 italic">Absente</span>
                    )}
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Permis de conduire :</span>
                    {item.drivingLicenseUrl ? (
                      <a href={item.drivingLicenseUrl} target="_blank" rel="noopener noreferrer" className="text-[#E8181B] font-bold flex items-center gap-1">
                        Consulter <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <span className="text-gray-400 italic">Non fourni</span>
                    )}
                  </div>
                </div>

                {item.kycStatus === "PENDING" && (
                  <div className="space-y-3 pt-2">
                    <input
                      type="text"
                      placeholder="Raison du rejet (Optionnel)"
                      value={rejectReason[item.id] || ""}
                      onChange={(e) => setRejectReason({ ...rejectReason, [item.id]: e.target.value })}
                      className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-xs text-gray-900 dark:text-white"
                    />

                    <div className="flex gap-3">
                      <button
                        onClick={() => handleReview(item.id, "REJECT")}
                        disabled={actionLoading}
                        className="flex-1 py-2.5 bg-red-100 hover:bg-red-200 text-red-700 rounded-xl font-bold text-xs flex items-center justify-center gap-1 transition-colors"
                      >
                        <X className="w-4 h-4" /> Rejeter le KYC
                      </button>
                      <button
                        onClick={() => handleReview(item.id, "APPROVE")}
                        disabled={actionLoading}
                        className="flex-1 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1 transition-colors shadow-md"
                      >
                        <Check className="w-4 h-4" /> Approuver le KYC
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
