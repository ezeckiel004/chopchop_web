"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Plus, Edit2, ToggleLeft, ToggleRight, Search, Trash2, X, AlertTriangle, Check, Info, QrCode, Download } from "lucide-react";
import { useAuthStore, API_URL } from "@/store/auth";

export default function MenuDashContent() {
  const [dishes, setDishes] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [currentDish, setCurrentDish] = useState<any>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryIcon, setNewCategoryIcon] = useState("🍽️");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const { accessToken } = useAuthStore();

  const fetchMenu = async () => {
    try {
      const [pRes, cRes] = await Promise.all([
        fetch(`${API_URL}/manager/products`, { headers: { 'Authorization': `Bearer ${accessToken}` } }),
        fetch(`${API_URL}/manager/categories`, { headers: { 'Authorization': `Bearer ${accessToken}` } })
      ]);
      if (pRes.ok) {
         const pData = await pRes.json();
         setDishes(pData.map((p: any) => ({
           id: p.id,
           name: p.name,
           description: p.description || "",
           category: p.category?.name || "Sans catégorie",
           categoryId: p.categoryId,
           price: Number(p.basePrice),
           image: p.imageUrl || "/food_plate1_1783116969107.jpg",
           active: p.isActive,
           stock: p.stockQuantity || 10
         })));
      }
      if (cRes.ok) setCategories(await cRes.json());
    } catch (error) { console.error(error); }
  };

  useEffect(() => {
    if (accessToken) fetchMenu();
  }, [accessToken]);

  const toggleActive = async (id: string) => {
    const dish = dishes.find(d => d.id === id);
    if (!dish) return;
    try {
      await fetch(`${API_URL}/manager/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${accessToken}` },
        body: JSON.stringify({ isActive: !dish.active })
      });
      fetchMenu();
    } catch (e) {}
  };

  const handleDelete = async (id: string) => {
    try {
      await fetch(`${API_URL}/manager/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
      setDeleteConfirm(null);
      fetchMenu();
    } catch (e) {}
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch(`${API_URL}/manager/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${accessToken}` },
        body: JSON.stringify({ name: newCategoryName, icon: newCategoryIcon })
      });
      setIsCategoryModalOpen(false);
      setNewCategoryName("");
      fetchMenu();
    } catch (e) {}
  };

  const handleSaveDish = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let uploadedUrls: string[] = currentDish?.images || [];
      
      if (selectedFiles.length > 0) {
        if (selectedFiles.length < 2) {
           alert("Veuillez ajouter au moins deux photos pour le produit.");
           return;
        }
        const uploadPromises = selectedFiles.map(file => {
          const fd = new FormData();
          fd.append('file', file);
          return fetch(`${API_URL}/upload`, { method: 'POST', body: fd }).then(res => res.json());
        });
        const uploadResults = await Promise.all(uploadPromises);
        uploadedUrls = uploadResults.map(r => r.url);
      }

      const payload = {
        name: currentDish?.name,
        description: currentDish?.description || "",
        categoryId: currentDish?.categoryId || (categories.length > 0 ? categories[0].id : null),
        basePrice: currentDish?.price,
        stockQuantity: currentDish?.stock,
        isActive: true,
        imageUrl: uploadedUrls.length > 0 ? uploadedUrls[0] : (currentDish?.image || "/food_plate1_1783116969107.jpg"),
        images: uploadedUrls
      };

      const url = modalMode === "add" ? `${API_URL}/manager/products` : `${API_URL}/manager/products/${currentDish.id}`;
      const method = modalMode === "add" ? 'POST' : 'PUT';

      await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${accessToken}` },
        body: JSON.stringify(payload)
      });
      
      setIsModalOpen(false);
      setSelectedFiles([]);
      fetchMenu();
    } catch (e) {}
  };

  const openAddModal = () => {
    setModalMode("add");
    setCurrentDish({ id: "", name: "", description: "", categoryId: "", price: 0, image: "", active: true, stock: 0 });
    setIsModalOpen(true);
  };

  const openEditModal = (dish: any) => {
    setModalMode("edit");
    setCurrentDish(dish);
    setIsModalOpen(true);
  };

  const filtered = dishes.filter((d) => d.name.toLowerCase().includes(search.toLowerCase()));

  const activeCount = dishes.filter((d) => d.active).length;
  const inactiveCount = dishes.length - activeCount;

  return (
    <div className="p-6 md:p-8 min-h-screen bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white font-sans">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between md:items-end gap-6 mb-8 bg-white dark:bg-[#1A1A1A] p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D]">
          <div>
            <h1 className="font-extrabold text-3xl md:text-4xl uppercase text-gray-900 dark:text-white tracking-tight font-['Barlow_Condensed',_sans-serif] leading-none mb-2">
              Gestion du Menu
            </h1>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5 text-sm font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                {activeCount} actifs
              </span>
              <span className="flex items-center gap-1.5 text-sm font-semibold text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-[#2D2D2D] px-2.5 py-1 rounded-full border border-gray-200 dark:border-[#2D2D2D]">
                <div className="w-2 h-2 rounded-full bg-gray-400"></div>
                {inactiveCount} inactifs
              </span>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <button
              onClick={() => setIsCategoryModalOpen(true)}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-white dark:bg-[#111111] border-2 border-gray-200 dark:border-[#2D2D2D] text-gray-700 dark:text-gray-300 rounded-xl font-bold text-sm hover:bg-gray-50 dark:hover:bg-[#1A1A1A] transition-colors focus:outline-none focus:ring-2 focus:ring-gray-200"
            >
              <Plus size={18} strokeWidth={2.5} />
              Catégorie
            </button>
            <button
              onClick={() => setIsQrModalOpen(true)}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-white dark:bg-[#111111] border-2 border-gray-200 dark:border-[#2D2D2D] text-gray-700 dark:text-gray-300 rounded-xl font-bold text-sm hover:bg-gray-50 dark:hover:bg-[#1A1A1A] transition-colors focus:outline-none focus:ring-2 focus:ring-gray-200"
            >
              <QrCode size={18} strokeWidth={2.5} />
              QR Code
            </button>
            <button
              onClick={openAddModal}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-xl font-bold text-sm shadow-lg shadow-red-500/30 hover:shadow-xl hover:shadow-red-500/40 hover:-translate-y-0.5 transition-all focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
            >
              <Plus size={18} strokeWidth={2.5} />
              Plat
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-8 max-w-md">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher un plat..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-full border-2 border-gray-200 dark:border-[#2D2D2D]/60 bg-white dark:bg-[#1A1A1A] text-sm font-medium focus:outline-none focus:border-red-500 focus:ring-4 focus:ring-red-500/10 transition-all shadow-sm"
          />
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((dish) => (
            <div
              key={dish.id}
              className={`bg-white dark:bg-[#1A1A1A] rounded-2xl overflow-hidden shadow-sm border-2 transition-all duration-300 group hover:shadow-xl hover:-translate-y-1 ${
                dish.active ? "border-transparent hover:border-red-500/20" : "border-gray-200 dark:border-[#2D2D2D] opacity-75 grayscale-[0.3]"
              }`}
            >
              {/* Image Container */}
              <div className="relative h-48 overflow-hidden bg-gray-100 dark:bg-[#2D2D2D]">
                <Image src={dish.image} alt={dish.name} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                
                {/* Overlays */}
                {!dish.active && (
                  <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-[2px] flex items-center justify-center z-10">
                    <span className="bg-gray-900/80 text-white px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg border border-gray-700">
                      Désactivé
                    </span>
                  </div>
                )}
                
                <div className="absolute top-3 right-3 z-20">
                  <span
                    className={`text-xs font-bold px-3 py-1.5 rounded-full shadow-sm backdrop-blur-md border ${
                      dish.stock > 10 
                        ? "bg-emerald-500/90 text-white border-emerald-400" 
                        : dish.stock > 0 
                        ? "bg-amber-500/90 text-white border-amber-400" 
                        : "bg-red-500/90 text-white border-red-400"
                    }`}
                  >
                    Stock: {dish.stock}
                  </span>
                </div>
              </div>

              {/* Info Container */}
              <div className="p-5">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-extrabold text-xl text-gray-900 dark:text-white leading-tight font-['Barlow_Condensed',_sans-serif] truncate pr-2">
                    {dish.name}
                  </h3>
                </div>
                
                <span className="inline-block text-xs font-bold text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-[#2D2D2D] px-2.5 py-1 rounded-md uppercase tracking-wide mb-4 border border-gray-200 dark:border-[#2D2D2D]">
                  {dish.category}
                </span>
                
                <div className="flex justify-between items-end mt-2 pt-4 border-t border-gray-100 dark:border-[#2D2D2D]">
                  <div className="flex items-baseline gap-1">
                    <span className="font-extrabold text-2xl text-red-600 font-['Barlow_Condensed',_sans-serif]">
                      {dish.price.toLocaleString("fr-FR")}
                    </span>
                    <span className="text-sm font-bold text-red-400">F</span>
                  </div>
                  
                  <div className="flex items-center gap-1.5 bg-gray-50 dark:bg-[#111111] p-1 rounded-xl border border-gray-100 dark:border-[#2D2D2D]">
                    <button
                      onClick={() => openEditModal(dish)}
                      className="w-9 h-9 rounded-lg bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#2D2D2D] flex items-center justify-center text-gray-600 dark:text-gray-400 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-colors shadow-sm focus:outline-none"
                      title="Modifier"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => toggleActive(dish.id)}
                      className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors shadow-sm focus:outline-none ${
                        dish.active 
                          ? "bg-white dark:bg-[#1A1A1A] border-emerald-200 text-emerald-600 hover:bg-emerald-50" 
                          : "bg-gray-100 dark:bg-[#2D2D2D] border-gray-200 dark:border-[#2D2D2D] text-gray-400 hover:bg-gray-200 dark:bg-[#1A1A1A] hover:text-gray-600 dark:text-gray-400"
                      }`}
                      title={dish.active ? "Désactiver" : "Activer"}
                    >
                      {dish.active ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                    </button>
                    <button
                      onClick={() => setDeleteConfirm(dish.id)}
                      className="w-9 h-9 rounded-lg bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#2D2D2D] flex items-center justify-center text-gray-400 hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-colors shadow-sm focus:outline-none"
                      title="Supprimer"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl w-full max-w-sm p-6 shadow-2xl animate-in zoom-in-95 duration-200 text-center">
            <div className="w-16 h-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle size={32} />
            </div>
            <h3 className="font-bold text-xl text-gray-900 dark:text-white mb-2">Supprimer ce plat ?</h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
              Êtes-vous sûr de vouloir supprimer ce plat du menu ? Cette action est irréversible.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-3 rounded-xl bg-gray-100 dark:bg-[#2D2D2D] text-gray-700 dark:text-gray-300 font-bold hover:bg-gray-200 dark:bg-[#1A1A1A] transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 py-3 rounded-xl bg-red-600 text-white font-bold hover:bg-red-700 transition-colors shadow-lg shadow-red-500/30"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-200 my-8">
            <div className="p-6 border-b border-gray-100 dark:border-[#2D2D2D] flex justify-between items-center bg-gray-50 dark:bg-[#111111]/50 rounded-t-2xl">
              <h3 className="font-extrabold text-2xl text-gray-900 dark:text-white font-['Barlow_Condensed',_sans-serif] uppercase">
                {modalMode === "add" ? "Ajouter un plat" : "Modifier le plat"}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#2D2D2D] text-gray-500 dark:text-gray-400 rounded-full hover:bg-gray-100 dark:bg-[#2D2D2D] transition-colors">
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleSaveDish} className="p-6">
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">Nom du plat</label>
                  <input
                    type="text"
                    required
                    value={currentDish?.name || ""}
                    onChange={(e) => setCurrentDish((prev: any) => prev ? { ...prev, name: e.target.value } : null)}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white focus:bg-white dark:bg-[#1A1A1A] focus:border-red-500 focus:ring-4 focus:ring-red-500/10 transition-all outline-none"
                    placeholder="Ex: Burger Maison"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">Description</label>
                  <textarea
                    rows={3}
                    value={currentDish?.description || ""}
                    onChange={(e) => setCurrentDish((prev: any) => prev ? { ...prev, description: e.target.value } : null)}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white focus:bg-white dark:bg-[#1A1A1A] focus:border-red-500 focus:ring-4 focus:ring-red-500/10 transition-all outline-none resize-none"
                    placeholder="Décrivez ce plat : ingrédients, goût, spécialités..."
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">Prix (FCFA)</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={currentDish?.price || ""}
                      onChange={(e) => setCurrentDish((prev: any) => prev ? { ...prev, price: parseInt(e.target.value) || 0 } : null)}
                      className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white focus:bg-white dark:bg-[#1A1A1A] focus:border-red-500 focus:ring-4 focus:ring-red-500/10 transition-all outline-none"
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">Stock</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={currentDish?.stock || ""}
                      onChange={(e) => setCurrentDish((prev: any) => prev ? { ...prev, stock: parseInt(e.target.value) || 0 } : null)}
                      className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white focus:bg-white dark:bg-[#1A1A1A] focus:border-red-500 focus:ring-4 focus:ring-red-500/10 transition-all outline-none"
                      placeholder="0"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">Catégorie</label>
                  <select
                    value={currentDish?.categoryId || ""}
                    onChange={(e) => setCurrentDish((prev: any) => prev ? { ...prev, categoryId: e.target.value } : null)}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white focus:bg-white dark:bg-[#1A1A1A] focus:border-red-500 focus:ring-4 focus:ring-red-500/10 transition-all outline-none appearance-none"
                  >
                    <option value="">Sélectionner une catégorie</option>
                    {categories.map((c: any) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                
                <div className="bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 p-4 rounded-xl border border-blue-100 dark:border-blue-900/50 flex gap-3 items-start">
                  <Info size={20} className="shrink-0 mt-0.5 text-blue-600 dark:text-blue-400" />
                  <div className="w-full">
                    <p className="text-sm font-medium mb-2">Veuillez uploader au moins deux (2) photos de ce produit.</p>
                    <input 
                      type="file" 
                      multiple 
                      accept="image/*"
                      onChange={(e) => setSelectedFiles(Array.from(e.target.files || []))}
                      className="w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-100 file:text-blue-700 hover:file:bg-blue-200 dark:file:bg-blue-900/40 dark:file:text-blue-300 dark:hover:file:bg-blue-900/60"
                    />
                    {selectedFiles.length > 0 && <p className="text-xs mt-2 text-blue-600 dark:text-blue-400">{selectedFiles.length} fichier(s) sélectionné(s)</p>}
                  </div>
                </div>
              </div>
              
              <div className="mt-8 pt-6 border-t border-gray-100 dark:border-[#2D2D2D] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-3 rounded-xl font-bold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:bg-[#2D2D2D] transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-red-600 to-orange-500 text-white font-bold hover:shadow-lg hover:shadow-red-500/30 hover:-translate-y-0.5 transition-all flex items-center gap-2"
                >
                  <Check size={18} strokeWidth={2.5} />
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Category Modal */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl w-full max-w-sm shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-gray-100 dark:border-[#2D2D2D] flex justify-between items-center bg-gray-50 dark:bg-[#111111]/50 rounded-t-2xl">
              <h3 className="font-extrabold text-xl text-gray-900 dark:text-white uppercase font-['Barlow_Condensed',_sans-serif]">Nouvelle Catégorie</h3>
              <button onClick={() => setIsCategoryModalOpen(false)} className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#2D2D2D] rounded-full transition-colors">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveCategory} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">Nom de la catégorie</label>
                <input
                  type="text"
                  required
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white focus:bg-white dark:focus:bg-[#1A1A1A] focus:border-red-500 focus:ring-4 focus:ring-red-500/10 transition-all outline-none"
                  placeholder="Ex: Pizzas"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">Emoji (Icône)</label>
                <input
                  type="text"
                  value={newCategoryIcon}
                  onChange={(e) => setNewCategoryIcon(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white focus:bg-white dark:focus:bg-[#1A1A1A] focus:border-red-500 focus:ring-4 focus:ring-red-500/10 transition-all outline-none text-2xl"
                  placeholder="🍕"
                />
              </div>
              <div className="flex gap-3 pt-4 border-t border-gray-100 dark:border-[#2D2D2D] mt-6">
                <button type="button" onClick={() => setIsCategoryModalOpen(false)} className="flex-1 py-3 rounded-xl font-bold bg-gray-100 dark:bg-[#2D2D2D] text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">Annuler</button>
                <button type="submit" className="flex-1 py-3 rounded-xl bg-gradient-to-r from-red-600 to-orange-500 text-white font-bold shadow-lg shadow-red-500/30 hover:shadow-xl hover:shadow-red-500/40 hover:-translate-y-0.5 transition-all">Ajouter</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {isQrModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#1A1A1A] rounded-3xl w-full max-w-sm p-8 shadow-2xl relative border border-gray-100 dark:border-[#2D2D2D]">
            <button onClick={() => setIsQrModalOpen(false)} className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-700 dark:hover:text-white bg-gray-50 dark:bg-[#111111] rounded-full transition-colors">
              <X size={20} />
            </button>
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-red-200 dark:border-red-800">
                <QrCode className="text-[#E8181B]" size={32} />
              </div>
              <h2 className="text-2xl font-black font-['Barlow_Condensed',_sans-serif] uppercase mb-2 text-gray-900 dark:text-white">QR Code Table</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">
                Imprimez ce QR Code pour le placer sur vos tables. Les clients pourront scanner pour voir votre menu interactif et commander.
              </p>
              
              <div className="bg-gray-50 dark:bg-[#111111] p-6 rounded-2xl border border-gray-200 dark:border-[#2D2D2D] mb-8 flex items-center justify-center relative group overflow-hidden">
                <QrCode size={200} className="text-gray-900 dark:text-white" strokeWidth={1} />
                <div className="absolute inset-0 bg-white/80 dark:bg-black/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                  <span className="font-bold text-[#E8181B] flex items-center gap-2">
                    <QrCode size={20} /> Aperçu en direct
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setIsQrModalOpen(false)}
                  className="flex-1 py-3 text-gray-700 dark:text-gray-300 font-semibold text-sm bg-gray-100 dark:bg-[#2D2D2D] rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                >
                  Fermer
                </button>
                <button
                  className="flex-1 py-3 text-white font-bold text-sm bg-gradient-to-r from-red-600 to-orange-500 rounded-xl shadow-lg shadow-red-500/20 hover:shadow-red-500/40 transition-all flex items-center justify-center gap-2"
                  onClick={() => alert("Génération du PDF en cours...")}
                >
                  <Download size={18} />
                  Télécharger
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
