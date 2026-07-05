"use client";

import { useState, useEffect } from "react";
import { Bell, ShoppingBag, Star, AlertTriangle, CheckCircle, Trash2, Check } from "lucide-react";
import { useAuthStore, API_URL } from "@/store/auth";

type NotificationType = "order" | "review" | "system" | "billing";

type Notification = {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  createdAt: string;
  isRead: boolean;
};

export default function NotificationsContent() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const { accessToken } = useAuthStore();

  const fetchNotifications = async () => {
    try {
      const res = await fetch(`${API_URL}/manager/notifications`, { headers: { 'Authorization': `Bearer ${accessToken}` } });
      if (res.ok) setNotifications(await res.json());
    } catch (e) { console.error(e); }
  };

  useEffect(() => {
    if (accessToken) fetchNotifications();
  }, [accessToken]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const filteredNotifications = notifications.filter(n => {
    if (filter === "unread") return !n.isRead;
    return true;
  });

  const markAsRead = async (id: string) => {
    try {
      await fetch(`${API_URL}/manager/notifications/${id}/read`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
      fetchNotifications();
    } catch (e) { console.error(e); }
  };

  const markAllAsRead = async () => {
    try {
      await fetch(`${API_URL}/manager/notifications/read-all`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
      fetchNotifications();
    } catch (e) { console.error(e); }
  };

  const deleteNotification = async (id: string) => {
    try {
      await fetch(`${API_URL}/manager/notifications/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
      fetchNotifications();
    } catch (e) { console.error(e); }
  };

  const getIcon = (type: NotificationType) => {
    switch (type) {
      case "order": return <ShoppingBag className="w-5 h-5 text-blue-500" />;
      case "review": return <Star className="w-5 h-5 text-yellow-500" />;
      case "system": return <AlertTriangle className="w-5 h-5 text-orange-500" />;
      case "billing": return <CheckCircle className="w-5 h-5 text-green-500" />;
      default: return <Bell className="w-5 h-5 text-gray-500" />;
    }
  };

  const getBgColor = (type: NotificationType) => {
    switch (type) {
      case "order": return "bg-blue-50 dark:bg-blue-900/20";
      case "review": return "bg-yellow-50 dark:bg-yellow-900/20";
      case "system": return "bg-orange-50 dark:bg-orange-900/20";
      case "billing": return "bg-green-50 dark:bg-green-900/20";
      default: return "bg-gray-50 dark:bg-[#1A1A1A]";
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            Notifications
            {unreadCount > 0 && (
              <span className="bg-[#E8181B] text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {unreadCount}
              </span>
            )}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Gérez vos alertes et messages système</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setFilter("all")}
            className={`px-4 py-2 text-sm font-medium rounded-full transition-colors ${filter === "all" ? "bg-gray-900 dark:bg-white text-white dark:text-gray-900" : "bg-gray-100 dark:bg-[#1A1A1A] text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"}`}
          >
            Toutes
          </button>
          <button 
            onClick={() => setFilter("unread")}
            className={`px-4 py-2 text-sm font-medium rounded-full transition-colors ${filter === "unread" ? "bg-gray-900 dark:bg-white text-white dark:text-gray-900" : "bg-gray-100 dark:bg-[#1A1A1A] text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"}`}
          >
            Non lues
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] overflow-hidden">
        <div className="p-4 border-b border-gray-100 dark:border-[#2D2D2D] flex justify-between items-center bg-gray-50 dark:bg-[#1A1A1A]/30">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {filteredNotifications.length} notification{filteredNotifications.length !== 1 && 's'}
          </span>
          {unreadCount > 0 && (
            <button 
              onClick={markAllAsRead}
              className="text-sm text-[#E8181B] hover:text-red-700 font-medium flex items-center gap-1 transition-colors"
            >
              <Check className="w-4 h-4" />
              Tout marquer comme lu
            </button>
          )}
        </div>

        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {filteredNotifications.length === 0 ? (
            <div className="p-12 text-center text-gray-500 dark:text-gray-400 flex flex-col items-center">
              <Bell className="w-12 h-12 mb-4 text-gray-300 dark:text-gray-600" />
              <p>Aucune notification pour le moment.</p>
            </div>
          ) : (
            filteredNotifications.map((notification) => (
              <div 
                key={notification.id} 
                className={`p-4 sm:p-6 flex gap-4 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50 ${!notification.isRead ? "bg-red-50/30 dark:bg-red-900/5" : ""}`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${getBgColor(notification.type)}`}>
                  {getIcon(notification.type)}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1 sm:gap-4 mb-1">
                    <h3 className={`font-semibold truncate ${!notification.isRead ? "text-gray-900 dark:text-white" : "text-gray-700 dark:text-gray-300"}`}>
                      {notification.title}
                    </h3>
                    <span className="text-xs text-gray-500 shrink-0">{new Date(notification.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className={`text-sm ${!notification.isRead ? "text-gray-700 dark:text-gray-300 font-medium" : "text-gray-500 dark:text-gray-400"}`}>
                    {notification.message}
                  </p>
                </div>
                
                <div className="flex flex-col gap-2 shrink-0">
                  {!notification.isRead && (
                    <button 
                      onClick={() => markAsRead(notification.id)}
                      className="p-1.5 text-gray-400 hover:text-[#E8181B] bg-white dark:bg-[#1A1A1A] hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full shadow-sm border border-gray-100 dark:border-[#2D2D2D] transition-colors tooltip-trigger"
                      title="Marquer comme lu"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                  <button 
                    onClick={() => deleteNotification(notification.id)}
                    className="p-1.5 text-gray-400 hover:text-red-500 bg-white dark:bg-[#1A1A1A] hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full shadow-sm border border-gray-100 dark:border-[#2D2D2D] transition-colors tooltip-trigger"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
