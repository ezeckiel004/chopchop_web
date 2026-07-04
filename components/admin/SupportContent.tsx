"use client";

import { useState } from "react";
import { Search, Filter, MessageSquare, Clock, CheckCircle2, AlertCircle, UserCircle, ChevronDown, UserPlus } from "lucide-react";

type TicketPriority = "Haute" | "Moyenne" | "Basse";
type TicketStatus = "Nouveau" | "En cours" | "Résolu";

type Ticket = {
  id: string;
  restaurant: string;
  subject: string;
  priority: TicketPriority;
  status: TicketStatus;
  timeAgo: string;
  assignee: string | null;
};

const mockTickets: Ticket[] = [
  { id: "TK-1042", restaurant: "ChopChop Plateau", subject: "Problème synchronisation commandes", priority: "Haute", status: "Nouveau", timeAgo: "10 min", assignee: null },
  { id: "TK-1041", restaurant: "ChopChop Cocody", subject: "Demande changement IBAN", priority: "Moyenne", status: "En cours", timeAgo: "2 heures", assignee: "Support Agent 1" },
  { id: "TK-1040", restaurant: "Burger Express", subject: "Impossible de modifier un plat", priority: "Haute", status: "Nouveau", timeAgo: "3 heures", assignee: null },
  { id: "TK-1039", restaurant: "Pizza Mama", subject: "Question facturation", priority: "Basse", status: "Résolu", timeAgo: "1 jour", assignee: "Support Agent 2" },
  { id: "TK-1038", restaurant: "Le Petit Maquis", subject: "Ajout d'un membre staff bloqué", priority: "Moyenne", status: "Résolu", timeAgo: "2 jours", assignee: "Support Agent 1" },
];

export default function SupportContent() {
  const [tickets, setTickets] = useState<Ticket[]>(mockTickets);
  const [filterStatus, setFilterStatus] = useState<TicketStatus | "Tous">("Tous");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredTickets = tickets.filter(t => {
    const matchStatus = filterStatus === "Tous" || t.status === filterStatus;
    const matchSearch = t.restaurant.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        t.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        t.id.toLowerCase().includes(searchTerm.toLowerCase());
    return matchStatus && matchSearch;
  });

  const getPriorityColor = (priority: TicketPriority) => {
    switch (priority) {
      case "Haute": return "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800";
      case "Moyenne": return "bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-800";
      case "Basse": return "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800";
    }
  };

  const getStatusIcon = (status: TicketStatus) => {
    switch (status) {
      case "Nouveau": return <AlertCircle className="w-4 h-4 text-[#E8181B]" />;
      case "En cours": return <Clock className="w-4 h-4 text-orange-500" />;
      case "Résolu": return <CheckCircle2 className="w-4 h-4 text-green-500" />;
    }
  };

  const assignTicket = (id: string, agent: string) => {
    setTickets(tickets.map(t => t.id === id ? { ...t, assignee: agent, status: t.status === "Nouveau" ? "En cours" : t.status } : t));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Support Client</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Gérez les demandes d'assistance des restaurants</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-white dark:bg-[#1A1A1A] px-4 py-2 rounded-xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] flex items-center gap-2">
            <Clock className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Temps moy. réponse :</span>
            <span className="text-sm font-bold text-gray-900 dark:text-white">24 min</span>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] p-5">
        <div className="flex flex-col md:flex-row justify-between gap-4 mb-6">
          <div className="flex flex-wrap gap-2">
            {(["Tous", "Nouveau", "En cours", "Résolu"] as const).map(status => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  filterStatus === status
                    ? "bg-[#E8181B] text-white"
                    : "bg-gray-100 dark:bg-[#1A1A1A] text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="flex gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input 
                type="text" 
                placeholder="Rechercher un ticket..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-gray-50 dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#2D2D2D] text-gray-900 dark:text-white rounded-xl py-2 pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8181B]/50 focus:border-[#E8181B] w-full md:w-64"
              />
            </div>
            <button className="bg-gray-100 dark:bg-[#1A1A1A] p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors border border-gray-200 dark:border-[#2D2D2D]">
              <Filter className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-500 dark:text-gray-400 uppercase bg-gray-50 dark:bg-[#1A1A1A]/50 rounded-lg">
              <tr>
                <th className="px-4 py-3 font-semibold rounded-l-lg">ID & Sujet</th>
                <th className="px-4 py-3 font-semibold">Restaurant</th>
                <th className="px-4 py-3 font-semibold">Priorité</th>
                <th className="px-4 py-3 font-semibold">Statut</th>
                <th className="px-4 py-3 font-semibold">Temps</th>
                <th className="px-4 py-3 font-semibold rounded-r-lg">Assignation</th>
              </tr>
            </thead>
            <tbody>
              {filteredTickets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                    Aucun ticket trouvé.
                  </td>
                </tr>
              ) : (
                filteredTickets.map((ticket) => (
                  <tr key={ticket.id} className="border-b border-gray-100 dark:border-[#2D2D2D] last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                    <td className="px-4 py-4">
                      <div className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-gray-400" />
                        {ticket.subject}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">{ticket.id}</div>
                    </td>
                    <td className="px-4 py-4 font-medium text-gray-700 dark:text-gray-300">
                      {ticket.restaurant}
                    </td>
                    <td className="px-4 py-4">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${getPriorityColor(ticket.priority)}`}>
                        {ticket.priority}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1.5 font-medium text-gray-700 dark:text-gray-300">
                        {getStatusIcon(ticket.status)}
                        {ticket.status}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-gray-500 dark:text-gray-400">
                      {ticket.timeAgo}
                    </td>
                    <td className="px-4 py-4">
                      {ticket.assignee ? (
                        <div className="flex items-center gap-2 bg-gray-50 dark:bg-[#1A1A1A] px-3 py-1.5 rounded-lg border border-gray-200 dark:border-[#2D2D2D] w-fit">
                          <UserCircle className="w-4 h-4 text-gray-500" />
                          <span className="font-medium">{ticket.assignee}</span>
                        </div>
                      ) : (
                        <div className="relative group inline-block">
                          <button 
                            className="flex items-center gap-1.5 text-sm font-medium text-[#E8181B] bg-red-50 dark:bg-red-900/10 px-3 py-1.5 rounded-lg border border-red-100 dark:border-red-900/30 hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors"
                          >
                            <UserPlus className="w-4 h-4" />
                            Assigner
                            <ChevronDown className="w-3 h-3 ml-1" />
                          </button>
                          {/* Simple dropdown mock */}
                          <div className="absolute right-0 mt-1 w-40 bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#2D2D2D] rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                            <button onClick={() => assignTicket(ticket.id, "Moi-même")} className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-t-lg">Moi-même</button>
                            <button onClick={() => assignTicket(ticket.id, "Support Agent 1")} className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200">Support Agent 1</button>
                            <button onClick={() => assignTicket(ticket.id, "Support Agent 2")} className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-b-lg">Support Agent 2</button>
                          </div>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
  );
}
