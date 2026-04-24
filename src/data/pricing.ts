import type { CityPricing, PricingModel } from "../lib/types";

/**
 * NOTE: These fares are community-sourced estimates (current as of 2024/2025)
 * because Uber, Bolt, and Zoom Taxi do not publish live public pricing APIs.
 * Always verify the final fare inside each provider's app before booking.
 *
 * Model per ride:
 *   fare = max(minimumFare, baseFare + perKm * distanceKm + perMin * durationMin + bookingFee)
 *
 * All amounts are in GBP (£). Rates are derived from published UK per-mile
 * tariffs divided by 1.609 to get per-km values, rounded to 2dp.
 */

const GBP = {
  currency: "GBP",
  currencySymbol: "\u00a3",
  decimals: 2,
} as const;

const LONDON: CityPricing = {
  city: "London",
  country: "United Kingdom",
  providers: {
    uber: {
      ...GBP,
      baseFare: 2.5,
      perKm: 1.1,
      perMin: 0.15,
      bookingFee: 1.0,
      minimumFare: 7.0,
    },
    bolt: {
      ...GBP,
      baseFare: 2.0,
      perKm: 0.95,
      perMin: 0.14,
      bookingFee: 0.8,
      minimumFare: 6.0,
    },
    zoom: {
      ...GBP,
      baseFare: 2.0,
      perKm: 0.9,
      perMin: 0.12,
      bookingFee: 0.5,
      minimumFare: 5.5,
    },
  },
};

const MANCHESTER: CityPricing = {
  city: "Manchester",
  country: "United Kingdom",
  providers: {
    uber: {
      ...GBP,
      baseFare: 2.2,
      perKm: 1.0,
      perMin: 0.14,
      bookingFee: 1.0,
      minimumFare: 6.5,
    },
    bolt: {
      ...GBP,
      baseFare: 1.8,
      perKm: 0.9,
      perMin: 0.13,
      bookingFee: 0.8,
      minimumFare: 5.5,
    },
    zoom: {
      ...GBP,
      baseFare: 1.8,
      perKm: 0.85,
      perMin: 0.11,
      bookingFee: 0.5,
      minimumFare: 5.0,
    },
  },
};

const BIRMINGHAM: CityPricing = {
  city: "Birmingham",
  country: "United Kingdom",
  providers: {
    uber: {
      ...GBP,
      baseFare: 2.2,
      perKm: 1.0,
      perMin: 0.14,
      bookingFee: 1.0,
      minimumFare: 6.5,
    },
    bolt: {
      ...GBP,
      baseFare: 1.8,
      perKm: 0.9,
      perMin: 0.13,
      bookingFee: 0.8,
      minimumFare: 5.5,
    },
    zoom: {
      ...GBP,
      baseFare: 1.8,
      perKm: 0.85,
      perMin: 0.11,
      bookingFee: 0.5,
      minimumFare: 5.0,
    },
  },
};

const EDINBURGH: CityPricing = {
  city: "Edinburgh",
  country: "United Kingdom",
  providers: {
    uber: {
      ...GBP,
      baseFare: 2.2,
      perKm: 1.05,
      perMin: 0.14,
      bookingFee: 1.0,
      minimumFare: 6.5,
    },
    bolt: {
      ...GBP,
      baseFare: 1.8,
      perKm: 0.9,
      perMin: 0.13,
      bookingFee: 0.8,
      minimumFare: 5.5,
    },
    zoom: {
      ...GBP,
      baseFare: 1.8,
      perKm: 0.85,
      perMin: 0.11,
      bookingFee: 0.5,
      minimumFare: 5.0,
    },
  },
};

const GLASGOW: CityPricing = {
  city: "Glasgow",
  country: "United Kingdom",
  providers: {
    uber: {
      ...GBP,
      baseFare: 2.2,
      perKm: 1.0,
      perMin: 0.14,
      bookingFee: 1.0,
      minimumFare: 6.5,
    },
    bolt: {
      ...GBP,
      baseFare: 1.8,
      perKm: 0.9,
      perMin: 0.13,
      bookingFee: 0.8,
      minimumFare: 5.5,
    },
    zoom: {
      ...GBP,
      baseFare: 1.8,
      perKm: 0.85,
      perMin: 0.11,
      bookingFee: 0.5,
      minimumFare: 5.0,
    },
  },
};

const LEEDS: CityPricing = {
  city: "Leeds",
  country: "United Kingdom",
  providers: {
    uber: {
      ...GBP,
      baseFare: 2.2,
      perKm: 1.0,
      perMin: 0.14,
      bookingFee: 1.0,
      minimumFare: 6.5,
    },
    bolt: {
      ...GBP,
      baseFare: 1.8,
      perKm: 0.9,
      perMin: 0.13,
      bookingFee: 0.8,
      minimumFare: 5.5,
    },
    zoom: {
      ...GBP,
      baseFare: 1.8,
      perKm: 0.85,
      perMin: 0.11,
      bookingFee: 0.5,
      minimumFare: 5.0,
    },
  },
};

const BRISTOL: CityPricing = {
  city: "Bristol",
  country: "United Kingdom",
  providers: {
    uber: {
      ...GBP,
      baseFare: 2.2,
      perKm: 1.0,
      perMin: 0.14,
      bookingFee: 1.0,
      minimumFare: 6.5,
    },
    bolt: {
      ...GBP,
      baseFare: 1.8,
      perKm: 0.9,
      perMin: 0.13,
      bookingFee: 0.8,
      minimumFare: 5.5,
    },
    zoom: {
      ...GBP,
      baseFare: 1.8,
      perKm: 0.85,
      perMin: 0.11,
      bookingFee: 0.5,
      minimumFare: 5.0,
    },
  },
};

/**
 * UK fallback for cities we don't have explicit data for. Uses London's
 * structure but with slightly lower provincial rates.
 */
const UK_FALLBACK: CityPricing = {
  city: "UK (other)",
  country: "United Kingdom",
  providers: MANCHESTER.providers,
};

const CITIES: CityPricing[] = [
  LONDON,
  MANCHESTER,
  BIRMINGHAM,
  EDINBURGH,
  GLASGOW,
  LEEDS,
  BRISTOL,
];

/**
 * City lookup driven by the user's detected pickup location. Match priority:
 *   1. Exact city-name match (case-insensitive).
 *   2. Country match -> national fallback table (UK -> Manchester-like rates).
 *   3. Global fallback -> London rates (labelled with the detected city so
 *      the UI can warn that this is an approximation).
 */
export function resolvePricing(
  city: string | null,
  country: string | null,
): CityPricing {
  if (city) {
    const cityMatch = CITIES.find(
      (c) => c.city.toLowerCase() === city.toLowerCase(),
    );
    if (cityMatch) return cityMatch;
  }
  if (country && /united kingdom|\buk\b|great britain|england|scotland|wales|northern ireland/i.test(country)) {
    return UK_FALLBACK;
  }
  return {
    ...LONDON,
    city: city ?? "Unknown",
    country: country ?? "Unknown",
  };
}

export function isKnownCity(city: string | null): boolean {
  if (!city) return false;
  return CITIES.some((c) => c.city.toLowerCase() === city.toLowerCase());
}

export function supportedCities(): string[] {
  return CITIES.map((c) => `${c.city}, ${c.country}`);
}

export type { PricingModel };
