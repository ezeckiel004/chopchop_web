"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface AddressPickerMapProps {
  lat: number;
  lng: number;
  onLocationChange: (lat: number, lng: number) => void;
}

export default function AddressPickerMap({
  lat,
  lng,
  onLocationChange,
}: AddressPickerMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Initialize Leaflet Map
    const map = L.map(mapContainerRef.current, {
      center: [lat, lng],
      zoom: 16,
      zoomControl: true,
    });
    mapInstanceRef.current = map;

    // CartoDB Voyager tiles (Crisp, modern, 100% free)
    L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: "abcd",
      maxZoom: 19,
    }).addTo(map);

    // Custom modern pin
    const pinIcon = L.divIcon({
      className: "custom-address-pin",
      html: `
        <div style="
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          transform: translate(-50%, -100%);
        ">
          <div style="
            background: #E8181B;
            width: 44px;
            height: 44px;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 6px 16px rgba(232, 24, 27, 0.45);
            border: 3px solid white;
            cursor: grab;
          ">
            <span style="transform: rotate(45deg); font-size: 20px;">📍</span>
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

    // Create Draggable Marker
    const marker = L.marker([lat, lng], {
      icon: pinIcon,
      draggable: true,
    }).addTo(map);
    markerRef.current = marker;

    marker.on("dragend", () => {
      const pos = marker.getLatLng();
      onLocationChange(pos.lat, pos.lng);
    });

    // Click anywhere on map to move the marker
    map.on("click", (e: L.LeafletMouseEvent) => {
      marker.setLatLng(e.latlng);
      map.panTo(e.latlng, { animate: true });
      onLocationChange(e.latlng.lat, e.latlng.lng);
    });

    // Force map resize check in case modal animation affected dimensions
    setTimeout(() => {
      map.invalidateSize();
    }, 250);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update marker position and center when props change from search or geolocation
  useEffect(() => {
    if (mapInstanceRef.current && markerRef.current) {
      const currentPos = markerRef.current.getLatLng();
      const dist = Math.hypot(currentPos.lat - lat, currentPos.lng - lng);
      if (dist > 0.0001) {
        markerRef.current.setLatLng([lat, lng]);
        mapInstanceRef.current.flyTo([lat, lng], 16, { animate: true, duration: 1 });
      }
    }
  }, [lat, lng]);

  return <div ref={mapContainerRef} className="w-full h-full min-h-[380px] rounded-2xl overflow-hidden z-0" />;
}
