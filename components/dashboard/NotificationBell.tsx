"use client";

import { useState, useRef, useEffect } from "react";
import { Bell, Check, Trash2, ShoppingBag, AlertTriangle, Star, CheckCircle } from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { api } from "@/lib/api";

type NotificationType = "NEW_ORDER" | "ORDER_STATUS_CHANGE" | "LOW_STOCK" | "REVIEW" | "SYSTEM";

interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface NotificationBellProps {
  unreadCount: number;
  onRefresh: () => void;
}

export default function NotificationBell({ unreadCount, onRefresh }: NotificationBellProps) {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { accessToken } = useAuthStore();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    if (!accessToken) return;
    setLoading(true);
    try {
      const data = await api.get<Notification[]>("/manager/notifications");
      setNotifications(data.slice(0, 10));
    } catch {}
    setLoading(false);
  };

  const toggleOpen = () => {
    if (!open) fetchNotifications();
    setOpen(!open);
  };

  const markAsRead = async (id: string) => {
    try {
      await api.patch(`/manager/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
      onRefresh();
    } catch {}
  };

  const markAllAsRead = async () => {
    try {
      await api.patch("/manager/notifications/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      onRefresh();
    } catch {}
  };

  const getIcon = (type: NotificationType) => {
    switch (type) {
      case "NEW_ORDER": return <ShoppingBag className="w-4 h-4 text-blue-500" />;
      case "ORDER_STATUS_CHANGE": return <AlertTriangle className="w-4 h-4 text-orange-500" />;
      case "LOW_STOCK": return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case "REVIEW": return <Star className="w-4 h-4 text-yellow-500" />;
      case "SYSTEM": return <CheckCircle className="w-4 h-4 text-green-500" />;
      default: return <Bell className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={toggleOpen}
        className="relative p-2 text-gray-600 dark:text-gray-300 hover:text-[#E8181B] dark:hover:text-[#E8181B] transition-colors rounded-xl hover:bg-gray-100 dark:hover:bg-[#2D2D2D]"
        title="Notifications"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 bg-[#E8181B] text-white text-[10px] font-bold min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1 animate-pulse">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-[380px] bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-2xl border border-gray-100 dark:border-[#2D2D2D] overflow-hidden z-50">
          <div className="p-4 border-b border-gray-100 dark:border-[#2D2D2D] flex justify-between items-center">
            <h3 className="font-bold text-gray-900 dark:text-white text-sm">
              Notifications
              {unreadCount > 0 && (
                <span className="ml-2 text-xs bg-[#E8181B] text-white px-2 py-0.5 rounded-full">
                  {unreadCount}
                </span>
              )}
            </h3>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-xs text-[#E8181B] hover:text-red-700 font-medium flex items-center gap-1"
              >
                <Check className="w-3 h-3" /> Tout lire
              </button>
            )}
          </div>

          <div className="max-h-[400px] overflow-y-auto">
            {loading ? (
              <div className="p-8 text-center text-gray-400 text-sm">Chargement...</div>
            ) : notifications.length === 0 ? (
              <div className="p-8 text-center text-gray-400 text-sm">
                <Bell className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                Aucune notification
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-3 flex gap-3 border-b border-gray-50 dark:border-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors ${
                    !n.isRead ? "bg-red-50/30 dark:bg-red-900/5" : ""
                  }`}
                >
                  <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-gray-100 dark:bg-gray-800">
                    {getIcon(n.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${!n.isRead ? "text-gray-900 dark:text-white" : "text-gray-600 dark:text-gray-400"}`}>
                      {n.title}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 truncate mt-0.5">
                      {n.message}
                    </p>
                    <span className="text-[10px] text-gray-400 mt-1 block">
                      {new Date(n.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                  {!n.isRead && (
                    <button
                      onClick={() => markAsRead(n.id)}
                      className="p-1 text-gray-400 hover:text-[#E8181B] shrink-0"
                      title="Marquer comme lu"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="p-3 border-t border-gray-100 dark:border-[#2D2D2D]">
            <a
              href="/dashboard/notifications"
              onClick={() => setOpen(false)}
              className="block text-center text-sm text-[#E8181B] hover:text-red-700 font-medium"
            >
              Voir toutes les notifications
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
