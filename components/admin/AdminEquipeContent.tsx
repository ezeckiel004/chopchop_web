"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Users,
  Search,
  Trash2,
  Mail,
  Shield,
  Phone,
  Store,
  Calendar,
  AlertTriangle,
  X,
  UserCheck,
  Building2,
  CheckCircle2,
} from "lucide-react";
import { api } from "@/lib/api";

interface RestaurantOwned {
  id: string;
  name: string;
  slug: string;
  status: string;
}

interface UserItem {
  id: string;
  firstName: string;
  lastName: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  status: string;
  createdAt: string;
  restaurantsOwned?: RestaurantOwned[];
}

export default function AdminEquipeContent() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [userToDelete, setUserToDelete] = useState<UserItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const data = await api.get<any[]>("/admin/users");
      const mapped = data.map((u: any) => ({
        id: u.id,
        firstName: u.firstName || "",
        lastName: u.lastName || "",
        name: `${u.firstName || ""} ${u.lastName || ""}`.trim() || "Sans nom",
        email: u.email || "N/A",
        phone: u.phone || "N/A",
        role: u.role || "CLIENT",
        status: u.status || "ACTIVE",
        createdAt: u.createdAt,
        restaurantsOwned: u.restaurantsOwned || [],
      }));
      setUsers(mapped);
    } catch (error) {
      console.error("Échec de la récupération des utilisateurs", error);
      setErrorMessage("Impossible de charger la liste des utilisateurs.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const confirmDeleteUser = async () => {
    if (!userToDelete) return;
    setIsDeleting(true);
    setErrorMessage(null);

    try {
      await api.delete(`/admin/users/${userToDelete.id}`);
      setUsers((prev) => prev.filter((u) => u.id !== userToDelete.id));
      setSuccessMessage(
        `Le compte de ${userToDelete.name} et toutes ses données associées ont été définitivement supprimés.`
      );
      setUserToDelete(null);
      setTimeout(() => setSuccessMessage(null), 5000);
    } catch (error: any) {
      console.error("Erreur lors de la suppression de l'utilisateur", error);
      setErrorMessage(
        error.message ||
          "Une erreur est survenue lors de la suppression définitive du compte."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const q = search.toLowerCase();
      const matchSearch =
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.phone.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q) ||
        (u.restaurantsOwned &&
          u.restaurantsOwned.some((r) => r.name.toLowerCase().includes(q)));

      const matchRole = roleFilter === "ALL" || u.role === roleFilter;

      return matchSearch && matchRole;
    });
  }, [users, search, roleFilter]);

  const stats = useMemo(() => {
    return {
      total: users.length,
      managers: users.filter((u) => u.role === "MANAGER").length,
      clients: users.filter((u) => u.role === "CLIENT").length,
      staff: users.filter((u) => u.role === "STAFF").length,
      admins: users.filter((u) => u.role === "SUPERADMIN").length,
    };
  }, [users]);

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "SUPERADMIN":
        return "bg-purple-100 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800";
      case "MANAGER":
        return "bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800";
      case "CLIENT":
        return "bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800";
      case "STAFF":
        return "bg-blue-100 dark:bg-blue-950/50 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800";
      default:
        return "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200";
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Messages */}
      {successMessage && (
        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 px-4 py-3 rounded-2xl flex items-center justify-between shadow-sm animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={20} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
            <p className="text-sm font-semibold">{successMessage}</p>
          </div>
          <button onClick={() => setSuccessMessage(null)} className="p-1 hover:bg-emerald-100 dark:hover:bg-emerald-900 rounded-lg">
            <X size={16} />
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 px-4 py-3 rounded-2xl flex items-center justify-between shadow-sm animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <AlertTriangle size={20} className="shrink-0 text-red-600 dark:text-red-400" />
            <p className="text-sm font-semibold">{errorMessage}</p>
          </div>
          <button onClick={() => setErrorMessage(null)} className="p-1 hover:bg-red-100 dark:hover:bg-red-900 rounded-lg">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-barlow font-black text-3xl md:text-4xl uppercase tracking-tight text-gray-900 dark:text-white">
            Gestion des Utilisateurs
          </h1>
          <p className="font-inter text-gray-500 dark:text-gray-400 mt-1">
            Gérez tous les comptes enregistrés sur ChopChop et supprimez définitivement les comptes indésirables.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#1A1A1A] p-4 rounded-2xl border border-gray-100 dark:border-[#2D2D2D]/60 shadow-sm">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Comptes</p>
          <p className="text-2xl font-bold font-barlow text-gray-900 dark:text-white mt-1">{stats.total}</p>
        </div>
        <div className="bg-white dark:bg-[#1A1A1A] p-4 rounded-2xl border border-gray-100 dark:border-[#2D2D2D]/60 shadow-sm">
          <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider">Gérants (Restos)</p>
          <p className="text-2xl font-bold font-barlow text-gray-900 dark:text-white mt-1">{stats.managers}</p>
        </div>
        <div className="bg-white dark:bg-[#1A1A1A] p-4 rounded-2xl border border-gray-100 dark:border-[#2D2D2D]/60 shadow-sm">
          <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Clients</p>
          <p className="text-2xl font-bold font-barlow text-gray-900 dark:text-white mt-1">{stats.clients}</p>
        </div>
        <div className="bg-white dark:bg-[#1A1A1A] p-4 rounded-2xl border border-gray-100 dark:border-[#2D2D2D]/60 shadow-sm">
          <p className="text-xs font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-wider">Admins & Staff</p>
          <p className="text-2xl font-bold font-barlow text-gray-900 dark:text-white mt-1">{stats.admins + stats.staff}</p>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-4 sm:p-6 border border-gray-100 dark:border-[#2D2D2D]/60 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center">
          <div className="relative flex-1 max-w-md">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par nom, email, téléphone, restaurant..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] focus:outline-none focus:ring-2 focus:ring-chopchop-red/20 focus:border-chopchop-red text-sm dark:text-white transition-all"
            />
          </div>

          {/* Role Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {[
              { id: "ALL", label: "Tous", count: stats.total },
              { id: "MANAGER", label: "Gérants", count: stats.managers },
              { id: "CLIENT", label: "Clients", count: stats.clients },
              { id: "STAFF", label: "Staff", count: stats.staff },
              { id: "SUPERADMIN", label: "SuperAdmins", count: stats.admins },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setRoleFilter(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  roleFilter === tab.id
                    ? "bg-chopchop-red text-white shadow-sm"
                    : "bg-gray-100 dark:bg-[#2D2D2D] text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#383838]"
                }`}
              >
                {tab.label}
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                    roleFilter === tab.id
                      ? "bg-white/20 text-white"
                      : "bg-gray-200 dark:bg-[#1E1E1E] text-gray-600 dark:text-gray-400"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Users Table */}
        <div className="overflow-x-auto rounded-xl border border-gray-100 dark:border-[#2D2D2D]/60">
          <table className="w-full text-left text-sm font-inter">
            <thead className="bg-gray-50 dark:bg-[#111111] text-xs uppercase font-semibold text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-[#2D2D2D]/60">
              <tr>
                <th className="px-4 py-3.5">Utilisateur</th>
                <th className="px-4 py-3.5">Rôle</th>
                <th className="px-4 py-3.5">Contact</th>
                <th className="px-4 py-3.5">Restaurant(s)</th>
                <th className="px-4 py-3.5">Date Inscription</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-[#2D2D2D]/60">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-gray-400">
                    Chargement des utilisateurs...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-gray-400">
                    Aucun utilisateur trouvé.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="hover:bg-gray-50/70 dark:hover:bg-[#222222]/50 transition-colors"
                  >
                    {/* User info */}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-amber-500 text-white font-bold flex items-center justify-center text-sm uppercase shrink-0 shadow-sm">
                          {user.firstName ? user.firstName[0] : "U"}
                          {user.lastName ? user.lastName[0] : ""}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 dark:text-white truncate">
                            {user.name}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Role */}
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${getRoleBadge(
                          user.role
                        )}`}
                      >
                        <Shield size={12} />
                        {user.role}
                      </span>
                    </td>

                    {/* Contact */}
                    <td className="px-4 py-3.5">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-300">
                          <Phone size={12} className="text-gray-400 shrink-0" />
                          <span>{user.phone}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                          <Mail size={12} className="text-gray-400 shrink-0" />
                          <span className="truncate max-w-[180px]">{user.email}</span>
                        </div>
                      </div>
                    </td>

                    {/* Restaurants */}
                    <td className="px-4 py-3.5">
                      {user.restaurantsOwned && user.restaurantsOwned.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {user.restaurantsOwned.map((resto) => (
                            <span
                              key={resto.id}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-red-50 dark:bg-red-950/30 text-chopchop-red text-xs font-semibold border border-red-200 dark:border-red-900/40"
                            >
                              <Store size={12} />
                              <span className="truncate max-w-[140px]">{resto.name}</span>
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">Aucun</span>
                      )}
                    </td>

                    {/* Created at */}
                    <td className="px-4 py-3.5 text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString("fr-FR") : "-"}
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <button
                        onClick={() => setUserToDelete(user)}
                        title="Supprimer définitivement le compte"
                        className="p-2 rounded-xl text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 border border-transparent hover:border-red-200 dark:hover:border-red-900/40 transition-all duration-200 inline-flex items-center gap-1 text-xs font-semibold"
                      >
                        <Trash2 size={16} />
                        <span className="hidden sm:inline">Supprimer</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Confirmation de Suppression Définitive */}
      {userToDelete && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1A1A1A] rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-red-100 dark:border-red-950 animate-in fade-in zoom-in duration-200">
            {/* Header */}
            <div className="p-6 bg-red-50 dark:bg-red-950/30 border-b border-red-100 dark:border-red-900/40 flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                <AlertTriangle size={24} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-barlow font-bold text-2xl text-gray-900 dark:text-white">
                  Suppression Définitive de Compte
                </h3>
                <p className="text-xs text-red-600 dark:text-red-400 mt-1 font-semibold uppercase tracking-wider">
                  Action Irréversible
                </p>
              </div>
              <button
                onClick={() => setUserToDelete(null)}
                disabled={isDeleting}
                className="p-2 text-gray-400 hover:text-gray-700 dark:hover:text-white rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4 font-inter text-sm">
              <p className="text-gray-700 dark:text-gray-300">
                Êtes-vous absolument sûr de vouloir supprimer définitivement le compte de :
              </p>

              {/* Target user recap box */}
              <div className="p-4 rounded-2xl bg-gray-50 dark:bg-[#111111] border border-gray-200 dark:border-[#2D2D2D] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gray-900 dark:text-white text-base">
                    {userToDelete.name}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-bold border ${getRoleBadge(
                      userToDelete.role
                    )}`}
                  >
                    {userToDelete.role}
                  </span>
                </div>
                <p className="text-xs text-gray-500">Email : {userToDelete.email}</p>
                <p className="text-xs text-gray-500">Téléphone : {userToDelete.phone}</p>

                {userToDelete.restaurantsOwned && userToDelete.restaurantsOwned.length > 0 && (
                  <div className="pt-2 border-t border-gray-200 dark:border-[#2D2D2D] mt-2">
                    <p className="text-xs font-semibold text-red-600 dark:text-red-400 mb-1 flex items-center gap-1">
                      <Building2 size={13} />
                      Restaurants associés qui seront également détruits :
                    </p>
                    <ul className="list-disc list-inside text-xs text-gray-600 dark:text-gray-400 space-y-0.5">
                      {userToDelete.restaurantsOwned.map((r) => (
                        <li key={r.id}>
                          <span className="font-semibold text-gray-800 dark:text-gray-200">{r.name}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Consequence warning */}
              <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-700 dark:text-red-300 space-y-1">
                <p className="font-bold">⚠️ Conséquences de cette action :</p>
                <ul className="list-disc list-inside space-y-0.5 pl-1 opacity-90">
                  <li>Suppression irréversible du profil utilisateur et de ses accès.</li>
                  <li>Suppression de tous les restaurants, menus, produits et photos associés.</li>
                  <li>Suppression de l'historique des commandes, avis clients et tokens.</li>
                </ul>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="p-6 border-t border-gray-100 dark:border-[#2D2D2D] flex justify-end gap-3 bg-gray-50/50 dark:bg-[#111111]/50">
              <button
                type="button"
                onClick={() => setUserToDelete(null)}
                disabled={isDeleting}
                className="px-5 py-2.5 rounded-xl font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#2D2D2D] transition-colors"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={confirmDeleteUser}
                disabled={isDeleting}
                className="px-5 py-2.5 rounded-xl font-bold bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-600/30 transition-all flex items-center gap-2"
              >
                {isDeleting ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Suppression en cours...
                  </span>
                ) : (
                  <>
                    <Trash2 size={16} />
                    Supprimer définitivement
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
