"use client";

import { useState, useCallback, useEffect } from "react";

export interface Coordinates {
  lat: number;
  lng: number;
}

export type GeolocationStatus =
  | "idle"
  | "locating"
  | "granted"
  | "denied"
  | "unsupported";

/**
 * Haversine formula to compute distance in km between two geo points
 */
export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's mean radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

/**
 * Format distance cleanly: e.g. "800 m" or "5,4 km"
 */
export function formatDistance(distKm: number): string {
  if (distKm < 1) {
    const meters = Math.round(distKm * 1000);
    return `${meters} m`;
  }
  return `${distKm.toFixed(1).replace(".", ",")} km`;
}

export function useGeolocation(autoRequest: boolean = true) {
  const [coords, setCoords] = useState<Coordinates | null>(null);
  const [status, setStatus] = useState<GeolocationStatus>("idle");
  const [message, setMessage] = useState<string>("");

  const requestLocation = useCallback(() => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      setStatus("unsupported");
      setMessage("La géolocalisation n'est pas supportée par votre navigateur.");
      return;
    }

    setStatus("locating");
    setMessage("Détection de votre position en cours...");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const userCoords: Coordinates = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setCoords(userCoords);
        setStatus("granted");
        setMessage("Position détectée avec succès");
      },
      (error) => {
        setStatus("denied");
        if (error.code === error.PERMISSION_DENIED) {
          setMessage("Accès à la position refusé.");
        } else {
          setMessage("Position indisponible temporairement.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, []);

  useEffect(() => {
    if (autoRequest) {
      requestLocation();
    }
  }, [autoRequest, requestLocation]);

  return {
    coords,
    status,
    message,
    requestLocation,
    setCoords,
  };
}
