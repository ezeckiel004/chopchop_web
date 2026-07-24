"use client";

import { useState, useEffect } from "react";
import { Calendar, Clock, Users, CheckCircle, XCircle, Search, Filter, Phone, AlertTriangle } from "lucide-react";
import { api } from "@/lib/api";
import type { Reservation, ReservationStatus } from "@/types/api";

const STATUS_LABELS: Record<ReservationStatus, string> = {
  PENDING: "En attente",
  CONFIRMED: "Confirmée",
  CANCELLED: "Annulée",
  COMPLETED: "Terminée",
  NO_SHOW: "Absente",
};

const STATUS_COLORS: Record<ReservationStatus, string> = {
  PENDING: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  CONFIRMED: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  CANCELLED: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  COMPLETED: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  NO_SHOW: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400",
};

export default function ReservationsContent() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState("");
  const [filterStatus, setFilterStatus] = useState<ReservationStatus | "">("");
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [assignTable, setAssignTable] = useState("");

  useEffect(() => {
    fetchReservations();
  }, [filterDate, filterStatus]);

  const fetchReservations = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filterDate) params.set("date", filterDate);
    if (filterStatus) params.set("status", filterStatus);
    const qs = params.toString();
    api.get<any[]>(`/manager/reservations${qs ? `?${qs}` : ""}`).then((data) => {
      setReservations(data);
      setLoading(false);
    });
  };

  const updateStatus = (id: string, status: ReservationStatus, cancelReason?: string) => {
    api.patch(`/manager/reservations/${id}/status`, { status, cancelReason }).then(() => {
      fetchReservations();
      setShowDetailModal(false);
    });
  };

  const assignTableToReservation = (id: string) => {
    if (!assignTable) return;
    api.patch(`/manager/reservations/${id}/table`, { tableNumber: Number(assignTable) }).then(() => {
      fetchReservations();
      setAssignTable("");
    });
  };

  const openDetail = (r: Reservation) => {
    setSelectedReservation(r);
    setAssignTable(r.tableNumber?.toString() || "");
    setShowDetailModal(true);
  };

  const today = new Date().toISOString().split("T")[0];
  const todayCount = reservations.filter((r) => r.reservationDate?.startsWith(today)).length;
  const pendingCount = reservations.filter((r) => r.status === "PENDING").length;

  return (
    <div className="p-4 sm:p-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Calendar className="text-[#E8181B]" /> Réservations
          </h1>
          <p className="text-gray-500">Gérez les réservations de tables de votre restaurant.</p>
        </div>
        <div className="flex gap-3 text-sm">
          <div className="bg-white dark:bg-[#1A1A1A] px-4 py-2 rounded-xl border border-gray-200 dark:border-[#2D2D2D]">
            <span className="text-gray-500">Aujourd&apos;hui:</span>{" "}
            <span className="font-bold">{todayCount}</span>
          </div>
          <div className="bg-white dark:bg-[#1A1A1A] px-4 py-2 rounded-xl border border-gray-200 dark:border-[#2D2D2D]">
            <span className="text-gray-500">En attente:</span>{" "}
            <span className="font-bold text-yellow-600">{pendingCount}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-gray-900 dark:text-white text-sm"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as ReservationStatus | "")}
            className="pl-10 pr-8 py-2.5 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-gray-900 dark:text-white text-sm appearance-none"
          >
            <option value="">Tous les statuts</option>
            {Object.entries(STATUS_LABELS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Chargement...</div>
      ) : reservations.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>Aucune réservation trouvée</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {reservations.map((r) => (
            <div
              key={r.id}
              onClick={() => openDetail(r)}
              className="bg-white dark:bg-[#1A1A1A] p-4 sm:p-5 rounded-2xl border border-gray-200 dark:border-[#2D2D2D] cursor-pointer hover:border-[#E8181B]/30 transition-colors"
            >
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-bold text-gray-900 dark:text-white">{r.customerName}</h3>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS_COLORS[r.status]}`}>
                      {STATUS_LABELS[r.status]}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(r.reservationDate).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {r.reservationTime}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      {r.partySize} convive{r.partySize > 1 ? "s" : ""}
                    </span>
                    {r.tableNumber && (
                      <span className="px-2 py-0.5 bg-[#E8181B]/10 text-[#E8181B] rounded-full text-xs font-semibold">
                        Table {r.tableNumber}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5" />
                      {r.customerPhone}
                    </span>
                  </div>
                </div>
                {r.status === "PENDING" && (
                  <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => updateStatus(r.id, "CONFIRMED")}
                      className="px-3 py-1.5 bg-green-500 text-white rounded-lg text-xs font-semibold hover:bg-green-600 transition-colors flex items-center gap-1"
                    >
                      <CheckCircle className="w-3.5 h-3.5" /> Confirmer
                    </button>
                    <button
                      onClick={() => updateStatus(r.id, "CANCELLED", "Annulé par le gestionnaire")}
                      className="px-3 py-1.5 bg-red-500 text-white rounded-lg text-xs font-semibold hover:bg-red-600 transition-colors flex items-center gap-1"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Annuler
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showDetailModal && selectedReservation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowDetailModal(false)}>
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Détail de la réservation</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Client</span>
                <span className="font-semibold text-gray-900 dark:text-white">{selectedReservation.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Téléphone</span>
                <span className="text-gray-900 dark:text-white">{selectedReservation.customerPhone}</span>
              </div>
              {selectedReservation.customerEmail && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Email</span>
                  <span className="text-gray-900 dark:text-white">{selectedReservation.customerEmail}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-500">Date</span>
                <span className="text-gray-900 dark:text-white">
                  {new Date(selectedReservation.reservationDate).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Heure</span>
                <span className="text-gray-900 dark:text-white">{selectedReservation.reservationTime}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Convives</span>
                <span className="text-gray-900 dark:text-white">{selectedReservation.partySize}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Durée</span>
                <span className="text-gray-900 dark:text-white">{selectedReservation.durationMinutes} min</span>
              </div>
              {selectedReservation.specialRequests && (
                <div>
                  <span className="text-gray-500">Demandes spéciales</span>
                  <p className="text-gray-900 dark:text-white mt-1 bg-gray-50 dark:bg-black/30 p-2 rounded-lg">{selectedReservation.specialRequests}</p>
                </div>
              )}
              <div className="flex items-center gap-2">
                <span className="text-gray-500">Table</span>
                <input
                  type="number"
                  min={1}
                  value={assignTable}
                  onChange={(e) => setAssignTable(e.target.value)}
                  placeholder="N° table"
                  className="w-24 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-black text-sm text-gray-900 dark:text-white"
                />
                {assignTable && (
                  <button
                    onClick={() => assignTableToReservation(selectedReservation.id)}
                    className="px-3 py-1.5 bg-[#E8181B] text-white rounded-lg text-xs font-semibold"
                  >
                    Assigner
                  </button>
                )}
              </div>
            </div>
            <div className="flex gap-2 mt-6">
              {selectedReservation.status === "PENDING" && (
                <>
                  <button
                    onClick={() => updateStatus(selectedReservation.id, "CONFIRMED")}
                    className="flex-1 py-2.5 bg-green-500 text-white rounded-xl font-semibold hover:bg-green-600 transition-colors"
                  >
                    Confirmer
                  </button>
                  <button
                    onClick={() => updateStatus(selectedReservation.id, "CANCELLED", "Annulé par le gestionnaire")}
                    className="flex-1 py-2.5 bg-red-500 text-white rounded-xl font-semibold hover:bg-red-600 transition-colors"
                  >
                    Annuler
                  </button>
                </>
              )}
              {selectedReservation.status === "CONFIRMED" && (
                <>
                  <button
                    onClick={() => updateStatus(selectedReservation.id, "COMPLETED")}
                    className="flex-1 py-2.5 bg-blue-500 text-white rounded-xl font-semibold hover:bg-blue-600 transition-colors"
                  >
                    Terminée
                  </button>
                  <button
                    onClick={() => updateStatus(selectedReservation.id, "NO_SHOW")}
                    className="flex-1 py-2.5 bg-gray-500 text-white rounded-xl font-semibold hover:bg-gray-600 transition-colors flex items-center justify-center gap-1"
                  >
                    <AlertTriangle className="w-4 h-4" /> Absente
                  </button>
                </>
              )}
              <button
                onClick={() => setShowDetailModal(false)}
                className="px-4 py-2.5 border border-gray-200 dark:border-[#2D2D2D] rounded-xl text-gray-500 hover:bg-gray-50 dark:hover:bg-black/30 transition-colors"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
