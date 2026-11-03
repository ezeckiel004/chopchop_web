"use client";

import { useState, useEffect } from "react";
import { Search, MessageSquare, Clock, CheckCircle2, AlertCircle, UserCircle, RefreshCw, Trash2, Mail, Phone, Store, Plus } from "lucide-react";
import { api } from "@/lib/api";

type TicketPriority = "Haute" | "Moyenne" | "Basse";
type TicketStatus = "Nouveau" | "En cours" | "Résolu";

export default function SupportContent() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("Tous");
  const [searchTerm, setSearchTerm] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<any | null>(null);
  const [assignAgentInput, setAssignAgentInput] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  const fetchTickets = async () => {
    setIsRefreshing(true);
    try {
      const data = await api.get<any[]>("/admin/support/tickets");
      setTickets(data);
    } catch (err) {
      console.error("Failed to load tickets", err);
    } finally {
      setIsRefreshing(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const filteredTickets = tickets.filter((t) => {
    const matchStatus = filterStatus === "Tous" || t.status === filterStatus;
    const matchSearch =
      t.ticketNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.authorName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.restaurant?.name || "").toLowerCase().includes(searchTerm.toLowerCase());
    return matchStatus && matchSearch;
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "Haute":
        return "bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800";
      case "Moyenne":
        return "bg-orange-100 dark:bg-orange-950/40 text-orange-700 dark:text-orange-400 border border-orange-200 dark:border-orange-800";
      case "Basse":
        return "bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Nouveau":
        return <AlertCircle className="w-4 h-4 text-[#E8181B]" />;
      case "En cours":
        return <Clock className="w-4 h-4 text-orange-500" />;
      case "Résolu":
        return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      default:
        return null;
    }
  };

  const updateTicketStatus = async (id: string, newStatus: string) => {
    try {
      const updated = await api.patch<any>(`/admin/support/tickets/${id}`, { status: newStatus });
      setTickets(tickets.map((t) => (t.id === id ? { ...t, status: updated.status } : t)));
      if (selectedTicket?.id === id) {
        setSelectedTicket({ ...selectedTicket, status: updated.status });
      }
    } catch (err: any) {
      alert(err.message || "Erreur de mise à jour.");
    }
  };

  const handleAssignTicket = async (id: string) => {
    if (!assignAgentInput) return;
    try {
      const updated = await api.patch<any>(`/admin/support/tickets/${id}`, {
        assignee: assignAgentInput,
        status: "En cours",
      });
      setTickets(tickets.map((t) => (t.id === id ? { ...t, assignee: updated.assignee, status: updated.status } : t)));
      if (selectedTicket?.id === id) {
        setSelectedTicket({ ...selectedTicket, assignee: updated.assignee, status: updated.status });
      }
      setAssignAgentInput("");
      setFeedback("Ticket assigné avec succès.");
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: any) {
      alert(err.message || "Erreur lors de l'assignation.");
    }
  };

  const handleDeleteTicket = async (id: string) => {
    if (!confirm("Voulez-vous supprimer définitivement ce ticket ?")) return;
    try {
      await api.delete(`/admin/support/tickets/${id}`);
      setTickets(tickets.filter((t) => t.id !== id));
      if (selectedTicket?.id === id) setSelectedTicket(null);
    } catch (err: any) {
      alert(err.message || "Erreur lors de la suppression.");
    }
  };

  const pendingCount = tickets.filter((t) => t.status === "Nouveau").length;
  const inProgressCount = tickets.filter((t) => t.status === "En cours").length;
  const resolvedCount = tickets.filter((t) => t.status === "Résolu").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-barlow font-black text-3xl md:text-4xl uppercase tracking-tight text-gray-900 dark:text-white flex items-center gap-3">
            <MessageSquare className="text-[#E8181B]" size={36} />
            Support Client & Assistance Restaurants
          </h1>
          <p className="font-inter text-gray-500 dark:text-gray-400 mt-1">
            Gérez les demandes d&apos;assistance, tickets et messages transmis par les restaurants et clients
          </p>
        </div>

        <button
          onClick={fetchTickets}
          disabled={isRefreshing}
          className="px-4 py-2.5 bg-white dark:bg-[#1A1A1A] text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-[#2D2D2D] rounded-xl font-bold text-xs hover:border-[#E8181B]/50 transition-all flex items-center gap-2 cursor-pointer shadow-sm"
        >
          <RefreshCw size={15} className={isRefreshing ? "animate-spin" : ""} />
          Actualiser
        </button>
      </div>

      {feedback && (
        <div className="p-4 rounded-2xl text-sm font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-200 flex justify-between items-center">
          <span>{feedback}</span>
          <button onClick={() => setFeedback(null)} className="font-bold ml-4 cursor-pointer">✕</button>
        </div>
      )}

      {/* KPI row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-[#1A1A1A] p-5 rounded-2xl border border-gray-100 dark:border-[#2D2D2D] shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs uppercase font-bold text-gray-400">Nouveaux Tickets</div>
            <div className="font-barlow font-black text-3xl text-[#E8181B] mt-1">{pendingCount}</div>
          </div>
          <AlertCircle className="w-8 h-8 text-[#E8181B]/30" />
        </div>

        <div className="bg-white dark:bg-[#1A1A1A] p-5 rounded-2xl border border-gray-100 dark:border-[#2D2D2D] shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs uppercase font-bold text-gray-400">En cours de traitement</div>
            <div className="font-barlow font-black text-3xl text-orange-500 mt-1">{inProgressCount}</div>
          </div>
          <Clock className="w-8 h-8 text-orange-500/30" />
        </div>

        <div className="bg-white dark:bg-[#1A1A1A] p-5 rounded-2xl border border-gray-100 dark:border-[#2D2D2D] shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs uppercase font-bold text-gray-400">Tickets Résolus</div>
            <div className="font-barlow font-black text-3xl text-emerald-500 mt-1">{resolvedCount}</div>
          </div>
          <CheckCircle2 className="w-8 h-8 text-emerald-500/30" />
        </div>
      </div>

      <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] p-5">
        <div className="flex flex-col md:flex-row justify-between gap-4 mb-6">
          <div className="flex flex-wrap gap-2">
            {(["Tous", "Nouveau", "En cours", "Résolu"] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  filterStatus === status
                    ? "bg-[#E8181B] text-white"
                    : "bg-gray-100 dark:bg-[#111111] text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800"
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Rechercher par référence, auteur, sujet..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 bg-gray-50 dark:bg-[#111111] border border-gray-200 dark:border-[#2D2D2D] rounded-xl text-sm outline-none focus:border-[#E8181B] w-full md:w-80"
            />
          </div>
        </div>

        {/* Tickets List */}
        <div className="space-y-3">
          {filteredTickets.map((ticket) => (
            <div
              key={ticket.id}
              onClick={() => setSelectedTicket(ticket)}
              className="p-4 rounded-2xl border border-gray-100 dark:border-[#2D2D2D] bg-gray-50/50 dark:bg-[#111111]/50 hover:bg-white dark:hover:bg-[#1A1A1A] hover:shadow-md transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-xs text-gray-400">{ticket.ticketNumber}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${getPriorityColor(ticket.priority)}`}>
                    {ticket.priority}
                  </span>
                  <span className="flex items-center gap-1 text-xs font-bold text-gray-700 dark:text-gray-300">
                    {getStatusIcon(ticket.status)} {ticket.status}
                  </span>
                </div>

                <h3 className="font-bold text-base text-gray-900 dark:text-white">{ticket.subject}</h3>
                
                <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                  <span>De : <strong className="text-gray-700 dark:text-gray-300">{ticket.authorName}</strong></span>
                  {ticket.restaurant && (
                    <span className="flex items-center gap-1 font-semibold text-[#E8181B]">
                      <Store size={12} /> {ticket.restaurant.name}
                    </span>
                  )}
                  <span>{new Date(ticket.createdAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 self-end md:self-center">
                {ticket.assignee ? (
                  <span className="text-xs px-2.5 py-1 bg-gray-100 dark:bg-[#2D2D2D] rounded-xl font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1">
                    <UserCircle size={14} /> {ticket.assignee}
                  </span>
                ) : (
                  <span className="text-xs text-amber-600 dark:text-amber-400 font-bold">Non assigné</span>
                )}

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteTicket(ticket.id);
                  }}
                  className="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}

          {filteredTickets.length === 0 && !loading && (
            <div className="text-center py-12 text-gray-500 text-sm">
              Aucun ticket trouvé.
            </div>
          )}
        </div>
      </div>

      {/* Ticket Details Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-2xl w-full max-w-lg p-6 border border-gray-100 dark:border-[#2D2D2D] space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start">
              <div>
                <span className="font-mono text-xs font-bold text-gray-400">{selectedTicket.ticketNumber}</span>
                <h3 className="font-bold text-xl text-gray-900 dark:text-white mt-1">{selectedTicket.subject}</h3>
              </div>
              <button
                onClick={() => setSelectedTicket(null)}
                className="text-gray-400 hover:text-gray-600 font-bold text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-4 bg-gray-50 dark:bg-[#111111] rounded-xl space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">Auteur :</span>
                <span className="font-bold text-gray-900 dark:text-white">{selectedTicket.authorName}</span>
              </div>
              {selectedTicket.authorEmail && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Email :</span>
                  <a href={`mailto:${selectedTicket.authorEmail}`} className="font-bold text-[#E8181B]">{selectedTicket.authorEmail}</a>
                </div>
              )}
              {selectedTicket.authorPhone && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Téléphone :</span>
                  <a href={`tel:${selectedTicket.authorPhone}`} className="font-bold text-emerald-600">{selectedTicket.authorPhone}</a>
                </div>
              )}
              {selectedTicket.restaurant && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Restaurant :</span>
                  <span className="font-bold text-gray-900 dark:text-white">{selectedTicket.restaurant.name}</span>
                </div>
              )}
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase text-gray-400 mb-1">Message :</h4>
              <p className="p-4 rounded-xl bg-gray-50 dark:bg-[#111111] text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap">
                {selectedTicket.message}
              </p>
            </div>

            {/* Actions: change status & assignee */}
            <div className="pt-2 border-t border-gray-100 dark:border-[#2D2D2D] space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase text-gray-400">Statut :</span>
                {(["Nouveau", "En cours", "Résolu"] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => updateTicketStatus(selectedTicket.id, st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                      selectedTicket.status === st
                        ? "bg-[#E8181B] text-white"
                        : "bg-gray-100 dark:bg-[#2D2D2D] text-gray-700 dark:text-gray-300 hover:bg-gray-200"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Nom de l'agent support..."
                  value={assignAgentInput}
                  onChange={(e) => setAssignAgentInput(e.target.value)}
                  className="flex-1 px-3 py-2 text-xs border border-gray-200 dark:border-[#2D2D2D] rounded-xl bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white outline-none focus:border-[#E8181B]"
                />
                <button
                  onClick={() => handleAssignTicket(selectedTicket.id)}
                  className="px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Assigner
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
