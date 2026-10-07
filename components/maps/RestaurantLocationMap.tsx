"use client";

import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapPin, Navigation, ExternalLink } from "lucide-react";

interface RestaurantLocationMapProps {
  name: string;
  address: string;
  city: string;
  latitude?: number | null;
  longitude?: number | null;
  themeColor?: string;
}

export default function RestaurantLocationMap({
  name,
  address,
  city,
  latitude,
  longitude,
  themeColor = "#E8181B",
}: RestaurantLocationMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  // Default coordinates: Cotonou
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({
    lat: latitude || 6.3654,
    lng: longitude || 2.4183,
  });

  useEffect(() => {
    // If coords are provided, use them
    if (latitude && longitude) {
      setCoords({ lat: latitude, lng: longitude });
      return;
    }

    // Otherwise geocode address via Nominatim OpenStreetMap (100% free, 0 key)
    const query = `${address}, ${city}`.trim();
    if (query) {
      fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`,
        { headers: { "Accept-Language": "fr" } }
      )
        .then((res) => res.json())
        .then((data) => {
          if (data && data.length > 0) {
            setCoords({
              lat: parseFloat(data[0].lat),
              lng: parseFloat(data[0].lon),
            });
          }
        })
        .catch(() => {});
    }
  }, [address, city, latitude, longitude]);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Cleanup previous instance if any
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapContainerRef.current, {
      center: [coords.lat, coords.lng],
      zoom: 15,
      zoomControl: true,
      scrollWheelZoom: false,
    });
    mapInstanceRef.current = map;

    // 100% Free OpenStreetMap standard tiles (Zero API key required)
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    // Custom themed pin
    const pinIcon = L.divIcon({
      className: "custom-restaurant-pin",
      html: `
        <div style="
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          transform: translate(-50%, -100%);
        ">
          <div style="
            background: ${themeColor};
            width: 44px;
            height: 44px;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 6px 18px rgba(0,0,0,0.35);
            border: 3px solid white;
          ">
            <span style="transform: rotate(45deg); font-size: 20px;">🍴</span>
          </div>
          <div style="
            width: 14px;
            height: 5px;
            background: rgba(0,0,0,0.3);
            border-radius: 50%;
            margin-top: -2px;
            filter: blur(1px);
          "></div>
        </div>
      `,
      iconSize: [0, 0],
      iconAnchor: [0, 0],
    });

    const marker = L.marker([coords.lat, coords.lng], { icon: pinIcon }).addTo(map);

    marker.bindPopup(`
      <div style="text-align: center; font-family: sans-serif; padding: 4px;">
        <strong style="font-size: 14px; color: #111;">${name}</strong>
        <p style="margin: 4px 0 0; font-size: 12px; color: #666;">${address}, ${city}</p>
      </div>
    `);

    setTimeout(() => {
      map.invalidateSize();
    }, 250);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [coords, name, address, city, themeColor]);

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${name} ${address} ${city}`
  )}`;

  return (
    <div className="relative w-full h-full min-h-[450px] rounded-3xl overflow-hidden shadow-2xl border-4 border-white/5 bg-gray-900">
      <div ref={mapContainerRef} className="w-full h-full min-h-[450px] z-0" />

      {/* Floating Directions Button */}
      <div className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 z-[400] flex gap-2">
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2.5 bg-white/95 hover:bg-white text-gray-900 rounded-2xl text-xs font-bold shadow-lg backdrop-blur-sm flex items-center justify-center gap-1.5 transition-all hover:scale-105"
        >
          <Navigation className="w-3.5 h-3.5 text-[#E8181B]" />
          <span>Itinéraire GPS</span>
          <ExternalLink className="w-3 h-3 text-gray-400" />
        </a>
      </div>
    </div>
  );
}
