"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Plus, Edit2, Trash2, Mail, Phone, X, Check } from "lucide-react";
import { useAuthStore, API_URL } from "@/store/auth";

const ROLE_COLORS: Record<string, { bg: string; text: string }> = {
  "Manager": { bg: "bg-blue-100", text: "text-blue-600" },
  "Staff": { bg: "bg-emerald-100", text: "text-emerald-600" },
  "Caissière": { bg: "bg-amber-100", text: "text-amber-600" },
};

export default function EquipeContent() {
  const [members, setMembers] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newMember, setNewMember] = useState({ name: "", role: "Staff", email: "", phone: "" });
  const { accessToken } = useAuthStore();

  const fetchTeam = async () => {
    try {
      const res = await fetch(`${API_URL}/manager/team`, {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        const mapped = data.map((t: any) => ({
          id: t.id,
          name: t.user ? `${t.user.firstName} ${t.user.lastName}` : 'Unknown',
          role: t.role === 'STAFF' ? 'Staff' : t.role === 'MANAGER' ? 'Manager' : 'Caissière',
          email: t.user?.email || '',
          phone: t.user?.phone || '',
          avatar: "/avatar_customer1_1783116873430.jpg",
          status: "active"
        }));
        setMembers(mapped);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (accessToken) fetchTeam();
  }, [accessToken]);

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`${API_URL}/manager/team/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
      if (res.ok) {
        setMembers(members.filter(m => m.id !== id));
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleOpenModal = (memberToEdit?: any) => {
    if (memberToEdit) {
      setEditingId(memberToEdit.id);
      setNewMember({ name: memberToEdit.name, role: memberToEdit.role, email: memberToEdit.email, phone: memberToEdit.phone });
    } else {
      setEditingId(null);
      setNewMember({ name: "", role: "Staff", email: "", phone: "" });
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!editingId) {
        const [firstName, ...rest] = newMember.name.split(' ');
        const lastName = rest.join(' ') || ' ';
        const res = await fetch(`${API_URL}/manager/team`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`
          },
          body: JSON.stringify({
            firstName,
            lastName,
            email: newMember.email,
            phone: newMember.phone,
            role: newMember.role.toUpperCase() === 'CAISSIÈRE' ? 'CASHIER' : newMember.role.toUpperCase()
          })
        });
        if (res.ok) {
          fetchTeam();
        }
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="p-4 md:p-8 overflow-auto h-screen bg-gray-50 dark:bg-[#111111] pb-24">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="font-['Barlow_Condensed'] font-black text-3xl md:text-4xl uppercase text-gray-900 dark:text-white tracking-tight">
            Gestion de l'Équipe
          </h1>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mt-1 font-['Inter']">
            {members.filter(m => m.status === "active").length} membres actifs
          </p>
        </div>
        <button
          id="equipe-add-btn"
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 px-5 py-3 bg-gradient-to-br from-[#E8181B] to-[#FF6B35] text-white rounded-xl font-['Inter'] font-bold text-sm transition-all duration-300 shadow-[0_4px_14px_rgba(232,24,27,0.35)] hover:shadow-[0_6px_20px_rgba(232,24,27,0.4)] transform hover:-translate-y-0.5"
        >
          <Plus size={18} />
          Inviter un membre
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {members.map((member) => {
          const roleStyle = ROLE_COLORS[member.role] || { bg: "bg-gray-100 dark:bg-[#2D2D2D]", text: "text-gray-600 dark:text-gray-400" };
          const isActive = member.status === "active";
          
          return (
            <div
              key={member.id}
              className={`bg-white dark:bg-[#1A1A1A] rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-[#2D2D2D] hover:shadow-md transition-all group ${!isActive ? "opacity-75 grayscale-[0.2]" : ""}`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-gray-100 dark:border-[#2D2D2D] shadow-sm relative">
                      <Image src={member.avatar} alt={member.name} fill sizes="56px" className="object-cover" />
                    </div>
                    <div className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white ${isActive ? "bg-emerald-500" : "bg-gray-400"}`}></div>
                  </div>
                  <div>
                    <h3 className="font-['Inter'] font-bold text-base text-gray-900 dark:text-white line-clamp-1">{member.name}</h3>
                    <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${roleStyle.bg} ${roleStyle.text}`}>
                      {member.role}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => handleOpenModal(member)}
                    className="w-8 h-8 rounded-full bg-gray-50 dark:bg-[#111111] hover:bg-blue-50 text-gray-500 dark:text-gray-400 hover:text-blue-600 flex items-center justify-center transition-colors"
                  >
                    <Edit2 size={14} />
                  </button>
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
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-[#2D2D2D] flex justify-between items-center bg-gray-50 dark:bg-[#111111]">
              <h2 className="font-['Inter'] font-bold text-lg text-gray-900 dark:text-white">
                {editingId ? "Modifier le membre" : "Nouveau membre"}
              </h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 dark:text-gray-400 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="p-6 flex flex-col gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 font-['Inter']">Nom complet</label>
                <input 
                  type="text" 
                  required
                  value={newMember.name}
                  onChange={e => setNewMember({...newMember, name: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-100 dark:border-[#2D2D2D] font-['Inter'] text-sm focus:border-[#E8181B] focus:bg-white dark:bg-[#1A1A1A] bg-gray-50 dark:bg-[#111111] outline-none transition-colors" 
                  placeholder="Ex: Jean Dupont"
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 font-['Inter']">Rôle</label>
                <select 
                  value={newMember.role}
                  onChange={e => setNewMember({...newMember, role: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-100 dark:border-[#2D2D2D] font-['Inter'] text-sm focus:border-[#E8181B] focus:bg-white dark:bg-[#1A1A1A] bg-gray-50 dark:bg-[#111111] outline-none transition-colors appearance-none"
                >
                  <option value="Manager">Manager</option>
                  <option value="Staff">Staff</option>
                  <option value="Caissière">Caissière</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 font-['Inter']">Email</label>
                <input 
                  type="email" 
                  required
                  value={newMember.email}
                  onChange={e => setNewMember({...newMember, email: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-100 dark:border-[#2D2D2D] font-['Inter'] text-sm focus:border-[#E8181B] focus:bg-white dark:bg-[#1A1A1A] bg-gray-50 dark:bg-[#111111] outline-none transition-colors" 
                  placeholder="jean@restaurant.ci"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 font-['Inter']">Téléphone</label>
                <input 
                  type="tel" 
                  required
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
                  className="px-5 py-2.5 rounded-xl font-['Inter'] font-bold text-sm text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-[#2D2D2D] hover:bg-gray-200 dark:bg-[#1A1A1A] transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 px-5 py-2.5 bg-[#E8181B] text-white rounded-xl font-['Inter'] font-bold text-sm hover:bg-red-700 transition-colors shadow-sm"
                >
                  <Check size={16} />
                  {editingId ? "Enregistrer" : "Ajouter"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
