"use client";

import React, { useState, useEffect } from "react";
import { Map, Plus, CheckCircle2, Clock, Trash2, Edit3, Send, RefreshCw, Sparkles } from "lucide-react";
import { api } from "@/lib/api";

export default function RoadmapContent() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // New item form
  const [newTitle, setNewTitle] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newType, setNewType] = useState("Feature");
  const [newStatus, setNewStatus] = useState("Planifié");
  const [newDesc, setNewDesc] = useState("");

  const fetchRoadmap = async () => {
    setLoading(true);
    try {
      const data = await api.get<any[]>("/admin/roadmap");
      setItems(data);
    } catch (err) {
      console.error("Failed to load roadmap", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoadmap();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Terminé":
        return "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800";
      case "En cours":
        return "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400 border border-blue-300 dark:border-blue-800";
      default:
        return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 border border-gray-200 dark:border-gray-700";
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newDate) return;
    try {
      const created = await api.post<any>("/admin/roadmap", {
        title: newTitle,
        description: newDesc,
        status: newStatus,
        date: newDate,
        type: newType,
      });
      setItems([created, ...items]);
      setIsAdding(false);
      setNewTitle("");
      setNewDesc("");
      setNewDate("");
      setFeedback("Élément ajouté à la roadmap en base de données.");
      setTimeout(() => setFeedback(null), 4000);
    } catch (err: any) {
      alert(err.message || "Erreur lors de l'ajout.");
    }
  };

  const handleUpdateStatus = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === "Planifié" ? "En cours" : currentStatus === "En cours" ? "Terminé" : "Planifié";
    try {
      const updated = await api.patch<any>(`/admin/roadmap/${id}`, { status: nextStatus });
      setItems(items.map((i) => (i.id === id ? { ...i, status: updated.status } : i)));
    } catch (err: any) {
      alert(err.message || "Erreur lors du changement de statut.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Voulez-vous supprimer cet élément de la roadmap ?")) return;
    try {
      await api.delete(`/admin/roadmap/${id}`);
      setItems(items.filter((i) => i.id !== id));
      setFeedback("Élément supprimé de la roadmap.");
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: any) {
      alert(err.message || "Erreur lors de la suppression.");
    }
  };

  const handlePublishChangelog = async () => {
    setPublishing(true);
    setFeedback(null);
    try {
      const res = await api.post<any>("/admin/roadmap/publish", {});
      setFeedback(res.message || "Changelog publié avec succès !");
      fetchRoadmap();
      setTimeout(() => setFeedback(null), 5000);
    } catch (err: any) {
      setFeedback(err.message || "Erreur lors de la publication.");
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-barlow font-black text-3xl md:text-4xl uppercase tracking-tight text-gray-900 dark:text-white flex items-center gap-3">
            <Map className="text-[#E8181B]" size={36} />
            Roadmap & Changelog
          </h1>
          <p className="font-inter text-gray-500 dark:text-gray-400 mt-1">
            Pilotage des développements, fonctionnalités à venir et communication restaurants
          </p>
        </div>

        <div className="flex gap-3">
          <button 
            onClick={handlePublishChangelog}
            disabled={publishing}
            className="px-4 py-2.5 bg-white dark:bg-[#1A1A1A] text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-[#2D2D2D] rounded-xl font-bold text-xs hover:border-[#E8181B] transition-all flex items-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
          >
            {publishing ? <RefreshCw size={14} className="animate-spin" /> : <Send size={14} />}
            Publier Changelog & Notifier
          </button>
          <button 
            onClick={() => setIsAdding(true)}
            className="px-4 py-2.5 bg-[#E8181B] text-white rounded-xl font-bold text-xs hover:bg-[#c81418] transition-all flex items-center gap-1.5 cursor-pointer shadow-lg shadow-red-500/20"
          >
            <Plus size={16} /> Ajouter une fonctionnalité
          </button>
        </div>
      </div>

      {feedback && (
        <div className="p-4 rounded-2xl text-sm font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-200 flex justify-between items-center">
          <span>{feedback}</span>
          <button onClick={() => setFeedback(null)} className="font-bold ml-4 cursor-pointer">✕</button>
        </div>
      )}

      {/* Timeline items */}
      <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] p-6 sm:p-8">
        <div className="space-y-6">
          {items.map((item) => (
            <div key={item.id} className="p-5 rounded-2xl border border-gray-100 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleUpdateStatus(item.id, item.status)}
                    title="Cliquer pour changer le statut"
                    className={`px-3 py-1 text-xs font-bold rounded-full cursor-pointer ${getStatusColor(item.status)}`}
                  >
                    {item.status} ↺
                  </button>
                  <span className="text-xs font-bold text-[#E8181B] font-mono">{item.date}</span>
                  <span className="text-xs px-2.5 py-0.5 rounded-lg bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-semibold">
                    {item.type}
                  </span>
                  {item.isPublished && (
                    <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <Sparkles size={12} /> Diffusé aux restaurants
                    </span>
                  )}
                </div>

                <h3 className="font-bold text-lg text-gray-900 dark:text-white">{item.title}</h3>
                {item.description && (
                  <p className="text-sm text-gray-500 dark:text-gray-400">{item.description}</p>
                )}
              </div>

              <div className="flex items-center gap-2 self-end md:self-center">
                <button
                  onClick={() => handleDelete(item.id)}
                  className="p-2.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl transition-colors cursor-pointer"
                  title="Supprimer"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}

          {items.length === 0 && !loading && (
            <div className="text-center py-12 text-gray-500 text-sm">
              Aucun élément dans la roadmap.
            </div>
          )}
        </div>
      </div>

      {/* Modal Add Item */}
      {isAdding && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleAddItem}
            className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-2xl w-full max-w-md p-6 border border-gray-100 dark:border-[#2D2D2D] space-y-4"
          >
            <h3 className="font-barlow font-bold text-2xl text-gray-900 dark:text-white">
              Ajouter à la Roadmap
            </h3>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-700 dark:text-gray-300 mb-1">
                Titre de la fonctionnalité
              </label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Ex: Suivi livreur en temps réel"
                className="w-full px-4 py-2.5 border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white rounded-xl text-sm outline-none focus:border-[#E8181B]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-700 dark:text-gray-300 mb-1">
                Description / Portée
              </label>
              <textarea
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                rows={2}
                placeholder="Détails pour le changelog des restaurants..."
                className="w-full px-4 py-2.5 border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white rounded-xl text-sm outline-none focus:border-[#E8181B]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 dark:text-gray-300 mb-1">
                  Échéance / Trimestre
                </label>
                <input
                  type="text"
                  required
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  placeholder="Ex: Décembre 2026"
                  className="w-full px-4 py-2.5 border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white rounded-xl text-sm outline-none focus:border-[#E8181B]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 dark:text-gray-300 mb-1">
                  Type
                </label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white rounded-xl text-sm font-semibold outline-none focus:border-[#E8181B]"
                >
                  <option value="Feature">Feature</option>
                  <option value="Update">Update</option>
                  <option value="Design">Design</option>
                  <option value="Security">Security</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-4 py-2 bg-gray-100 dark:bg-[#2D2D2D] text-gray-700 dark:text-gray-300 rounded-xl text-sm font-semibold cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#E8181B] text-white rounded-xl text-sm font-bold cursor-pointer"
              >
                Enregistrer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
