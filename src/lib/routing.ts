import type { Coordinates, RouteInfo } from "./types";

/**
 * Free routing via the public OSRM demo server.
 * For production use you should host your own OSRM or swap in
 * Google Distance Matrix / Mapbox Directions.
 */
const OSRM = "https://router.project-osrm.org";

const OSRM_TIMEOUT_MS = 6000;

export async function getRoute(
  from: Coordinates,
  to: Coordinates,
): Promise<RouteInfo> {
  const url = `${OSRM}/route/v1/driving/${from.longitude},${from.latitude};${to.longitude},${to.latitude}?overview=false`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), OSRM_TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`Routing failed: ${res.status}`);
    }
    const data: {
      code: string;
      routes?: Array<{ distance: number; duration: number }>;
    } = await res.json();
    if (data.code !== "Ok" || !data.routes || data.routes.length === 0) {
      throw new Error("No route found between those points.");
    }
    const r = data.routes[0];
    return {
      distanceKm: +(r.distance / 1000).toFixed(2),
      durationMin: Math.round(r.duration / 60),
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Haversine fallback if network routing fails. Gives straight-line distance
 * and a rough urban-driving time estimate (assume ~25 km/h average).
 */
export function haversineRoute(
  from: Coordinates,
  to: Coordinates,
): RouteInfo {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371; // km
  const dLat = toRad(to.latitude - from.latitude);
  const dLon = toRad(to.longitude - from.longitude);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from.latitude)) *
      Math.cos(toRad(to.latitude)) *
      Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  // Multiply by 1.3 to approximate road distance vs straight line.
  const distanceKm = +(R * c * 1.3).toFixed(2);
  const durationMin = Math.max(5, Math.round((distanceKm / 25) * 60));
  return { distanceKm, durationMin };
}
