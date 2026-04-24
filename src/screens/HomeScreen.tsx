import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { PlaceSearch } from "../components/PlaceSearch";
import { ProviderCard } from "../components/ProviderCard";
import { reverseGeocode } from "../lib/geocoding";
import { requestCurrentLocation } from "../lib/location";
import { estimateAllFares } from "../lib/pricing";
import { openProvider } from "../lib/providers";
import { getRoute, haversineRoute } from "../lib/routing";
import type { FareEstimate, Place, RouteInfo } from "../lib/types";
import { isKnownCity, resolvePricing } from "../data/pricing";

export function HomeScreen() {
  const [pickup, setPickup] = useState<Place | null>(null);
  const [dropoff, setDropoff] = useState<Place | null>(null);
  const [pickupCity, setPickupCity] = useState<string | null>(null);
  const [pickupCountry, setPickupCountry] = useState<string | null>(null);
  const [loadingLoc, setLoadingLoc] = useState(false);
  const [loadingCompare, setLoadingCompare] = useState(false);
  const [route, setRoute] = useState<RouteInfo | null>(null);
  const [usedHaversine, setUsedHaversine] = useState(false);
  const [estimates, setEstimates] = useState<FareEstimate[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const detectPickup = useCallback(async () => {
    setLoadingLoc(true);
    setError(null);
    try {
      const coords = await requestCurrentLocation();
      const rev = await reverseGeocode(coords);
      setPickup({ label: rev.label, coords });
      setPickupCity(rev.city);
      setPickupCountry(rev.country);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Could not get current location.";
      setError(msg);
    } finally {
      setLoadingLoc(false);
    }
  }, []);

  useEffect(() => {
    void detectPickup();
  }, [detectPickup]);

  // If the user edits the pickup manually via search, re-resolve city/country.
  useEffect(() => {
    if (!pickup) return;
    let cancelled = false;
    reverseGeocode(pickup.coords)
      .then((r) => {
        if (cancelled) return;
        setPickupCity(r.city);
        setPickupCountry(r.country);
      })
      .catch(() => {
        /* non-fatal */
      });
    return () => {
      cancelled = true;
    };
  }, [pickup?.coords.latitude, pickup?.coords.longitude]);

  const runCompare = async () => {
    if (!pickup || !dropoff) {
      Alert.alert("Missing input", "Please set both a pickup and a destination.");
      return;
    }
    setLoadingCompare(true);
    setError(null);
    setEstimates(null);
    try {
      // Reverse-geocode the pickup fresh so we don't read stale city/country
      // state if the user just changed the pickup via the search box.
      let city = pickupCity;
      let country = pickupCountry;
      try {
        const rev = await reverseGeocode(pickup.coords);
        city = rev.city;
        country = rev.country;
        setPickupCity(rev.city);
        setPickupCountry(rev.country);
      } catch {
        // Fall back to whatever cached values we had.
      }

      let r: RouteInfo;
      let fallback = false;
      try {
        r = await getRoute(pickup.coords, dropoff.coords);
      } catch {
        r = haversineRoute(pickup.coords, dropoff.coords);
        fallback = true;
      }
      setRoute(r);
      setUsedHaversine(fallback);
      const pricing = resolvePricing(city, country);
      const fares = estimateAllFares(pricing, r);
      setEstimates(fares);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Comparison failed.";
      setError(msg);
    } finally {
      setLoadingCompare(false);
    }
  };

  const handleBook = async (estimate: FareEstimate) => {
    if (!pickup || !dropoff) return;
    await openProvider(estimate.providerId, pickup, dropoff);
  };

  const cheapestId = estimates && estimates.length > 0 ? estimates[0].providerId : null;

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Taxi Price Compare</Text>
        <Text style={styles.subtitle}>
          Compare Uber, Bolt and Zoom Taxi in seconds.
        </Text>

        <View style={styles.card}>
          <PlaceSearch
            label="Pickup"
            placeholder="Where are you?"
            value={pickup}
            onChange={setPickup}
          />
          <TouchableOpacity
            style={styles.locBtn}
            onPress={detectPickup}
            disabled={loadingLoc}
          >
            {loadingLoc ? (
              <ActivityIndicator size="small" color="#2563eb" />
            ) : (
              <Text style={styles.locBtnText}>📍 Use my current location</Text>
            )}
          </TouchableOpacity>

          <PlaceSearch
            label="Destination"
            placeholder="Where to?"
            value={dropoff}
            onChange={setDropoff}
            near={pickup?.coords}
          />

          <TouchableOpacity
            style={[
              styles.primaryBtn,
              (!pickup || !dropoff || loadingCompare) && styles.primaryBtnDisabled,
            ]}
            onPress={runCompare}
            disabled={!pickup || !dropoff || loadingCompare}
          >
            {loadingCompare ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryBtnText}>Compare prices</Text>
            )}
          </TouchableOpacity>
        </View>

        {error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {route && estimates && (
          <View style={styles.results}>
            <Text style={styles.resultsHeader}>
              {route.distanceKm.toFixed(1)} km · {route.durationMin} min
            </Text>
            {pickupCity && (
              <Text style={styles.resultsCity}>
                Fares for {pickupCity}
                {pickupCountry ? `, ${pickupCountry}` : ""}
              </Text>
            )}
            {!isKnownCity(pickupCity) && (
              <View style={styles.fallbackNotice}>
                <Text style={styles.fallbackText}>
                  No pricing table for this city yet — showing UK/London rates
                  as an approximation.
                </Text>
              </View>
            )}
            {usedHaversine && (
              <View style={styles.fallbackNotice}>
                <Text style={styles.fallbackText}>
                  Routing service unavailable — showing straight-line distance
                  estimate instead.
                </Text>
              </View>
            )}
            {estimates.map((e) => (
              <ProviderCard
                key={e.providerId}
                estimate={e}
                isBest={e.providerId === cheapestId}
                onBook={() => handleBook(e)}
              />
            ))}
          </View>
        )}

        <View style={styles.disclaimer}>
          <Text style={styles.disclaimerText}>
            Prices shown are estimates based on published pricing and typical
            traffic. Uber, Bolt and Zoom Taxi do not expose public pricing APIs,
            so the final fare (including surge, tolls and taxes) is always
            confirmed inside each provider&apos;s own app before you book.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#f9fafb" },
  scroll: { padding: 20, paddingBottom: 48 },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 2,
  },
  subtitle: { fontSize: 14, color: "#6b7280", marginBottom: 18 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  locBtn: {
    alignSelf: "flex-start",
    marginTop: -6,
    marginBottom: 14,
    paddingVertical: 6,
  },
  locBtnText: { color: "#2563eb", fontWeight: "600", fontSize: 13 },
  primaryBtn: {
    backgroundColor: "#111827",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 4,
  },
  primaryBtnDisabled: { backgroundColor: "#9ca3af" },
  primaryBtnText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  errorBox: {
    marginTop: 14,
    padding: 12,
    backgroundColor: "#fef2f2",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#fecaca",
  },
  errorText: { color: "#991b1b", fontSize: 13 },
  results: { marginTop: 22 },
  resultsHeader: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 2,
  },
  resultsCity: { fontSize: 13, color: "#6b7280", marginBottom: 12 },
  fallbackNotice: {
    marginBottom: 12,
    padding: 10,
    borderRadius: 8,
    backgroundColor: "#fef3c7",
    borderWidth: 1,
    borderColor: "#fde68a",
  },
  fallbackText: { fontSize: 12, color: "#92400e" },
  disclaimer: {
    marginTop: 20,
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#eef2ff",
  },
  disclaimerText: { fontSize: 12, color: "#3730a3", lineHeight: 17 },
});
