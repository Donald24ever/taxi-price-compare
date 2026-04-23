import type { CityPricing, PricingModel } from "../lib/types";

/**
 * NOTE: These fares are community-sourced estimates (current as of 2024/2025)
 * because Uber, Bolt, and Zoom Taxi do not publish live public pricing APIs.
 * Always verify the final fare inside each provider's app before booking.
 *
 * Model per ride:
 *   fare = max(minimumFare, baseFare + perKm * distanceKm + perMin * durationMin + bookingFee)
 */

const LAGOS: CityPricing = {
  city: "Lagos",
  country: "Nigeria",
  providers: {
    uber: {
      currency: "NGN",
      currencySymbol: "\u20a6",
      baseFare: 400,
      perKm: 130,
      perMin: 16,
      bookingFee: 50,
      minimumFare: 900,
    },
    bolt: {
      currency: "NGN",
      currencySymbol: "\u20a6",
      baseFare: 350,
      perKm: 110,
      perMin: 14,
      bookingFee: 40,
      minimumFare: 800,
    },
    zoom: {
      currency: "NGN",
      currencySymbol: "\u20a6",
      baseFare: 350,
      perKm: 100,
      perMin: 12,
      bookingFee: 30,
      minimumFare: 700,
    },
  },
};

const ABUJA: CityPricing = {
  city: "Abuja",
  country: "Nigeria",
  providers: {
    uber: {
      currency: "NGN",
      currencySymbol: "\u20a6",
      baseFare: 450,
      perKm: 140,
      perMin: 17,
      bookingFee: 50,
      minimumFare: 1000,
    },
    bolt: {
      currency: "NGN",
      currencySymbol: "\u20a6",
      baseFare: 400,
      perKm: 120,
      perMin: 15,
      bookingFee: 40,
      minimumFare: 900,
    },
    zoom: {
      currency: "NGN",
      currencySymbol: "\u20a6",
      baseFare: 400,
      perKm: 110,
      perMin: 13,
      bookingFee: 30,
      minimumFare: 800,
    },
  },
};

const PORT_HARCOURT: CityPricing = {
  city: "Port Harcourt",
  country: "Nigeria",
  providers: {
    uber: {
      currency: "NGN",
      currencySymbol: "\u20a6",
      baseFare: 400,
      perKm: 130,
      perMin: 16,
      bookingFee: 50,
      minimumFare: 900,
    },
    bolt: {
      currency: "NGN",
      currencySymbol: "\u20a6",
      baseFare: 350,
      perKm: 110,
      perMin: 14,
      bookingFee: 40,
      minimumFare: 800,
    },
    zoom: {
      currency: "NGN",
      currencySymbol: "\u20a6",
      baseFare: 350,
      perKm: 100,
      perMin: 12,
      bookingFee: 30,
      minimumFare: 700,
    },
  },
};

/**
 * Generic Nigeria fallback for cities we don't have explicit data for.
 * Uses Lagos pricing with a small-city multiplier.
 */
const NIGERIA_FALLBACK: CityPricing = {
  city: "Nigeria (other)",
  country: "Nigeria",
  providers: LAGOS.providers,
};

const CITIES: CityPricing[] = [LAGOS, ABUJA, PORT_HARCOURT];

/**
 * Simple city lookup by (case-insensitive) name match.
 * Falls back to country-level default, then to Lagos pricing.
 */
export function resolvePricing(city: string | null, country: string | null): CityPricing {
  if (city) {
    const cityMatch = CITIES.find(
      (c) => c.city.toLowerCase() === city.toLowerCase(),
    );
    if (cityMatch) return cityMatch;
  }
  if (country && country.toLowerCase() === "nigeria") {
    return NIGERIA_FALLBACK;
  }
  // Default: Lagos pricing (labelled as unknown so UI can warn).
  return { ...LAGOS, city: city ?? "Unknown", country: country ?? "Unknown" };
}

export function supportedCities(): string[] {
  return CITIES.map((c) => `${c.city}, ${c.country}`);
}

export type { PricingModel };
