"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { X, Phone, MapPin, Bike, CheckCircle2, Clock, RefreshCw } from "lucide-react";
import { api } from "@/lib/api";
import { io, Socket } from "socket.io-client";

// Dynamically import map with SSR disabled for Leaflet
const LiveDeliveryMap = dynamic(() => import("@/components/maps/LiveDeliveryMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[350px] bg-gray-100 dark:bg-[#111111] rounded-3xl flex items-center justify-center animate-pulse">
      <div className="flex flex-col items-center gap-2 text-gray-400">
        <div className="w-8 h-8 border-3 border-[#E8181B] border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-semibold">Chargement de la carte interactive...</span>
      </div>
    </div>
  ),
});

interface DeliveryTrackingModalProps {
  orderId: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function DeliveryTrackingModal({
  orderId,
  isOpen,
  onClose,
}: DeliveryTrackingModalProps) {
  const [trackingData, setTrackingData] = useState<any>(null);
  const [driverLocation, setDriverLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTracking = async () => {
    try {
      const data = await api.get<any>(`/drivers/tracking/${orderId}`);
      setTrackingData(data);
      if (data.driver?.lat && data.driver?.lng) {
        setDriverLocation({ lat: data.driver.lat, lng: data.driver.lng });
      } else {
        // Fallback: estimate driver slightly offset from restaurant towards customer
        const restoLat = data.restaurant?.lat || 6.3654;
        const restoLng = data.restaurant?.lng || 2.4183;
        setDriverLocation({ lat: restoLat + 0.003, lng: restoLng + 0.002 });
      }
    } catch (err: any) {
      setError(err.message || "Impossible de charger les données de suivi");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen || !orderId) return;

    fetchTracking();

    // Setup WebSocket connection to listen for live driver GPS updates
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://chopchop-api-t158.onrender.com";
    let socket: Socket | null = null;

    try {
      socket = io(apiUrl, { transports: ["websocket", "polling"] });

      socket.on("connect", () => {
        socket?.emit("join:order", { orderId });
      });

      socket.on("driver:location", (payload: any) => {
        if (payload?.lat && payload?.lng) {
          setDriverLocation({ lat: payload.lat, lng: payload.lng });
        }
        if (payload?.status) {
          setTrackingData((prev: any) => (prev ? { ...prev, deliveryStatus: payload.status } : prev));
        }
      });
    } catch (e) {
      console.warn("WebSocket live tracking error:", e);
    }

    return () => {
      if (socket) {
        socket.emit("leave:order", { orderId });
        socket.disconnect();
      }
    };
  }, [isOpen, orderId]);

  if (!isOpen) return null;

  const currentStatus = trackingData?.deliveryStatus || (trackingData?.status === "DELIVERED" ? "DELIVERED" : "ASSIGNED");

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#1A1A1A] rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto no-scrollbar shadow-2xl border border-gray-100 dark:border-[#2D2D2D] relative flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-gray-100 dark:border-[#2D2D2D] flex items-center justify-between sticky top-0 bg-white/95 dark:bg-[#1A1A1A]/95 backdrop-blur-md z-10">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Suivi en direct</span>
            <h2 className="text-xl font-black text-gray-900 dark:text-white flex items-center gap-2">
              Commande #{trackingData?.orderNumber || "..."}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchTracking}
              title="Actualiser"
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-white rounded-full hover:bg-gray-100 dark:hover:bg-[#2D2D2D] transition-colors"
            >
              <RefreshCw size={18} />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-white rounded-full hover:bg-gray-100 dark:hover:bg-[#2D2D2D] transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-5 space-y-5">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3">
              <div className="w-10 h-10 border-3 border-[#E8181B] border-t-transparent rounded-full animate-spin" />
              <p className="text-sm font-semibold text-gray-400">Recherche du livreur et des coordonnées GPS...</p>
            </div>
          ) : error ? (
            <div className="p-6 bg-red-50 dark:bg-red-900/20 text-red-600 rounded-2xl text-center text-sm font-semibold">
              {error}
            </div>
          ) : (
            <>
              {/* Stepper Progress */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "ASSIGNED", label: "Acceptée", icon: Clock },
                  { id: "PICKED_UP", label: "En route", icon: Bike },
                  { id: "DELIVERED", label: "Livrée", icon: CheckCircle2 },
                ].map((step, idx) => {
                  const isDone =
                    currentStatus === "DELIVERED" ||
                    (currentStatus === "PICKED_UP" && (step.id === "ASSIGNED" || step.id === "PICKED_UP")) ||
                    (currentStatus === "ASSIGNED" && step.id === "ASSIGNED");
                  const isCurrent = currentStatus === step.id;

                  return (
                    <div
                      key={step.id}
                      className={`p-3 rounded-2xl border text-center transition-all ${
                        isCurrent
                          ? "bg-red-50 dark:bg-red-950/20 border-[#E8181B] text-[#E8181B]"
                          : isDone
                          ? "bg-green-50 dark:bg-green-950/20 border-green-300 dark:border-green-800 text-green-700 dark:text-green-400"
                          : "bg-gray-50 dark:bg-[#111111] border-gray-200 dark:border-[#2D2D2D] text-gray-400"
                      }`}
                    >
                      <step.icon size={18} className="mx-auto mb-1" />
                      <span className="text-xs font-bold block">{step.label}</span>
                    </div>
                  );
                })}
              </div>

              {/* Live Interactive Map */}
              <div className="h-[360px] w-full">
                <LiveDeliveryMap
                  restaurantLocation={{
                    lat: trackingData?.restaurant?.lat || 6.3654,
                    lng: trackingData?.restaurant?.lng || 2.4183,
                    label: trackingData?.restaurant?.name || "Restaurant",
                    sublabel: trackingData?.restaurant?.address,
                  }}
                  deliveryLocation={{
                    // Estimated coordinates offset if exact GPS not parsed
                    lat: (trackingData?.restaurant?.lat || 6.3654) + 0.009,
                    lng: (trackingData?.restaurant?.lng || 2.4183) + 0.007,
                    label: trackingData?.customer?.name || "Destination",
                    sublabel: trackingData?.deliveryAddress,
                  }}
                  driverLocation={driverLocation}
                  driverName={trackingData?.driver?.name || "Livreur ChopChop"}
                  driverPhone={trackingData?.driver?.phone}
                  driverVehicle={trackingData?.driver?.vehicleType || "MOTO"}
                  deliveryStatus={currentStatus}
                />
              </div>

              {/* Driver Card */}
              {trackingData?.driver ? (
                <div className="bg-gray-50 dark:bg-[#111111] p-4 rounded-2xl border border-gray-100 dark:border-[#2D2D2D] flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#E8181B] to-[#FF6B35] text-white flex items-center justify-center font-black text-xl shadow-md">
                      🛵
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-gray-900 dark:text-white">
                        {trackingData.driver.name}
                      </h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Véhicule : <strong className="text-[#E8181B]">{trackingData.driver.vehicleType}</strong> • Livreur partenaire
                      </p>
                    </div>
                  </div>

                  {trackingData.driver.phone && (
                    <a
                      href={`tel:${trackingData.driver.phone}`}
                      className="px-4 py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-md shadow-green-500/20 transition-all shrink-0"
                    >
                      <Phone size={14} /> Appeler
                    </a>
                  )}
                </div>
              ) : (
                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-4 rounded-2xl text-xs text-amber-800 dark:text-amber-300 font-medium text-center">
                  ⏳ La commande est en cours de préparation en cuisine. Un livreur va bientôt la prendre en charge.
                </div>
              )}

              {/* Addresses Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 bg-gray-50 dark:bg-[#111111] rounded-2xl border border-gray-100 dark:border-[#2D2D2D]">
                  <span className="font-bold text-gray-400 uppercase text-[10px] block mb-1">Point de retrait</span>
                  <p className="font-bold text-gray-900 dark:text-white flex items-start gap-1.5">
                    <MapPin size={14} className="text-[#E8181B] shrink-0 mt-0.5" />
                    <span>{trackingData?.restaurant?.name} — {trackingData?.restaurant?.address}</span>
                  </p>
                </div>
                <div className="p-3.5 bg-gray-50 dark:bg-[#111111] rounded-2xl border border-gray-100 dark:border-[#2D2D2D]">
                  <span className="font-bold text-gray-400 uppercase text-[10px] block mb-1">Adresse de livraison</span>
                  <p className="font-bold text-gray-900 dark:text-white flex items-start gap-1.5">
                    <MapPin size={14} className="text-green-500 shrink-0 mt-0.5" />
                    <span>{trackingData?.deliveryAddress}</span>
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
