"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import {
  Plus, Edit2, ToggleLeft, ToggleRight, Search, Trash2, X,
  AlertTriangle, Check, Info, QrCode, Download, Star, MessageSquare,
  ShoppingBag, TrendingUp, Package, ChevronLeft, ChevronRight, Eye, Printer
} from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import { useAuthStore } from "@/store/auth";
import { api } from "@/lib/api";

// ─── Product Detail Panel ──────────────────────────────────────────────────────
function ProductDetailPanel({
  dish,
  onClose,
  onEdit,
  onToggle,
  onDelete,
}: {
  dish: any;
  onClose: () => void;
  onEdit: (dish: any) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const [reviews, setReviews] = useState<any[]>(dish.reviews || []);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [activeImg, setActiveImg] = useState(0);

  const images = dish.images?.length > 0 ? dish.images : dish.image ? [dish.image] : [];

  const avgRating = reviews.length > 0
    ? (reviews.reduce((s: number, r: any) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  const totalSold = dish.orderItems?.reduce((s: number, oi: any) => s + (oi.quantity || 0), 0) || 0;

  // Star distribution
  const starDist = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter((r: any) => r.rating === star).length,
    pct: reviews.length > 0
      ? Math.round((reviews.filter((r: any) => r.rating === star).length / reviews.length) * 100)
      : 0
  }));

  useEffect(() => {
    // Lock scroll
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  return (
    <div className="fixed inset-0 z-[200] flex">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <div
        className="relative ml-auto h-full w-full max-w-xl bg-white dark:bg-[#1A1A1A] shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-300"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111]/60 shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full border border-gray-200 dark:border-[#2D2D2D] flex items-center justify-center text-gray-500 hover:text-red-600 hover:border-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="font-extrabold text-lg text-gray-900 dark:text-white font-['Barlow_Condensed',sans-serif] uppercase tracking-tight truncate max-w-[220px]">
              {dish.name}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => { onClose(); onEdit(dish); }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 text-xs font-bold border border-blue-100 dark:border-blue-800 hover:bg-blue-100 transition-colors"
            >
              <Edit2 size={13} /> Modifier
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#2D2D2D] transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto">

          {/* Image Gallery */}
          <div className="relative h-60 bg-gray-100 dark:bg-black overflow-hidden shrink-0 group">
            {images.length > 0 ? (
              <img
                src={images[activeImg]}
                alt={dish.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-5xl text-gray-300">🍽️</div>
            )}
            {!dish.active && (
              <div className="absolute inset-0 bg-gray-900/50 flex items-center justify-center">
                <span className="bg-gray-900/80 text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-widest border border-gray-600">Désactivé</span>
              </div>
            )}
            {images.length > 1 && (
              <>
                <button onClick={() => setActiveImg(i => (i - 1 + images.length) % images.length)} className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/70 transition">
                  <ChevronLeft size={18} />
                </button>
                <button onClick={() => setActiveImg(i => (i + 1) % images.length)} className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/70 transition">
                  <ChevronRight size={18} />
                </button>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                  {images.map((_: any, idx: number) => (
                    <button key={idx} onClick={() => setActiveImg(idx)} className="w-2 h-2 rounded-full transition-all" style={{ backgroundColor: idx === activeImg ? '#E8181B' : 'rgba(255,255,255,0.5)' }} />
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="p-6 space-y-6">
            {/* Stats row */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-gray-50 dark:bg-[#111111] rounded-2xl p-4 border border-gray-100 dark:border-[#2D2D2D] text-center">
                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Prix</div>
                <div className="font-extrabold text-xl text-red-600 font-['Barlow_Condensed',sans-serif]">{dish.price.toLocaleString('fr-FR')}</div>
                <div className="text-xs text-gray-400">FCFA</div>
              </div>
              <div className="bg-gray-50 dark:bg-[#111111] rounded-2xl p-4 border border-gray-100 dark:border-[#2D2D2D] text-center">
                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Stock</div>
                <div className={`font-extrabold text-xl font-['Barlow_Condensed',sans-serif] ${dish.stock > 10 ? 'text-emerald-600' : dish.stock > 0 ? 'text-amber-600' : 'text-red-600'}`}>{dish.stock}</div>
                <div className="text-xs text-gray-400">unités</div>
              </div>
              <div className="bg-gray-50 dark:bg-[#111111] rounded-2xl p-4 border border-gray-100 dark:border-[#2D2D2D] text-center">
                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Vendus</div>
                <div className="font-extrabold text-xl text-blue-600 font-['Barlow_Condensed',sans-serif]">{totalSold}</div>
                <div className="text-xs text-gray-400">commandes</div>
              </div>
            </div>

            {/* Info */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Catégorie</span>
                <span className="text-xs font-bold text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-[#2D2D2D] px-2.5 py-1 rounded-md uppercase tracking-wide border border-gray-200 dark:border-[#2D2D2D]">{dish.category}</span>
              </div>
              {dish.description && (
                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed bg-gray-50 dark:bg-[#111111] rounded-xl p-4 border border-gray-100 dark:border-[#2D2D2D]">
                  {dish.description}
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => onToggle(dish.id)}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm border-2 transition-all ${
                  dish.active
                    ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/40'
                    : 'border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-500 hover:bg-gray-100'
                }`}
              >
                {dish.active ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                {dish.active ? 'Actif' : 'Inactif'}
              </button>
              <button
                onClick={() => onDelete(dish.id)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm border-2 border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-900/20 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/40 transition-all"
              >
                <Trash2 size={14} /> Supprimer
              </button>
            </div>

            {/* ─── Reviews Section ──────────────────────────────────────── */}
            <div className="border-t border-gray-100 dark:border-[#2D2D2D] pt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-extrabold text-lg text-gray-900 dark:text-white font-['Barlow_Condensed',sans-serif] uppercase tracking-tight flex items-center gap-2">
                  <Star size={18} className="text-yellow-400 fill-yellow-400" />
                  Avis clients
                  {reviews.length > 0 && <span className="text-sm font-bold text-gray-500 dark:text-gray-400 normal-case">({reviews.length})</span>}
                </h3>
              </div>

              {/* Rating summary */}
              {reviews.length > 0 && (
                <div className="bg-gray-50 dark:bg-[#111111] rounded-2xl p-5 border border-gray-100 dark:border-[#2D2D2D] mb-5">
                  <div className="flex items-center gap-6">
                    <div className="text-center shrink-0">
                      <div className="text-5xl font-black text-gray-900 dark:text-white font-['Barlow_Condensed',sans-serif]">{avgRating}</div>
                      <div className="flex gap-0.5 justify-center mt-1">
                        {[1,2,3,4,5].map(s => (
                          <Star key={s} size={14} fill={s <= Math.round(parseFloat(avgRating!)) ? '#FBBF24' : 'none'} stroke={s <= Math.round(parseFloat(avgRating!)) ? '#FBBF24' : '#D1D5DB'} />
                        ))}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">{reviews.length} avis</div>
                    </div>
                    <div className="flex-1 space-y-1.5">
                      {starDist.map(({ star, count, pct }) => (
                        <div key={star} className="flex items-center gap-2">
                          <span className="text-xs font-bold text-gray-500 w-3">{star}</span>
                          <Star size={11} fill="#FBBF24" stroke="#FBBF24" />
                          <div className="flex-1 h-2 bg-gray-200 dark:bg-[#2D2D2D] rounded-full overflow-hidden">
                            <div className="h-full bg-yellow-400 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="text-xs text-gray-400 w-6 text-right">{count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Reviews list */}
              {reviews.length === 0 ? (
                <div className="text-center py-10 bg-gray-50 dark:bg-[#111111] rounded-2xl border border-gray-100 dark:border-[#2D2D2D]">
                  <div className="text-4xl mb-3">⭐</div>
                  <p className="font-bold text-gray-500 dark:text-gray-400 text-sm">Aucun avis pour ce produit</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Les avis des clients apparaîtront ici</p>
                </div>
              ) : (
                <div className="space-y-3 pb-6">
                  {reviews.map((r: any) => (
                    <div key={r.id} className="bg-gray-50 dark:bg-[#111111] rounded-2xl p-4 border border-gray-100 dark:border-[#2D2D2D]">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-red-500 to-orange-400 text-white flex items-center justify-center font-black text-xs shrink-0">
                            {r.authorName[0]?.toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold text-gray-900 dark:text-white text-sm leading-none">{r.authorName}</p>
                            <p className="text-[11px] text-gray-400 mt-0.5">
                              {new Date(r.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-0.5 shrink-0">
                          {[1,2,3,4,5].map(s => (
                            <Star key={s} size={13} fill={s <= r.rating ? '#FBBF24' : 'none'} stroke={s <= r.rating ? '#FBBF24' : '#D1D5DB'} />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed italic">"{r.comment}"</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main MenuDashContent ──────────────────────────────────────────────────────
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
  const [selectedDish, setSelectedDish] = useState<any>(null);
  const [tableCount, setTableCount] = useState(10);
  const [restaurantSlug, setRestaurantSlug] = useState<string>("");
  const { accessToken } = useAuthStore();

  const fetchMenu = async () => {
    try {
      const [pData, cData] = await Promise.all([
        api.get<any[]>('/manager/products'),
        api.get<any[]>('/manager/categories')
      ]);
      setDishes(pData.map((p: any) => ({
        id: p.id,
        name: p.name,
        description: p.description || "",
        category: p.category?.name || "Sans catégorie",
        categoryId: p.categoryId,
        price: Number(p.basePrice),
        image: p.imageUrl || "/food_plate1_1783116969107.jpg",
        images: p.images || [],
        active: p.isActive,
        stock: p.stockQuantity || 10,
        reviews: p.reviews || [],
        orderItems: p.orderItems || [],
      })));
      setCategories(cData);
    } catch (error) { console.error(error); }
  };

  useEffect(() => {
    if (accessToken) {
      fetchMenu();
      api.get<any>('/manager/settings').then(s => {
        if (s.restaurant?.slug) setRestaurantSlug(s.restaurant.slug);
      }).catch(() => {});
    }
  }, [accessToken]);

  const toggleActive = async (id: string) => {
    const dish = dishes.find(d => d.id === id);
    if (!dish) return;
    try {
      await api.put(`/manager/products/${id}`, { isActive: !dish.active });
      fetchMenu();
      if (selectedDish?.id === id) {
        setSelectedDish((prev: any) => prev ? { ...prev, active: !prev.active } : null);
      }
    } catch (e) {}
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/manager/products/${id}`);
      setDeleteConfirm(null);
      setSelectedDish(null);
      fetchMenu();
    } catch (e) {}
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/manager/categories', { name: newCategoryName, icon: newCategoryIcon });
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
          return api.upload<{ url: string }>('/upload', fd);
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

      if (modalMode === "add") {
        await api.post('/manager/products', payload);
      } else {
        await api.put(`/manager/products/${currentDish.id}`, payload);
      }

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

  const downloadQrPng = useCallback((tableNum: number) => {
    const canvas = document.createElement("canvas");
    const size = 400;
    canvas.width = size;
    canvas.height = size + 60;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // White background
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw QR from the hidden canvas element
    const qrEl = document.getElementById(`qr-canvas-${tableNum}`) as HTMLCanvasElement;
    if (qrEl) {
      ctx.drawImage(qrEl, (size - 300) / 2, 20, 300, 300);
    }

    // Table label
    ctx.fillStyle = "#1A1A1A";
    ctx.font = "bold 28px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`Table #${tableNum}`, size / 2, size - 10);

    const link = document.createElement("a");
    link.download = `qr-table-${tableNum}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }, []);

  const printAllQr = useCallback(() => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    let html = `<html><head><title>QR Codes Tables</title>
      <style>
        @page { margin: 15mm; }
        body { font-family: 'Inter', sans-serif; margin: 0; padding: 0; }
        .qr-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; padding: 20px; }
        .qr-card { border: 2px solid #E5E7EB; border-radius: 16px; padding: 20px; text-align: center; page-break-inside: avoid; }
        .qr-card canvas { max-width: 200px; height: auto; }
        .qr-card h3 { margin: 12px 0 0; font-size: 20px; color: #1A1A1A; }
        .qr-card p { margin: 4px 0 0; font-size: 12px; color: #9CA3AF; }
      </style></head><body><div class="qr-grid">`;

    for (let i = 1; i <= tableCount; i++) {
      const qrEl = document.getElementById(`qr-canvas-${i}`) as HTMLCanvasElement;
      const dataUrl = qrEl ? qrEl.toDataURL("image/png") : "";
      html += `<div class="qr-card"><img src="${dataUrl}" width="200" height="200" /><h3>Table #${i}</h3><p>${window.location.origin}/${restaurantSlug}/table/${i}</p></div>`;
    }

    html += `</div></body></html>`;
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.onload = () => { printWindow.print(); };
  }, [tableCount, restaurantSlug]);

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
          {filtered.map((dish) => {
            const avgRating = dish.reviews?.length > 0
              ? (dish.reviews.reduce((s: number, r: any) => s + r.rating, 0) / dish.reviews.length).toFixed(1)
              : null;
            const totalSold = dish.orderItems?.reduce((s: number, oi: any) => s + (oi.quantity || 0), 0) || 0;

            return (
              <div
                key={dish.id}
                className={`bg-white dark:bg-[#1A1A1A] rounded-2xl overflow-hidden shadow-sm border-2 transition-all duration-300 group hover:shadow-xl hover:-translate-y-1 ${
                  dish.active ? "border-transparent hover:border-red-500/20" : "border-gray-200 dark:border-[#2D2D2D] opacity-75 grayscale-[0.3]"
                }`}
              >
                {/* Image — click opens panel */}
                <button
                  onClick={() => setSelectedDish(dish)}
                  className="relative h-48 overflow-hidden bg-gray-100 dark:bg-[#2D2D2D] w-full block"
                >
                  <Image src={dish.image} alt={dish.name} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />

                  {!dish.active && (
                    <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-[2px] flex items-center justify-center z-10">
                      <span className="bg-gray-900/80 text-white px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg border border-gray-700">
                        Désactivé
                      </span>
                    </div>
                  )}

                  <div className="absolute top-3 right-3 z-20">
                    <span className={`text-xs font-bold px-3 py-1.5 rounded-full shadow-sm backdrop-blur-md border ${
                      dish.stock > 10
                        ? "bg-emerald-500/90 text-white border-emerald-400"
                        : dish.stock > 0
                        ? "bg-amber-500/90 text-white border-amber-400"
                        : "bg-red-500/90 text-white border-red-400"
                    }`}>
                      Stock: {dish.stock}
                    </span>
                  </div>

                  {/* Rating badge */}
                  {avgRating && (
                    <div className="absolute bottom-3 left-3 z-20 flex items-center gap-1 bg-black/60 backdrop-blur-md px-2 py-1 rounded-full">
                      <Star size={11} fill="#FBBF24" stroke="#FBBF24" />
                      <span className="text-white text-xs font-bold">{avgRating}</span>
                    </div>
                  )}

                  {/* Sold badge */}
                  {totalSold > 0 && (
                    <div className="absolute bottom-3 right-3 z-20 flex items-center gap-1 bg-black/60 backdrop-blur-md px-2 py-1 rounded-full">
                      <ShoppingBag size={10} className="text-white" />
                      <span className="text-white text-xs font-bold">{totalSold}</span>
                    </div>
                  )}

                  {/* Eye overlay on hover */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center z-10">
                    <div className="w-10 h-10 rounded-full bg-white/0 group-hover:bg-white/90 text-transparent group-hover:text-gray-700 flex items-center justify-center transition-all duration-300 shadow-lg scale-0 group-hover:scale-100">
                      <Eye size={18} />
                    </div>
                  </div>
                </button>

                {/* Info Container */}
                <div className="p-5">
                  <button onClick={() => setSelectedDish(dish)} className="text-left w-full mb-2">
                    <h3 className="font-extrabold text-xl text-gray-900 dark:text-white leading-tight font-['Barlow_Condensed',_sans-serif] truncate pr-2 hover:text-red-600 transition-colors">
                      {dish.name}
                    </h3>
                  </button>

                  <div className="flex items-center gap-2 mb-3">
                    <span className="inline-block text-xs font-bold text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-[#2D2D2D] px-2.5 py-1 rounded-md uppercase tracking-wide border border-gray-200 dark:border-[#2D2D2D]">
                      {dish.category}
                    </span>
                    {dish.reviews?.length > 0 && (
                      <button onClick={() => setSelectedDish(dish)} className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 transition-colors">
                        <MessageSquare size={11} />
                        {dish.reviews.length}
                      </button>
                    )}
                  </div>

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
                            : "bg-gray-100 dark:bg-[#2D2D2D] border-gray-200 dark:border-[#2D2D2D] text-gray-400 hover:bg-gray-200 hover:text-gray-600"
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
            );
          })}
        </div>
      </div>

      {/* ── Product Detail Panel ── */}
      {selectedDish && (
        <ProductDetailPanel
          dish={selectedDish}
          onClose={() => setSelectedDish(null)}
          onEdit={(dish) => { setSelectedDish(null); openEditModal(dish); }}
          onToggle={toggleActive}
          onDelete={(id) => { setSelectedDish(null); setDeleteConfirm(id); }}
        />
      )}

      {/* ── Delete Confirmation Modal ── */}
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
                className="flex-1 py-3 rounded-xl bg-gray-100 dark:bg-[#2D2D2D] text-gray-700 dark:text-gray-300 font-bold hover:bg-gray-200 transition-colors"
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

      {/* ── Add/Edit Modal ── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-200 my-8">
            <div className="p-6 border-b border-gray-100 dark:border-[#2D2D2D] flex justify-between items-center bg-gray-50 dark:bg-[#111111]/50 rounded-t-2xl">
              <h3 className="font-extrabold text-2xl text-gray-900 dark:text-white font-['Barlow_Condensed',_sans-serif] uppercase">
                {modalMode === "add" ? "Ajouter un plat" : "Modifier le plat"}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#2D2D2D] text-gray-500 dark:text-gray-400 rounded-full hover:bg-gray-100 transition-colors">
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
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white focus:bg-white dark:focus:bg-[#1A1A1A] focus:border-red-500 focus:ring-4 focus:ring-red-500/10 transition-all outline-none"
                    placeholder="Ex: Burger Maison"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">Description</label>
                  <textarea
                    rows={3}
                    value={currentDish?.description || ""}
                    onChange={(e) => setCurrentDish((prev: any) => prev ? { ...prev, description: e.target.value } : null)}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white focus:bg-white dark:focus:bg-[#1A1A1A] focus:border-red-500 focus:ring-4 focus:ring-red-500/10 transition-all outline-none resize-none"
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
                      className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white focus:bg-white dark:focus:bg-[#1A1A1A] focus:border-red-500 focus:ring-4 focus:ring-red-500/10 transition-all outline-none"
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
                      className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white focus:bg-white dark:focus:bg-[#1A1A1A] focus:border-red-500 focus:ring-4 focus:ring-red-500/10 transition-all outline-none"
                      placeholder="0"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">Catégorie</label>
                  <select
                    value={currentDish?.categoryId || ""}
                    onChange={(e) => setCurrentDish((prev: any) => prev ? { ...prev, categoryId: e.target.value } : null)}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white focus:bg-white dark:focus:bg-[#1A1A1A] focus:border-red-500 focus:ring-4 focus:ring-red-500/10 transition-all outline-none appearance-none"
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
                      className="w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-100 file:text-blue-700 hover:file:bg-blue-200 dark:file:bg-blue-900/40 dark:file:text-blue-300"
                    />
                    {selectedFiles.length > 0 && <p className="text-xs mt-2 text-blue-600 dark:text-blue-400">{selectedFiles.length} fichier(s) sélectionné(s)</p>}
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-gray-100 dark:border-[#2D2D2D] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-3 rounded-xl font-bold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-[#2D2D2D] transition-colors"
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

      {/* ── Add Category Modal ── */}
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

      {/* ── QR Code Modal ── */}
      {isQrModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#1A1A1A] rounded-3xl w-full max-w-2xl max-h-[85vh] overflow-hidden shadow-2xl relative border border-gray-100 dark:border-[#2D2D2D] flex flex-col">
            <button onClick={() => setIsQrModalOpen(false)} className="absolute top-4 right-4 z-10 p-2 text-gray-400 hover:text-gray-700 dark:hover:text-white bg-gray-50 dark:bg-[#111111] rounded-full transition-colors">
              <X size={20} />
            </button>

            {/* Header */}
            <div className="px-8 pt-8 pb-4">
              <div className="flex items-center gap-4 mb-2">
                <div className="w-14 h-14 bg-red-100 dark:bg-red-900/30 rounded-2xl flex items-center justify-center border border-red-200 dark:border-red-800">
                  <QrCode className="text-[#E8181B]" size={28} />
                </div>
                <div>
                  <h2 className="text-2xl font-black font-['Barlow_Condensed',_sans-serif] uppercase text-gray-900 dark:text-white">QR Code Menu</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Générez des QR codes pour chaque table</p>
                </div>
              </div>

              {/* Table count input */}
              <div className="flex items-center gap-4 mt-4 bg-gray-50 dark:bg-[#111111] p-4 rounded-xl border border-gray-200 dark:border-[#2D2D2D]">
                <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Nombre de tables</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={tableCount}
                  onChange={(e) => setTableCount(Math.max(1, Math.min(100, parseInt(e.target.value) || 1)))}
                  className="w-20 py-2 px-3 rounded-lg border-2 border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-center font-bold text-lg text-gray-900 dark:text-white focus:border-red-500 outline-none transition-colors"
                />
                <span className="text-xs text-gray-400">URL: <span className="font-mono text-gray-600 dark:text-gray-300">/{restaurantSlug}/table/{'{n}'}</span></span>
              </div>
            </div>

            {/* QR Grid */}
            <div className="flex-1 overflow-y-auto px-8 pb-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {Array.from({ length: tableCount }, (_, i) => i + 1).map((num) => (
                  <div key={num} className="bg-gray-50 dark:bg-[#111111] rounded-xl p-4 border border-gray-200 dark:border-[#2D2D2D] flex flex-col items-center group">
                    <div className="bg-white rounded-lg p-2 shadow-sm">
                      <QRCodeCanvas
                        id={`qr-canvas-${num}`}
                        value={`${typeof window !== "undefined" ? window.location.origin : "https://chopchop.isroot.in"}/${restaurantSlug}/table/${num}`}
                        size={120}
                        level="M"
                        includeMargin={false}
                        bgColor="#FFFFFF"
                        fgColor="#1A1A1A"
                      />
                    </div>
                    <p className="text-sm font-bold text-gray-900 dark:text-white mt-2">Table #{num}</p>
                    <button
                      onClick={() => downloadQrPng(num)}
                      className="mt-2 text-xs text-red-500 hover:text-red-700 font-semibold flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Download size={12} /> PNG
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="px-8 py-4 border-t border-gray-100 dark:border-[#2D2D2D] flex gap-3">
              <button onClick={() => setIsQrModalOpen(false)} className="flex-1 py-3 text-gray-700 dark:text-gray-300 font-semibold text-sm bg-gray-100 dark:bg-[#2D2D2D] rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                Fermer
              </button>
              <button
                onClick={printAllQr}
                className="flex-1 py-3 text-white font-bold text-sm bg-gray-800 dark:bg-gray-600 rounded-xl hover:bg-gray-900 dark:hover:bg-gray-500 transition-colors flex items-center justify-center gap-2"
              >
                <Printer size={18} />
                Imprimer tout
              </button>
              <button
                onClick={() => {
                  for (let i = 1; i <= tableCount; i++) {
                    setTimeout(() => downloadQrPng(i), i * 200);
                  }
                }}
                className="flex-1 py-3 text-white font-bold text-sm bg-gradient-to-r from-red-600 to-orange-500 rounded-xl shadow-lg shadow-red-500/20 hover:shadow-red-500/40 transition-all flex items-center justify-center gap-2"
              >
                <Download size={18} />
                Tout télécharger
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
