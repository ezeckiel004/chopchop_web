"use client";

import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

export function getSocket(restaurantId: string, token?: string): Socket {
  if (socket && socket.connected) return socket;

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://chopchop-api-t158.onrender.com";

  socket = io(apiUrl, {
    transports: ["polling", "websocket"],
    withCredentials: true,
    autoConnect: false,
    auth: token ? { token } : undefined,
    query: restaurantId ? { restaurantId } : undefined,
  });

  return socket;
}

export function connectSocket(restaurantId: string, token?: string): Socket {
  const s = getSocket(restaurantId, token);
  if (!s.connected) {
    s.connect();
  }
  return s;
}

export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
