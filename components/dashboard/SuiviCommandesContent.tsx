"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  RefreshCw, Filter, Printer, ChefHat, Wifi, WifiOff, Bell, BellOff,
  ChevronDown, ChevronUp, X, Eye, Clock, CheckCircle2,
  ShoppingBag, Bike, UtensilsCrossed, Package, AlertCircle
} from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { api } from "@/lib/api";
import { connectSocket, disconnectSocket } from "@/lib/socket";
import { useTranslations } from "@/lib/i18n";
import { printThermalReceipt } from "@/lib/print";
import type { Socket } from "socket.io-client";

// ─── Types ───────────────────────────────────────────────────────────────────

type OrderStatus = "PENDING" | "PREPARING" | "READY" | "DELIVERED" | "CANCELLED";
type OrderMode = "DINE_IN" | "TAKEAWAY" | "DELIVERY";

interface OrderItem {
  id: string;
  productNameSnapshot: string;
  quantity: number;
  unitPriceSnapshot: number;
  note?: string;
}

interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customer?: { firstName: string; lastName: string; phone?: string } | null;
  restaurant?: { name: string; phone?: string; address?: string; city?: string } | null;
  status: OrderStatus;
  orderMode: OrderMode;
  totalAmount: number;
  discountAmount?: number;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
  paymentMethod: string;
  paymentStatus?: string;
  tableNumber?: number | null;
  deliveryAssignment?: {
    id: string;
    deliveryFee: number;
    status: string;
    cashRemitted?: boolean;
    cashRemittedAt?: string;
    driver?: {
      id: string;
      vehicleType?: string;
      user: { firstName: string; lastName: string; phone?: string };
    } | null;
  } | null;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<OrderStatus, { label: string; emoji: string; bg: string; text: string; border: string; next: OrderStatus | null }> = {
  PENDING:    { label: "Reçue",         emoji: "📥", bg: "bg-amber-50 dark:bg-amber-900/20",    text: "text-amber-700 dark:text-amber-400",   border: "border-amber-200 dark:border-amber-700",   next: "PREPARING" },
  PREPARING:  { label: "En préparation",emoji: "🍳", bg: "bg-blue-50 dark:bg-blue-900/20",      text: "text-blue-700 dark:text-blue-400",     border: "border-blue-200 dark:border-blue-700",     next: "READY"     },
  READY:      { label: "Prête",         emoji: "✅", bg: "bg-emerald-50 dark:bg-emerald-900/20",text: "text-emerald-700 dark:text-emerald-400",border: "border-emerald-200 dark:border-emerald-700",next: "DELIVERED" },
  DELIVERED:  { label: "Livrée",        emoji: "🛵", bg: "bg-gray-100 dark:bg-gray-800",        text: "text-gray-600 dark:text-gray-400",     border: "border-gray-200 dark:border-gray-700",     next: null        },
  CANCELLED:  { label: "Annulée",       emoji: "❌", bg: "bg-red-50 dark:bg-red-900/20",        text: "text-red-700 dark:text-red-400",       border: "border-red-200 dark:border-red-700",       next: null        },
};

const MODE_CONFIG: Record<OrderMode, { label: string; icon: React.ReactNode }> = {
  DINE_IN:  { label: "Sur place",   icon: <UtensilsCrossed size={14} /> },
  TAKEAWAY: { label: "À emporter",  icon: <Package size={14} /> },
  DELIVERY: { label: "Livraison",   icon: <Bike size={14} /> },
};

const ACTIVE_STATUSES: OrderStatus[] = ["PENDING", "PREPARING", "READY"];
const ALL_STATUSES: (OrderStatus | "ALL")[] = ["ALL", "PENDING", "PREPARING", "READY", "DELIVERED", "CANCELLED"];
const ALL_MODES: (OrderMode | "ALL")[] = ["ALL", "DINE_IN", "TAKEAWAY", "DELIVERY"];

// ─── IndexedDB helpers (hors-ligne) ──────────────────────────────────────────

const DB_NAME = "chopchop_offline";
const DB_VERSION = 1;
const STORE_PENDING = "pending_status_updates";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      req.result.createObjectStore(STORE_PENDING, { keyPath: "id", autoIncrement: true });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function savePendingUpdate(orderId: string, status: string) {
  const db = await openDB();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_PENDING, "readwrite");
    tx.objectStore(STORE_PENDING).add({ orderId, status, queuedAt: new Date().toISOString() });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function getPendingUpdates(): Promise<Array<{ id: number; orderId: string; status: string }>> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PENDING, "readonly");
    const req = tx.objectStore(STORE_PENDING).getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function removePendingUpdate(id: number) {
  const db = await openDB();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_PENDING, "readwrite");
    tx.objectStore(STORE_PENDING).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// ─── Thermal Receipt Print ───────────────────────────────────────────────────

