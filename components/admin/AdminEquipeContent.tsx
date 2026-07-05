"use client";

import { useState, useEffect } from "react";
import { Users, Plus, Edit2, Trash2, Mail, Shield, Check, X } from "lucide-react";
import Image from "next/image";
import { useAuthStore, API_URL } from "@/store/auth";

export default function AdminEquipeContent() {
  const [admins, setAdmins] = useState<any[]>([]);
  const { accessToken } = useAuthStore();
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch(`${API_URL}/admin/users`, {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          // Keep only admin or platform staff (like SUPERADMIN or MANAGER)
          // For now let's map all users for the dashboard
          const mapped = data.map((u: any) => ({
            id: u.id,
            name: `${u.firstName} ${u.lastName}`,
            role: u.role,
            email: u.email || 'N/A',
            status: u.status === 'ACTIVE' ? 'active' : 'offline',
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.firstName}`
          }));
          setAdmins(mapped);
        }
      } catch (error) {
        console.error("Failed to fetch users", error);
      }
    };
    if (accessToken) {
      fetchUsers();
    }
  }, [accessToken]);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer DÉFINITIVEMENT cet utilisateur et tous ses restaurants ?")) {
      return;
    }
    
    try {
      const res = await fetch(`${API_URL}/admin/users/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      if (res.ok) {
        setAdmins(admins.filter(a => a.id !== id));
      } else {
        alert("Une erreur est survenue lors de la suppression.");
      }
    } catch (error) {
      console.error("Failed to delete user", error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="font-barlow font-black text-3xl md:text-4xl uppercase tracking-tight text-gray-900 dark:text-white">
            Utilisateurs & Équipe
          </h1>
          <p className="font-inter text-gray-500 dark:text-gray-400 mt-1">Gérez les accès de tous les utilisateurs de la plateforme</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-br from-[#E8181B] to-[#FF6B35] text-white rounded-xl shadow-lg shadow-[#E8181B]/30 hover:shadow-[#E8181B]/50 hover:-translate-y-0.5 transition-all duration-300 font-inter font-bold"
        >
          <Plus size={20} />
          <span>Ajouter un membre</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {admins.map((member) => (
          <div key={member.id} className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-[#2D2D2D]/50 hover:shadow-xl hover:border-[#E8181B]/30 transition-all duration-300 group">
            <div className="flex items-start gap-4 mb-4">
              <div className="relative w-16 h-16 rounded-full overflow-hidden border-2 border-gray-100 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] shrink-0">
                <Image src={member.avatar} alt={member.name} fill className="object-cover" unoptimized />
                <div className={`absolute bottom-0 right-0 w-4 h-4 rounded-full border-2 border-white dark:border-[#2D2D2D] ${member.status === 'active' ? 'bg-emerald-500' : 'bg-gray-400'}`}></div>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-inter font-bold text-lg text-gray-900 dark:text-white truncate">{member.name}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <Shield size={14} className="text-[#E8181B]" />
                  <span className="text-xs font-semibold text-[#E8181B] bg-[#E8181B]/10 px-2 py-0.5 rounded-full">
                    {member.role}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-6 font-inter bg-gray-50 dark:bg-[#111111]/50 p-3 rounded-xl border border-gray-100 dark:border-[#2D2D2D]/50">
              <Mail size={16} className="shrink-0" />
              <span className="truncate">{member.email}</span>
            </div>
            
            <div className="flex justify-between items-center pt-4 border-t border-gray-100 dark:border-[#2D2D2D]/50">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400">
                <div className={`w-2 h-2 rounded-full ${member.status === 'active' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-gray-400'}`} />
                {member.status === 'active' ? 'Actif' : 'Hors ligne'}
              </span>
              <div className="flex gap-2">
                <button className="p-2 rounded-lg bg-gray-50 dark:bg-[#2D2D2D] text-gray-500 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  <Edit2 size={16} />
                </button>
                <button 
                  onClick={() => handleDelete(member.id)}
                  className="p-2 rounded-lg bg-gray-50 dark:bg-[#2D2D2D] text-gray-500 dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-900/30 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1A1A1A] rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200 border border-gray-100 dark:border-[#2D2D2D]">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-[#2D2D2D] flex justify-between items-center bg-gray-50 dark:bg-[#111111]/50 dark:bg-[#111111]/50">
              <h3 className="font-barlow font-bold text-2xl text-gray-900 dark:text-white">Nouveau Membre</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-gray-400 hover:text-gray-700 dark:hover:text-white bg-white dark:bg-[#1A1A1A] rounded-full shadow-sm transition-colors border border-gray-100 dark:border-[#2D2D2D]">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-5 font-inter">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Nom complet</label>
                <input type="text" className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-[#111111] border border-gray-200 dark:border-[#2D2D2D] focus:ring-2 focus:ring-[#E8181B]/50 focus:border-[#E8181B] outline-none transition-all dark:text-white" placeholder="Ex: John Doe" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Adresse Email</label>
                <input type="email" className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-[#111111] border border-gray-200 dark:border-[#2D2D2D] focus:ring-2 focus:ring-[#E8181B]/50 focus:border-[#E8181B] outline-none transition-all dark:text-white" placeholder="john@chopchop.africa" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Rôle</label>
                <select className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-[#111111] border border-gray-200 dark:border-[#2D2D2D] focus:ring-2 focus:ring-[#E8181B]/50 focus:border-[#E8181B] outline-none transition-all dark:text-white">
                  <option>Support Client</option>
                  <option>Commercial</option>
                  <option>Super Admin</option>
                </select>
              </div>
            </div>
            <div className="p-6 border-t border-gray-100 dark:border-[#2D2D2D] flex justify-end gap-3 bg-gray-50 dark:bg-[#111111]/50 dark:bg-[#111111]/50">
              <button onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">Annuler</button>
              <button onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl font-semibold bg-[#E8181B] text-white hover:bg-red-700 shadow-lg shadow-[#E8181B]/30 transition-all flex items-center gap-2">
                <Check size={18} /> Confirmer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
