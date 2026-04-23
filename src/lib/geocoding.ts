import type { Coordinates, Place } from "./types";

/**
 * Free reverse / forward geocoding via OpenStreetMap Nominatim.
 * Per their usage policy, we send a descriptive User-Agent and rate-limit
 * to <=1 req/sec. For heavier usage, swap in Google/Mapbox.
 */
const USER_AGENT = "taxi-price-compare/1.0 (https://github.com/Donald24ever/taxi-price-compare)";
const NOMINATIM = "https://nominatim.openstreetmap.org";
const REQUEST_TIMEOUT_MS = 8000;

async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: { ...init.headers, Accept: "application/json" },
    });
  } finally {
    clearTimeout(timer);
  }
}

export type ReverseGeocodeResult = {
  label: string;
  city: string | null;
  country: string | null;
};

export async function reverseGeocode(
  coords: Coordinates,
): Promise<ReverseGeocodeResult> {
  const url = `${NOMINATIM}/reverse?format=json&lat=${coords.latitude}&lon=${coords.longitude}&zoom=14&addressdetails=1`;
  const res = await fetchWithTimeout(url, {
    headers: { "User-Agent": USER_AGENT },
  });
  if (!res.ok) {
    throw new Error(`Reverse geocode failed: ${res.status}`);
  }
  const data: {
    display_name?: string;
    address?: {
      city?: string;
      town?: string;
      village?: string;
      state?: string;
      country?: string;
      suburb?: string;
      neighbourhood?: string;
    };
  } = await res.json();
  const addr = data.address ?? {};
  const city =
    addr.city ?? addr.town ?? addr.village ?? addr.suburb ?? addr.state ?? null;
  return {
    label: data.display_name ?? `${coords.latitude}, ${coords.longitude}`,
    city,
    country: addr.country ?? null,
  };
}

export async function searchPlaces(
  query: string,
  near?: Coordinates,
): Promise<Place[]> {
  const q = query.trim();
  if (q.length < 3) return [];
  const params = new URLSearchParams({
    format: "json",
    q,
    limit: "8",
    addressdetails: "0",
  });
  if (near) {
    // Bias results toward the user's area via viewbox (~0.5 deg around point).
    const d = 0.5;
    params.set(
      "viewbox",
      `${near.longitude - d},${near.latitude + d},${near.longitude + d},${near.latitude - d}`,
    );
    params.set("bounded", "0");
  }
  const res = await fetchWithTimeout(`${NOMINATIM}/search?${params.toString()}`, {
    headers: { "User-Agent": USER_AGENT },
  });
  if (!res.ok) {
    throw new Error(`Search failed: ${res.status}`);
  }
  const rows: Array<{ display_name: string; lat: string; lon: string }> =
    await res.json();
  return rows.map((r) => ({
    label: r.display_name,
    coords: {
      latitude: parseFloat(r.lat),
      longitude: parseFloat(r.lon),
    },
  }));
}
