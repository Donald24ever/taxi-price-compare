import type {
  CityPricing,
  FareEstimate,
  PricingModel,
  ProviderId,
  RouteInfo,
} from "./types";

const PROVIDER_NAMES: Record<ProviderId, string> = {
  uber: "Uber",
  bolt: "Bolt",
  zoom: "Zoom Taxi",
};

function computeEstimate(model: PricingModel, route: RouteInfo): number {
  const raw =
    model.baseFare +
    model.perKm * route.distanceKm +
    model.perMin * route.durationMin +
    model.bookingFee;
  return Math.max(model.minimumFare, Math.round(raw));
}

export function estimateFare(
  providerId: ProviderId,
  pricing: CityPricing,
  route: RouteInfo,
): FareEstimate {
  const model = pricing.providers[providerId];
  const estimate = computeEstimate(model, route);
  // Build a +/- 15% band to reflect surge / traffic uncertainty.
  const low = Math.round(estimate * 0.85);
  const high = Math.round(estimate * 1.15);
  return {
    providerId,
    providerName: PROVIDER_NAMES[providerId],
    currency: model.currency,
    currencySymbol: model.currencySymbol,
    low,
    high,
    estimate,
    durationMin: route.durationMin,
    distanceKm: route.distanceKm,
  };
}

export function estimateAllFares(
  pricing: CityPricing,
  route: RouteInfo,
): FareEstimate[] {
  const ids: ProviderId[] = ["uber", "bolt", "zoom"];
  return ids
    .map((id) => estimateFare(id, pricing, route))
    .sort((a, b) => a.estimate - b.estimate);
}

export function formatFare(estimate: FareEstimate): string {
  const fmt = (n: number) =>
    n.toLocaleString(undefined, { maximumFractionDigits: 0 });
  return `${estimate.currencySymbol}${fmt(estimate.low)} – ${estimate.currencySymbol}${fmt(estimate.high)}`;
}
