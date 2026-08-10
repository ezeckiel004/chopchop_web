"use client";

import { useEffect, useCallback, useRef, useState } from "react";
import { connectSocket } from "@/lib/socket";
import { useAuthStore } from "@/store/auth";
import { api } from "@/lib/api";

interface PushNotification {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export function usePushNotifications() {
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [unreadCount, setUnreadCount] = useState(0);
  const soundEnabled = useRef(true);
  const { accessToken, user } = useAuthStore();
  const [restaurantId, setRestaurantId] = useState<string | null>(null);

  // Fetch restaurant ID for managers/staff
  useEffect(() => {
    if ((user?.role === "MANAGER" || user?.role === "STAFF") && accessToken) {
      api.get<any>("/manager/settings").then((data) => {
        if (data?.restaurant?.id) {
          setRestaurantId(data.restaurant.id);
        }
      }).catch(() => {});
    }
  }, [user?.role, accessToken]);

  // Request browser notification permission
  const requestPermission = useCallback(async () => {
    if (!("Notification" in window)) return "denied";
    const result = await Notification.requestPermission();
    setPermission(result);
    return result;
  }, []);

  // Show browser notification
  const showBrowserNotification = useCallback((title: string, body: string) => {
    if (Notification.permission === "granted") {
      try {
        const notif = new Notification(title, {
          body,
          icon: "/chopchop_logo_1783116873430.png",
          tag: "chopchop-notification",
        });
        notif.onclick = () => {
          window.focus();
          notif.close();
        };
      } catch {}
    }
  }, []);

  // Play alert sound
  const playSound = useCallback(() => {
    if (!soundEnabled.current) return;
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 800;
      gain.gain.value = 0.1;
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
      setTimeout(() => {
        try {
          const ctx2 = new AudioContext();
          const osc2 = ctx2.createOscillator();
          const gain2 = ctx2.createGain();
          osc2.connect(gain2);
          gain2.connect(ctx2.destination);
          osc2.frequency.value = 1000;
          gain2.gain.value = 0.1;
          osc2.start();
          osc2.stop(ctx2.currentTime + 0.15);
        } catch {}
      }, 150);
    } catch {}
  }, []);

  // Fetch unread count
  const fetchUnreadCount = useCallback(async () => {
    if (!accessToken) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "https://chopchop-api-aw55s4st.pandastack.app"}/manager/notifications/unread-count`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.ok) {
        const data = await res.json();
        setUnreadCount(data.count ?? 0);
      }
    } catch {}
  }, [accessToken]);

  // Connect to WebSocket and listen for notifications
  useEffect(() => {
    if (!restaurantId || !accessToken) return;

    const socket = connectSocket(restaurantId);

    socket.on("notification:new", (notification: PushNotification) => {
      setUnreadCount((prev) => prev + 1);
      showBrowserNotification(notification.title, notification.message);
      playSound();
    });

    socket.on("order:new", () => {
      setUnreadCount((prev) => prev + 1);
    });

    fetchUnreadCount();

    return () => {
      socket.off("notification:new");
      socket.off("order:new");
    };
  }, [restaurantId, accessToken, showBrowserNotification, playSound, fetchUnreadCount]);

  // Check permission on mount
  useEffect(() => {
    if ("Notification" in window) {
      setPermission(Notification.permission);
    }
  }, []);

  const toggleSound = useCallback(() => {
    soundEnabled.current = !soundEnabled.current;
  }, []);

  return {
    permission,
    requestPermission,
    unreadCount,
    toggleSound,
    soundEnabled,
    fetchUnreadCount,
  };
}