function printTicket(order: Order, type: "kitchen" | "customer" = "kitchen") {
  printThermalReceipt({
    orderNumber: order.orderNumber,
    customerName: order.customerName || (order.customer ? `${order.customer.firstName} ${order.customer.lastName}` : undefined),
    customerPhone: order.customer?.phone,
    orderMode: order.orderMode,
    tableNumber: order.tableNumber,
    items: order.items,
    totalAmount: order.totalAmount,
    discountAmount: order.discountAmount,
    deliveryFee: order.orderMode === "DELIVERY" ? Number(order.deliveryAssignment?.deliveryFee || 1000) : 0,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    createdAt: order.createdAt,
    restaurantName: order.restaurant?.name,
    restaurantPhone: (order.restaurant as any)?.owner?.phone || order.restaurant?.phone,
    restaurantAddress: order.restaurant?.address ? `${order.restaurant.address}, ${order.restaurant.city || ''}` : undefined,
  }, type);
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function SuiviCommandesContent() {
  const t = useTranslations("dashboard");
  const { accessToken } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(true);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [newOrderAlert, setNewOrderAlert] = useState(false);
  const [newOrderCount, setNewOrderCount] = useState(0);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filterStatus, setFilterStatus] = useState<OrderStatus | "ALL">("ALL");
  const [filterMode, setFilterMode] = useState<OrderMode | "ALL">("ALL");
  const [filterMinAmount, setFilterMinAmount] = useState("");
  const [filterMaxAmount, setFilterMaxAmount] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);
  const [syncing, setSyncing] = useState(false);

  const prevOrderIds = useRef<Set<string>>(new Set());
  const audioCtxRef = useRef<AudioContext | null>(null);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const socketRef = useRef<Socket | null>(null);

  // ── Sound alert ──────────────────────────────────────────────────────────────
  const playAlert = useCallback(() => {
    if (!soundEnabled) return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      const playTone = (freq: number, start: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = freq;
        osc.type = "sine";
        gain.gain.setValueAtTime(0.3, ctx.currentTime + start);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration);
        osc.start(ctx.currentTime + start);
        osc.stop(ctx.currentTime + start + duration);
      };
      playTone(523, 0, 0.2);
      playTone(659, 0.22, 0.2);
      playTone(784, 0.44, 0.3);
    } catch (e) {
      console.warn("Audio playback failed", e);
    }
  }, [soundEnabled]);

  // ── Fetch live orders ─────────────────────────────────────────────────────────
  const fetchOrders = useCallback(async (showLoading = false) => {
    if (!accessToken) return;
    if (showLoading) setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterStatus !== "ALL") params.set("status", filterStatus);
      if (filterMode !== "ALL") params.set("mode", filterMode);
      if (filterMinAmount) params.set("minAmount", filterMinAmount);
      if (filterMaxAmount) params.set("maxAmount", filterMaxAmount);

      const queryStr = params.toString();
      const data = await api.get<Order[]>(`/manager/orders/live${queryStr ? `?${queryStr}` : ''}`);

      // Detect new orders
      const fetchedIds = new Set(data.map((o) => o.id));
      if (prevOrderIds.current.size > 0) {
        const newIds = [...fetchedIds].filter((id) => !prevOrderIds.current.has(id));
        if (newIds.length > 0) {
          setNewOrderAlert(true);
          setNewOrderCount(newIds.length);
          playAlert();
          setTimeout(() => setNewOrderAlert(false), 5000);
        }
      }
      prevOrderIds.current = fetchedIds;

      setOrders(data);
      setIsOnline(true);
      setLastSync(new Date());
    } catch {
      setIsOnline(false);
      // Load cached orders from IndexedDB if offline
      try {
        const pending = await getPendingUpdates();
        setPendingSyncCount(pending.length);
      } catch {}
    } finally {
      setLoading(false);
    }
  }, [accessToken, filterStatus, filterMode, filterMinAmount, filterMaxAmount, playAlert]);

  // ── Sync pending offline updates ──────────────────────────────────────────────
  const syncPendingUpdates = useCallback(async () => {
    if (!accessToken || syncing) return;
    setSyncing(true);
    try {
      const pending = await getPendingUpdates();
      for (const update of pending) {
        try {
          await api.patch(`/manager/orders/${update.orderId}/status`, { status: update.status });
          await removePendingUpdate(update.id);
        } catch {}
      }
      const remaining = await getPendingUpdates();
      setPendingSyncCount(remaining.length);
      if (remaining.length === 0) await fetchOrders();
    } finally {
      setSyncing(false);
    }
  }, [accessToken, syncing, fetchOrders]);

  // ── Update order status ───────────────────────────────────────────────────────
  const updateStatus = useCallback(async (orderId: string, newStatus: OrderStatus) => {
    if (!accessToken) return;
    setUpdatingId(orderId);

    // Optimistic update
    setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, status: newStatus } : o));

    try {
      await api.patch(`/manager/orders/${orderId}/status`, { status: newStatus });
      setIsOnline(true);
    } catch {
      // Save to IndexedDB for offline sync
      try {
        await savePendingUpdate(orderId, newStatus);
        const pending = await getPendingUpdates();
        setPendingSyncCount(pending.length);
      } catch {}
      setIsOnline(false);
    } finally {
      setUpdatingId(null);
    }
  }, [accessToken]);

  // ── Confirm cash remittance ──────────────────────────────────────────────────
  const confirmCashRemittance = useCallback(async (orderId: string) => {
    if (!accessToken) return;
    if (!confirm("Confirmez-vous avoir reçu les espèces correspondant au prix des mets pour cette commande ?")) {
      return;
    }
    setUpdatingId(orderId);
    try {
      await api.patch(`/manager/orders/${orderId}/cash-remittance`);
      const nowIso = new Date().toISOString();
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                deliveryAssignment: o.deliveryAssignment
                  ? { ...o.deliveryAssignment, cashRemitted: true, cashRemittedAt: nowIso }
                  : o.deliveryAssignment,
              }
            : o
        )
      );
      setSelectedOrder((prev: any) =>
        prev && prev.id === orderId
          ? {
              ...prev,
              deliveryAssignment: prev.deliveryAssignment
                ? { ...prev.deliveryAssignment, cashRemitted: true, cashRemittedAt: nowIso }
                : prev.deliveryAssignment,
            }
          : prev
      );
    } catch (err: any) {
      alert(err.message || "Erreur lors de la confirmation de la restitution.");
    } finally {
      setUpdatingId(null);
    }
  }, [accessToken]);

  // ── Online/Offline detection ──────────────────────────────────────────────────
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      syncPendingUpdates();
    };
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [syncPendingUpdates]);

  // ── Load pending count on mount ───────────────────────────────────────────────
  useEffect(() => {
    getPendingUpdates().then((p) => setPendingSyncCount(p.length)).catch(() => {});
  }, []);

  // ── Initial fetch ─────────────────────────────────────────────────────────────
  useEffect(() => {
    fetchOrders(true);
  }, [fetchOrders]);

  // ── WebSocket connection ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!accessToken) return;

    const socket = connectSocket("", accessToken);
    socketRef.current = socket;

    socket.on("connect", () => {
      setIsOnline(true);
    });

    socket.on("disconnect", () => {
      // Fallback to polling when disconnected
    });

    socket.on("order:new", (order: Order) => {
      setOrders((prev) => {
        const exists = prev.some((o) => o.id === order.id);
        if (exists) return prev;
        setNewOrderAlert(true);
        setNewOrderCount((c) => c + 1);
        playAlert();
        setTimeout(() => setNewOrderAlert(false), 5000);
        return [order, ...prev];
      });
    });

    socket.on("order:update", (updatedOrder: Order) => {
      setOrders((prev) =>
        prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o))
      );
    });

    return () => {
      disconnectSocket();
      socketRef.current = null;
    };
  }, [accessToken, playAlert]);

  // ── Polling fallback every 30 seconds (if WebSocket disconnected) ──
  useEffect(() => {
    if (pollingRef.current) clearInterval(pollingRef.current);
    pollingRef.current = setInterval(() => {
      if (!socketRef.current?.connected) {
        fetchOrders(false);
      }
    }, 30000);
    return () => { if (pollingRef.current) clearInterval(pollingRef.current); };
  }, [fetchOrders]);

  // ── Derived data ──────────────────────────────────────────────────────────────
  const activeOrders = orders.filter((o) => ACTIVE_STATUSES.includes(o.status));
  const allOrders = orders;

  const counts: Record<string, number> = { ALL: allOrders.length };
  ALL_STATUSES.forEach((s) => { if (s !== "ALL") counts[s] = allOrders.filter((o) => o.status === s).length; });

  const statusLabel = (s: OrderStatus) => {
    const raw = t(`status.${s.toLowerCase()}`);
    if (!raw || raw.startsWith("dashboard.status.") || raw === `status.${s.toLowerCase()}`) {
      return STATUS_CONFIG[s]?.label || s;
    }
    return raw;
  };

  const modeLabel = (m: OrderMode) => {
    const key = m.toLowerCase();
    const camel = m === "DINE_IN" ? "dineIn" : key;
    let raw = t(`mode.${key}`);
    if (!raw || raw.startsWith("dashboard.mode.") || raw === `mode.${key}`) {
      raw = t(`mode.${camel}`);
    }
    if (!raw || raw.startsWith("dashboard.mode.") || raw === `mode.${camel}`) {
      return MODE_CONFIG[m]?.label || m;
    }
    return raw;
  };

  // ─── Render ───────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white font-sans pb-10">
      
      {/* ── New order alert banner ── */}
      {newOrderAlert && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-3 bg-gradient-to-r from-red-600 to-orange-500 text-white px-6 py-4 rounded-2xl shadow-2xl shadow-red-500/40 animate-bounce">
          <Bell size={22} className="animate-pulse" />
          <span className="font-bold text-lg">
            {t("newOrderAlert", { count: newOrderCount })}
          </span>
          <button onClick={() => setNewOrderAlert(false)} className="ml-2 opacity-70 hover:opacity-100"><X size={18} /></button>
        </div>
      )}

      {/* ── Header ── */}
      <div className="bg-white dark:bg-[#1A1A1A] border-b border-gray-200 dark:border-[#2D2D2D] px-6 py-5 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-wrap gap-4 items-center justify-between">
          <div>
            <h1 className="font-extrabold text-3xl uppercase tracking-tight font-['Barlow_Condensed',sans-serif] text-gray-900 dark:text-white">
              {t("title")}
            </h1>
            <div className="flex items-center gap-3 mt-1">
              {isOnline ? (
                <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                  <Wifi size={13} /> {t("online")}
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-xs font-semibold text-orange-500">
                  <WifiOff size={13} /> {t("offline")}
                  {pendingSyncCount > 0 && <span className="bg-orange-100 dark:bg-orange-900/30 text-orange-600 px-1.5 py-0.5 rounded text-[10px] font-bold">{pendingSyncCount} {t("pending")}</span>}
                </span>
              )}
              {lastSync && (
                <span className="text-xs text-gray-400">
                  {t("lastUpdated")} {lastSync.toLocaleTimeString("fr-FR")}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Sync pending button */}
            {pendingSyncCount > 0 && isOnline && (
              <button
                onClick={syncPendingUpdates}
                disabled={syncing}
                className="px-3 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold flex items-center gap-2 transition-all disabled:opacity-60"
              >
                <RefreshCw size={15} className={syncing ? "animate-spin" : ""} />
                {t("syncButton", { count: pendingSyncCount })}
              </button>
            )}

            {/* Sound toggle */}
            <button
              onClick={() => setSoundEnabled((v) => !v)}
              title={soundEnabled ? t("soundOffTitle") : t("soundOnTitle")}
              className={`w-10 h-10 rounded-xl border-2 flex items-center justify-center transition-all ${
                soundEnabled
                  ? "border-emerald-300 bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30"
                  : "border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-gray-400"
              }`}
            >
              {soundEnabled ? <Bell size={16} /> : <BellOff size={16} />}
            </button>

            {/* Filter toggle */}
            <button
              onClick={() => setShowFilters((v) => !v)}
              className={`px-4 py-2 rounded-xl border-2 text-sm font-semibold flex items-center gap-2 transition-all ${
                showFilters || filterStatus !== "ALL" || filterMode !== "ALL" || filterMinAmount || filterMaxAmount
                  ? "border-red-500 bg-red-50 dark:bg-red-900/20 text-red-600"
                  : "border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-gray-600 dark:text-gray-400"
              }`}
            >
              <Filter size={16} /> {t("filtersButton")}
              {showFilters ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>

            {/* Manual refresh */}
            <button
              onClick={() => fetchOrders(false)}
              className="w-10 h-10 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-gray-600 dark:text-gray-400 flex items-center justify-center hover:border-red-400 hover:text-red-600 transition-all"
              title={t("refreshTitle")}
            >
              <RefreshCw size={16} />
            </button>
          </div>
        </div>

        {/* ── Filters panel ── */}
        {showFilters && (
          <div className="max-w-7xl mx-auto mt-4 p-4 bg-gray-50 dark:bg-[#111111] rounded-2xl border border-gray-200 dark:border-[#2D2D2D] grid grid-cols-2 sm:grid-cols-4 gap-4">
            {/* Status filter */}
            <div>
              <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5 block">{t("filter.statusLabel")}</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
                className="w-full py-2 px-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-sm font-semibold focus:outline-none focus:border-red-400 transition-colors"
              >
                {ALL_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s === "ALL" ? t("filter.allStatuses") : `${STATUS_CONFIG[s as OrderStatus].emoji} ${statusLabel(s as OrderStatus)}`}
                  </option>
                ))}
              </select>
            </div>

            {/* Mode filter */}
            <div>
              <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5 block">{t("filter.modeLabel")}</label>
              <select
                value={filterMode}
                onChange={(e) => setFilterMode(e.target.value as any)}
                className="w-full py-2 px-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-sm font-semibold focus:outline-none focus:border-red-400 transition-colors"
              >
                {ALL_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m === "ALL" ? t("filter.allModes") : modeLabel(m as OrderMode)}
                  </option>
                ))}
              </select>
            </div>

            {/* Min amount */}
            <div>
              <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5 block">{t("filter.minAmount")}</label>
              <input
                type="number"
                value={filterMinAmount}
                onChange={(e) => setFilterMinAmount(e.target.value)}
                placeholder="0"
                className="w-full py-2 px-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-sm font-semibold focus:outline-none focus:border-red-400 transition-colors"
              />
            </div>

            {/* Max amount */}
            <div>
              <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5 block">{t("filter.maxAmount")}</label>
              <input
                type="number"
                value={filterMaxAmount}
                onChange={(e) => setFilterMaxAmount(e.target.value)}
                placeholder="∞"
                className="w-full py-2 px-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-sm font-semibold focus:outline-none focus:border-red-400 transition-colors"
              />
            </div>

            <div className="col-span-2 sm:col-span-4 flex gap-2 justify-end">
              <button
                onClick={() => { setFilterStatus("ALL"); setFilterMode("ALL"); setFilterMinAmount(""); setFilterMaxAmount(""); }}
                className="px-4 py-2 rounded-xl border border-gray-200 dark:border-[#2D2D2D] text-sm font-semibold text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-[#2D2D2D] transition-colors"
              >
                {t("filter.reset")}
              </button>
              <button
                onClick={() => { setShowFilters(false); fetchOrders(false); }}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold transition-colors"
              >
                {t("filter.apply")}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">

        {/* ── Status count pills ── */}
        <div className="flex gap-2 flex-wrap mb-6">
          {(["PENDING", "PREPARING", "READY"] as OrderStatus[]).map((s) => {
            const cfg = STATUS_CONFIG[s];
            return (
              <button
                key={s}
                onClick={() => setFilterStatus(filterStatus === s ? "ALL" : s)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full border-2 text-sm font-bold transition-all ${
                  filterStatus === s
                    ? `${cfg.bg} ${cfg.text} ${cfg.border}`
                    : "border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-gray-600 dark:text-gray-400 hover:border-gray-300"
                }`}
              >
                <span>{cfg.emoji}</span>
                <span>{statusLabel(s)}</span>
                <span className={`min-w-[22px] h-5 flex items-center justify-center rounded-full text-xs px-1.5 font-black ${cfg.bg} ${cfg.text}`}>
                  {counts[s] ?? 0}
                </span>
              </button>
            );
          })}
          <span className="flex items-center ml-auto text-sm font-medium text-gray-400">{allOrders.length} {t("totalCount")}</span>
        </div>

        {/* ── Offline warning ── */}
        {!isOnline && (
          <div className="mb-6 flex items-center gap-3 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-700 text-orange-700 dark:text-orange-400 rounded-2xl px-5 py-4">
            <AlertCircle size={20} />
            <div>
              <p className="font-bold text-sm">{t("offlineWarningTitle")}</p>
              <p className="text-xs mt-0.5">{t("offlineWarningDesc")}</p>
            </div>
          </div>
        )}

        {/* ── Loading skeleton ── */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {[1,2,3,4,5,6].map((i) => (
              <div key={i} className="bg-white dark:bg-[#1A1A1A] rounded-2xl border border-gray-100 dark:border-[#2D2D2D] p-5 animate-pulse">
                <div className="h-4 bg-gray-200 dark:bg-[#2D2D2D] rounded w-1/3 mb-3" />
                <div className="h-3 bg-gray-100 dark:bg-[#2D2D2D] rounded w-2/3 mb-2" />
                <div className="h-8 bg-gray-100 dark:bg-[#2D2D2D] rounded w-full mt-4" />
              </div>
            ))}
          </div>
        ) : allOrders.length === 0 ? (
          <div className="text-center py-24 text-gray-400">
            <ShoppingBag size={56} className="mx-auto mb-4 opacity-30" />
            <p className="font-bold text-xl">{t("emptyTitle")}</p>
            <p className="text-sm mt-1">{t("emptyDescription")}</p>
          </div>
        ) : (
          /* ── Orders grid ── */
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {allOrders.map((order) => {
              const cfg = STATUS_CONFIG[order.status];
              const nextStatus = cfg.next;
              const modeCfg = MODE_CONFIG[order.orderMode];
              const customerName =
                order.customerName || (order.customer ? `${order.customer.firstName} ${order.customer.lastName}` : t("unknownCustomerFallback"));
              const isUpdating = updatingId === order.id;
              const isActive = ACTIVE_STATUSES.includes(order.status);

              return (
                <div
                  key={order.id}
                  className={`relative bg-white dark:bg-[#1A1A1A] rounded-2xl border-2 ${cfg.border} shadow-sm hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden ${
                    isActive ? "ring-1 ring-inset " + cfg.border : ""
                  }`}
                >
                  {/* Status strip */}
                  <div className={`h-1.5 w-full ${order.status === "PENDING" ? "bg-amber-400" : order.status === "PREPARING" ? "bg-blue-500" : order.status === "READY" ? "bg-emerald-500" : order.status === "DELIVERED" ? "bg-gray-300" : "bg-red-400"}`} />

                  <div className="p-5 flex flex-col gap-3 flex-1">
                    {/* Top row */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-extrabold text-lg text-gray-900 dark:text-white font-['Barlow_Condensed',sans-serif]">
                          #{order.orderNumber}
                        </span>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${cfg.bg} ${cfg.text} border ${cfg.border}`}>
                            {cfg.emoji} {statusLabel(order.status)}
                          </span>
                          <span className="flex items-center gap-1 text-[11px] text-gray-500 dark:text-gray-400">
                            {modeCfg?.icon} {modeLabel(order.orderMode)}
                          </span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        {order.orderMode === "DELIVERY" ? (() => {
                          const foodPrice = order.items && order.items.length > 0
                            ? order.items.reduce((s: number, it: any) => s + (Number(it.unitPriceSnapshot || 0) * Number(it.quantity || 1)), 0) - Number(order.discountAmount || 0)
                            : Math.max(0, Number(order.totalAmount || 0) - 1000);
                          const fee = Math.max(0, Number(order.totalAmount || 0) - foodPrice);
                          return (
                            <>
                              <div className="font-extrabold text-xl text-gray-900 dark:text-white font-['Barlow_Condensed',sans-serif]">
                                {foodPrice.toLocaleString("fr-FR")}
                                <span className="text-xs font-medium text-gray-400 ml-1">F</span>
                              </div>
                              {fee > 0 && (
                                <div className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold" title="Frais de livraison reversés au livreur">
                                  (+ {fee.toLocaleString("fr-FR")} F livreur)
                                </div>
                              )}
                            </>
                          );
                        })() : (
                          <div className="font-extrabold text-xl text-gray-900 dark:text-white font-['Barlow_Condensed',sans-serif]">
                            {Number(order.totalAmount).toLocaleString("fr-FR")}
                            <span className="text-xs font-medium text-gray-400 ml-1">F</span>
                          </div>
                        )}
                        <div className="text-[11px] text-gray-400 mt-0.5">
                          {new Date(order.createdAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                        </div>
                      </div>
                    </div>

                    {/* Customer */}
                    <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                      <div className="w-7 h-7 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 flex items-center justify-center font-bold text-xs shrink-0">
                        {customerName.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-semibold truncate">{customerName}</span>
                    </div>

                    {/* Cash on delivery notice if applicable */}
                    {order.orderMode === "DELIVERY" && order.paymentMethod === "CASH" && (() => {
                      const foodPrice = order.items && order.items.length > 0
                        ? order.items.reduce((s: number, it: any) => s + (Number(it.unitPriceSnapshot || 0) * Number(it.quantity || 1)), 0) - Number(order.discountAmount || 0)
                        : Number(order.totalAmount || 0);
                      const restDue = Math.max(0, foodPrice);
                      const driverUser = order.deliveryAssignment?.driver?.user;
                      const isRemitted = !!order.deliveryAssignment?.cashRemitted;

                      if (isRemitted) {
                        return (
                          <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 rounded-xl p-2.5 text-xs text-emerald-900 dark:text-emerald-200">
                            <div className="flex items-center justify-between font-bold">
                              <span className="flex items-center gap-1">✓ Espèces soldées :</span>
                              <span className="font-mono text-sm text-emerald-700 dark:text-emerald-300 font-black">
                                {restDue.toLocaleString("fr-FR")} FCFA
                              </span>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 rounded-xl p-2.5 text-xs text-amber-900 dark:text-amber-200 space-y-1.5">
                          <div className="flex items-center justify-between font-bold">
                            <span className="flex items-center gap-1">💵 Prix des mets à percevoir :</span>
                            <span className="font-mono text-sm text-[#E8181B] dark:text-red-400 font-black">
                              {restDue.toLocaleString("fr-FR")} FCFA
                            </span>
                          </div>
                          {driverUser && (
                            <p className="text-[11px] text-amber-700 dark:text-amber-300 truncate">
                              🛵 {driverUser.firstName} {driverUser.lastName} {driverUser.phone && `(${driverUser.phone})`}
                            </p>
                          )}
                          {order.status === "DELIVERED" && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                confirmCashRemittance(order.id);
                              }}
                              disabled={updatingId === order.id}
                              className="w-full mt-1 py-1.5 px-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-lg text-[11px] font-bold transition-colors cursor-pointer text-center"
                            >
                              {updatingId === order.id ? "Validation..." : "✓ Confirmer espèces reçues"}
                            </button>
                          )}
                        </div>
                      );
                    })()}

                    {/* Items preview */}
                    <div className="bg-gray-50 dark:bg-[#111111] rounded-xl p-3 border border-gray-100 dark:border-[#2D2D2D]">
                      <ul className="space-y-1">
                        {order.items.slice(0, 3).map((item) => (
                          <li key={item.id} className="flex items-center justify-between text-xs text-gray-600 dark:text-gray-400">
                            <span className="truncate">{item.quantity}× {item.productNameSnapshot}</span>
                            <span className="font-bold ml-2 shrink-0">{(item.quantity * Number(item.unitPriceSnapshot)).toLocaleString("fr-FR")} F</span>
                          </li>
                        ))}
                        {order.items.length > 3 && (
                          <li className="text-xs text-gray-400 italic">+ {order.items.length - 3} {t("moreItems")}</li>
                        )}
                      </ul>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-2 mt-auto pt-1">
                      {/* Next status button */}
                      {order.orderMode === "DELIVERY" && order.status === "READY" ? (
                        <div className="flex-1 py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800 text-center">
                          <span>🛵</span>
                          <span className="truncate">Attente du livreur</span>
                        </div>
                      ) : nextStatus && (
                        <button
                          onClick={() => updateStatus(order.id, nextStatus)}
                          disabled={isUpdating}
                          className={`flex-1 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-60 disabled:cursor-not-allowed ${
                            nextStatus === "PREPARING"
                              ? "bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20"
                              : nextStatus === "READY"
                              ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-500/20"
                              : "bg-gray-800 hover:bg-gray-900 dark:bg-white dark:hover:bg-gray-100 dark:text-black text-white"
                          }`}
                        >
                          {isUpdating ? (
                            <RefreshCw size={14} className="animate-spin" />
                          ) : (
                            <>
                              <span>{STATUS_CONFIG[nextStatus].emoji}</span>
                              <span>→ {statusLabel(nextStatus)}</span>
                            </>
                          )}
                        </button>
                      )}
                      {/* Detail */}
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="w-10 h-10 rounded-xl border border-gray-200 dark:border-[#2D2D2D] flex items-center justify-center text-gray-500 dark:text-gray-400 hover:border-red-300 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all shrink-0"
                        title={t("viewDetailsTitle")}
                      >
                        <Eye size={16} />
                      </button>
                      {/* Print Kitchen Bon */}
                      <button
                        onClick={() => printTicket(order, "kitchen")}
                        className="w-10 h-10 rounded-xl border border-gray-200 dark:border-[#2D2D2D] flex items-center justify-center text-gray-500 dark:text-gray-400 hover:border-amber-300 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-all shrink-0"
                        title="Imprimer le bon de cuisine (80mm)"
                      >
                        <ChefHat size={16} />
                      </button>
                      {/* Print Customer Ticket */}
                      <button
                        onClick={() => printTicket(order, "customer")}
                        className="w-10 h-10 rounded-xl border border-gray-200 dark:border-[#2D2D2D] flex items-center justify-center text-gray-500 dark:text-gray-400 hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all shrink-0"
                        title="Imprimer le ticket client (80mm)"
                      >
                        <Printer size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Order detail modal ── */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="bg-white dark:bg-[#1A1A1A] rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className={`p-5 border-b border-gray-100 dark:border-[#2D2D2D] ${STATUS_CONFIG[selectedOrder.status].bg} flex justify-between items-center`}>
              <div>
                <h3 className="font-extrabold text-2xl font-['Barlow_Condensed',sans-serif] text-gray-900 dark:text-white">
                  {t("orderNumber")}{selectedOrder.orderNumber}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                  {new Date(selectedOrder.createdAt).toLocaleString("fr-FR")}
                </p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="w-9 h-9 rounded-full bg-white dark:bg-[#2D2D2D] border border-gray-200 dark:border-[#2D2D2D] flex items-center justify-center text-gray-500 hover:text-red-600 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 flex flex-col gap-5">
              {/* Info row */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-gray-50 dark:bg-[#111111] rounded-xl p-3 border border-gray-100 dark:border-[#2D2D2D]">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">{t("modal.statusLabel")}</div>
                  <div className={`font-bold text-sm ${STATUS_CONFIG[selectedOrder.status].text}`}>
                    {STATUS_CONFIG[selectedOrder.status].emoji} {statusLabel(selectedOrder.status)}
                  </div>
                </div>
                <div className="bg-gray-50 dark:bg-[#111111] rounded-xl p-3 border border-gray-100 dark:border-[#2D2D2D]">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">{t("modal.modeLabel")}</div>
                  <div className="font-bold text-sm text-gray-700 dark:text-gray-300 flex items-center gap-1">
                    {MODE_CONFIG[selectedOrder.orderMode]?.icon}
                    {modeLabel(selectedOrder.orderMode)}
                  </div>
                </div>
                <div className="bg-gray-50 dark:bg-[#111111] rounded-xl p-3 border border-gray-100 dark:border-[#2D2D2D]">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">{t("modal.paymentLabel")}</div>
                  <div className="font-bold text-sm text-gray-700 dark:text-gray-300">{selectedOrder.paymentMethod}</div>
                </div>
              </div>

              {/* Customer */}
              <div className="flex items-center gap-3 bg-gray-50 dark:bg-[#111111] rounded-xl p-4 border border-gray-100 dark:border-[#2D2D2D]">
                <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 flex items-center justify-center font-black text-sm">
                  {(selectedOrder.customerName || "?").charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{t("modal.customerLabel")}</div>
                  <div className="font-bold text-gray-900 dark:text-white">
                    {selectedOrder.customerName || (selectedOrder.customer ? `${selectedOrder.customer.firstName} ${selectedOrder.customer.lastName}` : t("unknownCustomerFallback"))}
                  </div>
                </div>
              </div>

              {/* Cash on delivery banner if applicable */}
              {selectedOrder.orderMode === "DELIVERY" && selectedOrder.paymentMethod === "CASH" && (() => {
                const foodPrice = selectedOrder.items && selectedOrder.items.length > 0
                  ? selectedOrder.items.reduce((s: number, it: any) => s + (Number(it.unitPriceSnapshot || 0) * Number(it.quantity || 1)), 0) - Number(selectedOrder.discountAmount || 0)
                  : Number(selectedOrder.totalAmount || 0);
                const fee = Number(selectedOrder.deliveryAssignment?.deliveryFee || 1000);
                const restDue = Math.max(0, foodPrice);
                const driverUser = selectedOrder.deliveryAssignment?.driver?.user;
                const isRemitted = !!selectedOrder.deliveryAssignment?.cashRemitted;
                const remittedAt = selectedOrder.deliveryAssignment?.cashRemittedAt;

                if (isRemitted) {
                  return (
                    <div className="bg-emerald-50 dark:bg-emerald-950/30 border-2 border-emerald-300 dark:border-emerald-700/60 rounded-2xl p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black uppercase tracking-wider text-emerald-900 dark:text-emerald-300 flex items-center gap-1.5">
                          <span>✓</span> Restitution Espèces Soldée
                        </span>
                        <span className="text-sm font-black font-mono text-emerald-700 dark:text-emerald-300">
                          {restDue.toLocaleString("fr-FR")} FCFA soldés
                        </span>
                      </div>
                      <p className="text-xs text-emerald-800 dark:text-emerald-300">
                        La restitution du montant exact des mets (<strong>{restDue.toLocaleString("fr-FR")} FCFA</strong>) a été validée avec succès
                        {remittedAt && ` le ${new Date(remittedAt).toLocaleDateString("fr-FR")} à ${new Date(remittedAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`}.
                      </p>
                      {driverUser && (
                        <p className="text-xs text-emerald-700 dark:text-emerald-400">
                          🛵 Livreur : {driverUser.firstName} {driverUser.lastName} {driverUser.phone && `(${driverUser.phone})`}
                        </p>
                      )}
                    </div>
                  );
                }

                return (
                  <div className="bg-amber-50 dark:bg-amber-950/30 border-2 border-amber-300 dark:border-amber-700/60 rounded-2xl p-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black uppercase tracking-wider text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                        <span>💵</span> Restitution Espèces — Prix des Mets
                      </span>
                      <span className="text-sm font-black font-mono text-[#E8181B] dark:text-red-400">
                        {restDue.toLocaleString("fr-FR")} FCFA à percevoir
                      </span>
                    </div>
                    <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                      Le livreur encaisse le total auprès du client et conserve ses gains de livraison ({fee.toLocaleString("fr-FR")} FCFA). Il doit impérativement vous remettre la somme exacte de <strong className="text-amber-950 dark:text-white">{restDue.toLocaleString("fr-FR")} FCFA</strong> correspondant à 100% du prix des mets préparés.
                    </p>
                    {driverUser && (
                      <div className="pt-2 border-t border-amber-200 dark:border-amber-800/40 flex items-center justify-between text-xs">
                        <span className="font-semibold text-gray-800 dark:text-gray-200">
                          🛵 Livreur : {driverUser.firstName} {driverUser.lastName}
                        </span>
                        {driverUser.phone && (
                          <a
                            href={`tel:${driverUser.phone}`}
                            className="font-bold text-[#E8181B] hover:underline flex items-center gap-1"
                          >
                            📞 Appeler ({driverUser.phone})
                          </a>
                        )}
                      </div>
                    )}
                    {selectedOrder.status === "DELIVERED" && (
                      <div className="pt-2">
                        <button
                          onClick={() => confirmCashRemittance(selectedOrder.id)}
                          disabled={updatingId === selectedOrder.id}
                          className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer text-center flex items-center justify-center gap-2"
                        >
                          {updatingId === selectedOrder.id ? "Validation en cours..." : "✓ Confirmer la réception des espèces du livreur"}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Items */}
              <div>
                <div className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">{t("modal.itemsLabel")}</div>
                <div className="rounded-xl border border-gray-100 dark:border-[#2D2D2D] overflow-hidden">
                  {selectedOrder.items.map((item, i) => (
                    <div key={item.id} className={`flex items-center justify-between px-4 py-3 ${i % 2 === 0 ? "bg-gray-50 dark:bg-[#111111]" : "bg-white dark:bg-[#1A1A1A]"}`}>
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{item.quantity}× {item.productNameSnapshot}</span>
                      <span className="text-sm font-bold text-gray-900 dark:text-white">{(item.quantity * Number(item.unitPriceSnapshot)).toLocaleString("fr-FR")} F</span>
                    </div>
                  ))}
                  {selectedOrder.orderMode === "DELIVERY" ? (() => {
                    const foodPrice = selectedOrder.items && selectedOrder.items.length > 0
                      ? selectedOrder.items.reduce((s: number, it: any) => s + (Number(it.unitPriceSnapshot || 0) * Number(it.quantity || 1)), 0) - Number(selectedOrder.discountAmount || 0)
                      : Math.max(0, Number(selectedOrder.totalAmount) - 1000);
                    const fee = Math.max(0, Number(selectedOrder.totalAmount) - foodPrice);

                    return (
                      <>
                        <div className="flex items-center justify-between px-4 py-2.5 bg-gray-100 dark:bg-[#1f1f1f] text-xs">
                          <span className="font-medium text-gray-700 dark:text-gray-300">Total plats (Revenu restaurant)</span>
                          <span className="font-bold text-gray-900 dark:text-white font-mono">{foodPrice.toLocaleString("fr-FR")} FCFA</span>
                        </div>
                        {fee > 0 && (
                          <div className="flex items-center justify-between px-4 py-2 bg-amber-50 dark:bg-amber-950/20 text-xs border-t border-amber-200/50 dark:border-amber-900/30">
                            <span className="font-medium text-amber-800 dark:text-amber-300 flex items-center gap-1">
                              🛵 Frais de livraison (Reversés au livreur)
                            </span>
                            <span className="font-bold text-amber-700 dark:text-amber-400 font-mono">+{fee.toLocaleString("fr-FR")} FCFA</span>
                          </div>
                        )}
                        <div className="flex items-center justify-between px-4 py-3 bg-gray-900 dark:bg-white/10">
                          <span className="font-bold text-white text-sm">Total payé par le client</span>
                          <span className="font-extrabold text-xl text-red-400 font-['Barlow_Condensed',sans-serif]">
                            {Number(selectedOrder.totalAmount).toLocaleString("fr-FR")} FCFA
                          </span>
                        </div>
                      </>
                    );
                  })() : (
                    <div className="flex items-center justify-between px-4 py-3 bg-gray-900 dark:bg-white/10">
                      <span className="font-bold text-white text-sm">{t("modal.total")}</span>
                      <span className="font-extrabold text-xl text-red-400 font-['Barlow_Condensed',sans-serif]">
                        {Number(selectedOrder.totalAmount).toLocaleString("fr-FR")} FCFA
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Status progress + buttons */}
              <div className="flex gap-2">
                {selectedOrder.orderMode === "DELIVERY" && selectedOrder.status === "READY" ? (
                  <div className="flex-1 py-3 px-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800 text-xs font-bold flex items-center justify-center gap-2">
                    <span>🛵</span>
                    <span>Livraison gérée par le livreur</span>
                  </div>
                ) : STATUS_CONFIG[selectedOrder.status].next && (
                  <button
                    onClick={() => {
                      const next = STATUS_CONFIG[selectedOrder.status].next!;
                      updateStatus(selectedOrder.id, next);
                      setSelectedOrder({ ...selectedOrder, status: next });
                    }}
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-red-600 to-orange-500 text-white font-bold text-sm hover:shadow-lg hover:shadow-red-500/30 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
                  >
                    <span>{STATUS_CONFIG[STATUS_CONFIG[selectedOrder.status].next!].emoji}</span>
                    <span>→ {statusLabel(STATUS_CONFIG[selectedOrder.status].next!)}</span>
                  </button>
                )}
                <button
                  onClick={() => printTicket(selectedOrder, "kitchen")}
                  className="px-3 py-3 rounded-xl border-2 border-amber-200 dark:border-amber-900/40 text-amber-700 dark:text-amber-400 font-bold text-sm hover:border-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-all flex items-center gap-1.5"
                  title="Imprimer le bon de cuisine (80mm)"
                >
                  <ChefHat size={16} /> Bon Cuisine
                </button>
                <button
                  onClick={() => printTicket(selectedOrder, "customer")}
                  className="px-3 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] text-gray-600 dark:text-gray-400 font-bold text-sm hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all flex items-center gap-1.5"
                  title="Imprimer le ticket de caisse client (80mm)"
                >
                  <Printer size={16} /> Ticket Caisse
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
