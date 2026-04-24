import { Alert, Linking, Platform } from "react-native";
import type { Place, ProviderId } from "./types";

/**
 * Each provider returns up to two URLs:
 *  - appUrl: native deep link (preferred when the provider's app is installed)
 *  - webUrl: fallback if the app is not installed or the OS can't open it
 *
 * Notes:
 *  - Uber's universal link works both for the installed app AND their web
 *    booking page (with login redirect).
 *  - Bolt exposes a universal HTTPS link (`bolt.eu/ride`) that opens the Bolt
 *    app on mobile or falls back to the web onboarding page.
 *  - Zoom Taxi does not publish a public deep-link scheme, so we only return
 *    a web fallback. Update `ZOOM_TAXI_WEBSITE` once you have a confirmed URL.
 */

const ZOOM_TAXI_WEBSITE = "https://zoomride.ng/";

type ProviderLinks = { appUrl?: string; webUrl: string };

function uberLink(pickup: Place, dropoff: Place): ProviderLinks {
  const params = new URLSearchParams({
    action: "setPickup",
    "pickup[latitude]": pickup.coords.latitude.toString(),
    "pickup[longitude]": pickup.coords.longitude.toString(),
    "pickup[nickname]": pickup.label.slice(0, 60),
    "dropoff[latitude]": dropoff.coords.latitude.toString(),
    "dropoff[longitude]": dropoff.coords.longitude.toString(),
    "dropoff[nickname]": dropoff.label.slice(0, 60),
  });
  return {
    appUrl: `uber://?${params.toString()}`,
    webUrl: `https://m.uber.com/ul/?${params.toString()}`,
  };
}

function boltLink(pickup: Place, dropoff: Place): ProviderLinks {
  const params = new URLSearchParams({
    pickup_latitude: pickup.coords.latitude.toString(),
    pickup_longitude: pickup.coords.longitude.toString(),
    pickup_address: pickup.label,
    destination_latitude: dropoff.coords.latitude.toString(),
    destination_longitude: dropoff.coords.longitude.toString(),
    destination_address: dropoff.label,
  });
  return {
    appUrl: `bolt://action/rideRequest?${params.toString()}`,
    webUrl: `https://bolt.eu/ride/?${params.toString()}`,
  };
}

function zoomLink(_pickup: Place, _dropoff: Place): ProviderLinks {
  return { webUrl: ZOOM_TAXI_WEBSITE };
}

export function buildProviderLinks(
  providerId: ProviderId,
  pickup: Place,
  dropoff: Place,
): ProviderLinks {
  switch (providerId) {
    case "uber":
      return uberLink(pickup, dropoff);
    case "bolt":
      return boltLink(pickup, dropoff);
    case "zoom":
      return zoomLink(pickup, dropoff);
  }
}

/**
 * Opens the provider's app if installed, otherwise the web fallback.
 */
export async function openProvider(
  providerId: ProviderId,
  pickup: Place,
  dropoff: Place,
): Promise<void> {
  const { appUrl, webUrl } = buildProviderLinks(providerId, pickup, dropoff);
  if (appUrl && Platform.OS !== "web") {
    try {
      const canOpen = await Linking.canOpenURL(appUrl);
      if (canOpen) {
        await Linking.openURL(appUrl);
        return;
      }
    } catch {
      // fall through to web
    }
  }
  try {
    await Linking.openURL(webUrl);
  } catch {
    Alert.alert("Unable to open link", webUrl);
  }
}
