"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface PointLocation {
  lat: number;
  lng: number;
  label?: string;
  sublabel?: string;
}

interface LiveDeliveryMapProps {
  restaurantLocation: PointLocation;
  deliveryLocation: PointLocation;
  driverLocation?: PointLocation | null;
  driverName?: string;
  driverPhone?: string;
  driverVehicle?: string;
  deliveryStatus?: "ASSIGNED" | "PICKED_UP" | "DELIVERED" | null;
}

export default function LiveDeliveryMap({
  restaurantLocation,
  deliveryLocation,
  driverLocation,
  driverName = "Livreur",
  driverPhone,
  driverVehicle = "MOTO",
  deliveryStatus = "PICKED_UP",
}: LiveDeliveryMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const driverMarkerRef = useRef<L.Marker | null>(null);
  const routeLineRef = useRef<L.Polyline | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Center coordinates (fallback to Restaurant or Cotonou)
    const initialLat = restaurantLocation?.lat || 6.3654;
    const initialLng = restaurantLocation?.lng || 2.4183;

    // Initialize Leaflet Map
    const map = L.map(mapContainerRef.current, {
      center: [initialLat, initialLng],
      zoom: 14,
      zoomControl: true,
    });
    mapInstanceRef.current = map;

    // High quality OpenStreetMap / CartoDB Voyager tiles (100% Free, Crisp, Fast)
    L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: "abcd",
      maxZoom: 19,
    }).addTo(map);

    // Custom Icon Helpers
    const createRestaurantIcon = () =>
      L.divIcon({
        className: "custom-pin",
        html: `
          <div style="
            background: #E8181B;
            width: 38px;
            height: 38px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 4px 14px rgba(232, 24, 27, 0.5);
            border: 3px solid white;
            color: white;
            font-size: 18px;
          ">
            🏪
          </div>
        `,
        iconSize: [38, 38],
        iconAnchor: [19, 19],
      });

    const createDeliveryIcon = () =>
      L.divIcon({
        className: "custom-pin",
        html: `
          <div style="
            background: #10B981;
            width: 38px;
            height: 38px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 4px 14px rgba(16, 185, 129, 0.5);
            border: 3px solid white;
            color: white;
            font-size: 18px;
          ">
            🏠
          </div>
        `,
        iconSize: [38, 38],
        iconAnchor: [19, 19],
      });

    const createDriverIcon = () =>
      L.divIcon({
        className: "custom-driver-pin",
        html: `
          <div style="position: relative; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center;">
            <div style="
              position: absolute;
              width: 100%;
              height: 100%;
              border-radius: 50%;
              background: rgba(232, 24, 27, 0.35);
              animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;
            "></div>
            <div style="
              background: #1A1A1A;
              width: 40px;
              height: 40px;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
              border: 3px solid #E8181B;
              font-size: 20px;
              z-index: 10;
            ">
              🛵
            </div>
          </div>
        `,
        iconSize: [44, 44],
        iconAnchor: [22, 22],
      });

    // 1. Restaurant Marker
    const restoMarker = L.marker([restaurantLocation.lat, restaurantLocation.lng], {
      icon: createRestaurantIcon(),
    }).addTo(map);

    restoMarker.bindPopup(`
      <div style="font-family: inherit; padding: 4px;">
        <strong style="color: #E8181B; font-size: 13px;">🏪 ${restaurantLocation.label || "Restaurant"}</strong>
        <p style="margin: 2px 0 0; font-size: 11px; color: #666;">${restaurantLocation.sublabel || "Point de retrait"}</p>
      </div>
    `);

    // 2. Customer Destination Marker
    const destMarker = L.marker([deliveryLocation.lat, deliveryLocation.lng], {
      icon: createDeliveryIcon(),
    }).addTo(map);

    destMarker.bindPopup(`
      <div style="font-family: inherit; padding: 4px;">
        <strong style="color: #10B981; font-size: 13px;">🏠 ${deliveryLocation.label || "Destination"}</strong>
        <p style="margin: 2px 0 0; font-size: 11px; color: #666;">${deliveryLocation.sublabel || "Adresse de livraison"}</p>
      </div>
    `);

    // 3. Driver Marker (if present)
    if (driverLocation && driverLocation.lat && driverLocation.lng) {
      const driverMarker = L.marker([driverLocation.lat, driverLocation.lng], {
        icon: createDriverIcon(),
      }).addTo(map);

      driverMarker.bindPopup(`
        <div style="font-family: inherit; padding: 4px;">
          <strong style="font-size: 13px;">🛵 ${driverName}</strong>
          <p style="margin: 2px 0 0; font-size: 11px; color: #666;">${driverVehicle} • En cours de livraison</p>
          ${driverPhone ? `<p style="margin: 4px 0 0; font-size: 11px; font-weight: bold; color: #E8181B;">📞 ${driverPhone}</p>` : ""}
        </div>
      `);
      driverMarkerRef.current = driverMarker;
    }

    // 4. Route Polyline
    const points: [number, number][] = [];
    points.push([restaurantLocation.lat, restaurantLocation.lng]);
    if (driverLocation?.lat && driverLocation?.lng) {
      points.push([driverLocation.lat, driverLocation.lng]);
    }
    points.push([deliveryLocation.lat, deliveryLocation.lng]);

    const polyline = L.polyline(points, {
      color: "#E8181B",
      weight: 4,
      dashArray: "8, 8",
      opacity: 0.85,
    }).addTo(map);
    routeLineRef.current = polyline;

    // Auto-fit all bounds
    const bounds = L.latLngBounds(points);
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 16 });

    // Cleanup on unmount
    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update Driver Location dynamically when coordinates change
  useEffect(() => {
    if (!mapInstanceRef.current || !driverLocation?.lat || !driverLocation?.lng) return;

    if (driverMarkerRef.current) {
      driverMarkerRef.current.setLatLng([driverLocation.lat, driverLocation.lng]);
    }

    // Update Polyline
    if (routeLineRef.current) {
      const newPoints: [number, number][] = [
        [restaurantLocation.lat, restaurantLocation.lng],
        [driverLocation.lat, driverLocation.lng],
        [deliveryLocation.lat, deliveryLocation.lng],
      ];
      routeLineRef.current.setLatLngs(newPoints);
    }
  }, [driverLocation?.lat, driverLocation?.lng]);

  return (
    <div className="relative w-full h-full min-h-[350px] rounded-3xl overflow-hidden shadow-inner border border-gray-200 dark:border-[#2D2D2D]">
      <div ref={mapContainerRef} className="w-full h-full min-h-[350px] z-0" />

      {/* Floating Status Badge */}
      <div className="absolute top-4 left-4 z-[500] bg-white/95 dark:bg-[#1A1A1A]/95 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-800 flex items-center gap-3">
        <span className="w-3 h-3 rounded-full bg-[#E8181B] animate-ping shrink-0" />
        <div>
          <p className="text-xs font-black text-gray-900 dark:text-white leading-tight">
            {deliveryStatus === "PICKED_UP"
              ? "Livreur en route vers votre adresse 🛵"
              : deliveryStatus === "ASSIGNED"
              ? "Livreur en route vers le restaurant 🏪"
              : "Suivi en direct de votre commande"}
          </p>
          <p className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">
            {driverName ? `${driverName} (${driverVehicle})` : "En attente d'attribution"}
          </p>
        </div>
      </div>
    </div>
  );
}
