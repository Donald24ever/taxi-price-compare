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

function roundTo(value: number, decimals: number): number {
  const f = 10 ** decimals;
  return Math.round(value * f) / f;
}

function computeEstimate(model: PricingModel, route: RouteInfo): number {
  const raw =
    model.baseFare +
    model.perKm * route.distanceKm +
    model.perMin * route.durationMin +
    model.bookingFee;
  return Math.max(model.minimumFare, roundTo(raw, model.decimals));
}

export function estimateFare(
  providerId: ProviderId,
  pricing: CityPricing,
  route: RouteInfo,
): FareEstimate {
  const model = pricing.providers[providerId];
  const estimate = computeEstimate(model, route);
  // +/- 15% band to reflect surge / traffic uncertainty, clamped to the
  // provider's minimum fare so we never display a fare the provider would
  // never actually charge.
  const low = Math.max(
    model.minimumFare,
    roundTo(estimate * 0.85, model.decimals),
  );
  const high = Math.max(
    model.minimumFare,
    roundTo(estimate * 1.15, model.decimals),
  );
  return {
    providerId,
    providerName: PROVIDER_NAMES[providerId],
    currency: model.currency,
    currencySymbol: model.currencySymbol,
    decimals: model.decimals,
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
    n.toLocaleString(undefined, {
      minimumFractionDigits: estimate.decimals,
      maximumFractionDigits: estimate.decimals,
    });
  return `${estimate.currencySymbol}${fmt(estimate.low)} – ${estimate.currencySymbol}${fmt(estimate.high)}`;
}

export function formatAmount(
  amount: number,
  currencySymbol: string,
  decimals: number,
): string {
  return `${currencySymbol}${amount.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}
