export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type Place = {
  label: string;
  coords: Coordinates;
};

export type RouteInfo = {
  distanceKm: number;
  durationMin: number;
};

export type ProviderId = "uber" | "bolt" | "zoom";

export type PricingModel = {
  currency: string;
  currencySymbol: string;
  decimals: number;
  baseFare: number;
  perKm: number;
  perMin: number;
  bookingFee: number;
  minimumFare: number;
};

export type CityPricing = {
  city: string;
  country: string;
  providers: Record<ProviderId, PricingModel>;
};

export type FareEstimate = {
  providerId: ProviderId;
  providerName: string;
  currency: string;
  currencySymbol: string;
  decimals: number;
  low: number;
  high: number;
  estimate: number;
  durationMin: number;
  distanceKm: number;
};
