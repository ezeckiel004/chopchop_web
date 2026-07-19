"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Plus, Trash2, Mail, Phone, X, Check, Clock, Send, AlertCircle } from "lucide-react";
import { useAuthStore, API_URL } from "@/store/auth";

const ROLE_COLORS: Record<string, { bg: string; text: string }> = {
  "MANAGER": { bg: "bg-blue-100", text: "text-blue-600" },
  "STAFF": { bg: "bg-emerald-100", text: "text-emerald-600" },
  "CASHIER": { bg: "bg-amber-100", text: "text-amber-600" },
};

const ROLE_LABELS: Record<string, string> = {
  "MANAGER": "Manager",
  "STAFF": "Staff",
  "CASHIER": "Caissière",
};

interface TeamMember {
  id: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  status: string;
}

interface Invitation {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  role: string;
  status: string;
  expiresAt: string;
  createdAt: string;
}

export default function EquipeContent() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [newMember, setNewMember] = useState({ firstName: "", lastName: "", role: "STAFF", email: "", phone: "" });
  const { accessToken } = useAuthStore();

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchTeam = async () => {
    try {
      const res = await fetch(`${API_URL}/manager/team`, {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMembers(data.map((t: any) => ({
          id: t.id,
          name: t.user ? `${t.user.firstName} ${t.user.lastName}` : 'Inconnu',
          role: t.role,
          email: t.user?.email || '',
          phone: t.user?.phone || '',
          status: t.user?.status || 'ACTIVE',
        })));
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchInvitations = async () => {
    try {
      const res = await fetch(`${API_URL}/manager/team/invitations`, {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
      if (res.ok) {
        setInvitations(await res.json());
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (accessToken) {
      fetchTeam();
      fetchInvitations();
    }
  }, [accessToken]);

  const handleDelete = async (id: string) => {
    if (!confirm("Retirer ce membre de l'équipe ?")) return;
    try {
      const res = await fetch(`${API_URL}/manager/team/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
      if (res.ok) {
        setMembers(members.filter(m => m.id !== id));
        showToast("success", "Membre retiré de l'équipe.");
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleCancelInvitation = async (id: string) => {
    try {
      const res = await fetch(`${API_URL}/manager/team/invitations/${id}/cancel`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
      if (res.ok) {
        fetchInvitations();
        showToast("success", "Invitation annulée.");
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleResendInvitation = async (id: string) => {
    try {
      const res = await fetch(`${API_URL}/manager/team/invitations/${id}/resend`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
      if (res.ok) {
        showToast("success", "Invitation renvoyée par email.");
        fetchInvitations();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/manager/team`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          firstName: newMember.firstName,
          lastName: newMember.lastName,
          email: newMember.email,
          phone: newMember.phone || undefined,
          role: newMember.role,
        })
      });

      const data = await res.json();

      if (res.ok) {
        setIsModalOpen(false);
        setNewMember({ firstName: "", lastName: "", role: "STAFF", email: "", phone: "" });
        if (data.method === 'direct') {
          showToast("success", "Membre ajouté directement (compte existant).");
          fetchTeam();
        } else {
          showToast("success", "Invitation envoyée par email !");
          fetchInvitations();
        }
      } else {
        showToast("error", data.message || "Erreur lors de l'invitation.");
      }
    } catch (error) {
      showToast("error", "Erreur de connexion au serveur.");
    }
  };

  const pendingInvitations = invitations.filter(i => i.status === 'PENDING');
  const activeMembers = members;

  return (
    <div className="p-4 md:p-8 overflow-auto h-screen bg-gray-50 dark:bg-[#111111] pb-24">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-[60] flex items-center gap-3 px-5 py-3 rounded-xl shadow-lg text-white text-sm font-['Inter'] font-bold animate-fade-in-up ${
          toast.type === "success" ? "bg-emerald-500" : "bg-red-500"
        }`}>
          {toast.type === "success" ? <Check size={16} /> : <AlertCircle size={16} />}
          {toast.message}
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="font-['Barlow_Condensed'] font-black text-3xl md:text-4xl uppercase text-gray-900 dark:text-white tracking-tight">
            Gestion de l'Équipe
          </h1>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mt-1 font-['Inter']">
            {activeMembers.length} membre{activeMembers.length > 1 ? "s" : ""} actif{activeMembers.length > 1 ? "s" : ""}
            {pendingInvitations.length > 0 && ` · ${pendingInvitations.length} invitation${pendingInvitations.length > 1 ? "s" : ""} en attente`}
          </p>
        </div>
        <button
          onClick={() => {
            setNewMember({ firstName: "", lastName: "", role: "STAFF", email: "", phone: "" });
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 px-5 py-3 bg-gradient-to-br from-[#E8181B] to-[#FF6B35] text-white rounded-xl font-['Inter'] font-bold text-sm transition-all duration-300 shadow-[0_4px_14px_rgba(232,24,27,0.35)] hover:shadow-[0_6px_20px_rgba(232,24,27,0.4)] transform hover:-translate-y-0.5"
        >
          <Plus size={18} />
          Inviter un membre
        </button>
      </div>

      {/* Pending Invitations */}
      {pendingInvitations.length > 0 && (
        <div className="mb-8">
          <h2 className="font-['Inter'] font-bold text-sm uppercase text-gray-500 dark:text-gray-400 mb-4 flex items-center gap-2">
            <Clock size={14} />
            Invitations en attente
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {pendingInvitations.map((inv) => {
              const roleStyle = ROLE_COLORS[inv.role] || { bg: "bg-gray-100", text: "text-gray-600" };
              return (
                <div key={inv.id} className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-5 shadow-sm border-2 border-dashed border-amber-200 dark:border-amber-800/40">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="font-['Inter'] font-bold text-sm text-gray-900 dark:text-white">
                        {inv.firstName} {inv.lastName}
                      </h3>
                      <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${roleStyle.bg} ${roleStyle.text}`}>
                        {ROLE_LABELS[inv.role] || inv.role}
                      </span>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleResendInvitation(inv.id)}
                        title="Renvoyer"
                        className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 text-blue-500 flex items-center justify-center transition-colors"
                      >
                        <Send size={14} />
                      </button>
                      <button
                        onClick={() => handleCancelInvitation(inv.id)}
                        title="Annuler"
                        className="w-8 h-8 rounded-full bg-red-50 dark:bg-red-900/20 hover:bg-red-100 text-red-500 flex items-center justify-center transition-colors"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 font-['Inter']">
                    <Mail size={12} />
                    <span className="truncate">{inv.email}</span>
                  </div>
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-2 font-['Inter']">
                    Expire le {new Date(inv.expiresAt).toLocaleDateString('fr-FR')}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Active Members */}
      <div>
        <h2 className="font-['Inter'] font-bold text-sm uppercase text-gray-500 dark:text-gray-400 mb-4">
          Membres actifs
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {activeMembers.map((member) => {
            const roleStyle = ROLE_COLORS[member.role] || { bg: "bg-gray-100 dark:bg-[#2D2D2D]", text: "text-gray-600 dark:text-gray-400" };
            const isActive = member.status === "ACTIVE";

            return (
              <div
                key={member.id}
                className={`bg-white dark:bg-[#1A1A1A] rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-[#2D2D2D] hover:shadow-md transition-all group ${!isActive ? "opacity-75" : ""}`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#E8181B] to-[#FF6B35] flex items-center justify-center text-white font-['Inter'] font-bold text-lg shadow-sm">
                        {member.name?.[0] || "?"}
                      </div>
                      <div className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white ${isActive ? "bg-emerald-500" : "bg-gray-400"}`}></div>
                    </div>
                    <div>
                      <h3 className="font-['Inter'] font-bold text-base text-gray-900 dark:text-white line-clamp-1">{member.name}</h3>
                      <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${roleStyle.bg} ${roleStyle.text}`}>
                        {ROLE_LABELS[member.role] || member.role}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleDelete(member.id)}
                      className="w-8 h-8 rounded-full bg-gray-50 dark:bg-[#111111] hover:bg-red-50 text-gray-500 dark:text-gray-400 hover:text-red-600 flex items-center justify-center transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100 dark:border-[#2D2D2D] flex flex-col gap-3">
                  <div className="flex items-center gap-3 text-sm font-medium text-gray-600 dark:text-gray-400 font-['Inter']">
                    <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center shrink-0">
                      <Mail size={14} className="text-[#E8181B]" />
                    </div>
                    <span className="truncate">{member.email}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm font-medium text-gray-600 dark:text-gray-400 font-['Inter']">
                    <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center shrink-0">
                      <Phone size={14} className="text-[#E8181B]" />
                    </div>
                    <span>{member.phone}</span>
                  </div>
                </div>
              </div>
            );
          })}

          {activeMembers.length === 0 && pendingInvitations.length === 0 && (
            <div className="col-span-full text-center py-12 text-gray-400 dark:text-gray-500 font-['Inter']">
              <p className="text-lg font-bold mb-2">Aucun membre dans l&apos;équipe</p>
              <p className="text-sm">Invitez votre premier membre pour commencer.</p>
            </div>
          )}
        </div>
      </div>

      {/* Invite Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-[#2D2D2D] flex justify-between items-center bg-gray-50 dark:bg-[#111111]">
              <h2 className="font-['Inter'] font-bold text-lg text-gray-900 dark:text-white">
                Inviter un membre
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 dark:text-gray-400 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleInvite} className="p-6 flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 font-['Inter']">Prénom</label>
                  <input
                    type="text"
                    required
                    value={newMember.firstName}
                    onChange={e => setNewMember({...newMember, firstName: e.target.value})}
                    className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-100 dark:border-[#2D2D2D] font-['Inter'] text-sm focus:border-[#E8181B] focus:bg-white dark:bg-[#1A1A1A] bg-gray-50 dark:bg-[#111111] outline-none transition-colors"
                    placeholder="Jean"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 font-['Inter']">Nom</label>
                  <input
                    type="text"
                    required
                    value={newMember.lastName}
                    onChange={e => setNewMember({...newMember, lastName: e.target.value})}
                    className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-100 dark:border-[#2D2D2D] font-['Inter'] text-sm focus:border-[#E8181B] focus:bg-white dark:bg-[#1A1A1A] bg-gray-50 dark:bg-[#111111] outline-none transition-colors"
                    placeholder="Dupont"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 font-['Inter']">Email <span className="text-[#E8181B]">*</span></label>
                <input
                  type="email"
                  required
                  value={newMember.email}
                  onChange={e => setNewMember({...newMember, email: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-100 dark:border-[#2D2D2D] font-['Inter'] text-sm focus:border-[#E8181B] focus:bg-white dark:bg-[#1A1A1A] bg-gray-50 dark:bg-[#111111] outline-none transition-colors"
                  placeholder="jean@restaurant.ci"
                />
                <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 font-['Inter']">
                  Un email d&apos;invitation sera envoyé à cette adresse.
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 font-['Inter']">Rôle</label>
                <select
                  value={newMember.role}
                  onChange={e => setNewMember({...newMember, role: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-100 dark:border-[#2D2D2D] font-['Inter'] text-sm focus:border-[#E8181B] focus:bg-white dark:bg-[#1A1A1A] bg-gray-50 dark:bg-[#111111] outline-none transition-colors appearance-none"
                >
                  <option value="STAFF">Staff</option>
                  <option value="MANAGER">Manager</option>
                  <option value="CASHIER">Caissière</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 font-['Inter']">Téléphone <span className="text-gray-400 font-normal">(optionnel)</span></label>
                <input
                  type="tel"
                  value={newMember.phone}
                  onChange={e => setNewMember({...newMember, phone: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-100 dark:border-[#2D2D2D] font-['Inter'] text-sm focus:border-[#E8181B] focus:bg-white dark:bg-[#1A1A1A] bg-gray-50 dark:bg-[#111111] outline-none transition-colors"
                  placeholder="+225 01 02 03 04"
                />
              </div>

              <div className="mt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl font-['Inter'] font-bold text-sm text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-[#2D2D2D] hover:bg-gray-200 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 px-5 py-2.5 bg-[#E8181B] text-white rounded-xl font-['Inter'] font-bold text-sm hover:bg-red-700 transition-colors shadow-sm"
                >
                  <Send size={16} />
                  Envoyer l&apos;invitation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
