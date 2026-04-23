import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { formatAmount, formatFare } from "../lib/pricing";
import type { FareEstimate } from "../lib/types";

const PROVIDER_COLORS: Record<string, { bg: string; accent: string; text: string }> = {
  uber: { bg: "#000000", accent: "#000000", text: "#ffffff" },
  bolt: { bg: "#34d186", accent: "#2fbd76", text: "#ffffff" },
  zoom: { bg: "#2563eb", accent: "#1d4ed8", text: "#ffffff" },
};

type Props = {
  estimate: FareEstimate;
  isBest: boolean;
  onBook: () => void;
};

export function ProviderCard({ estimate, isBest, onBook }: Props) {
  const colors = PROVIDER_COLORS[estimate.providerId];
  return (
    <View style={[styles.card, isBest && styles.bestCard]}>
      {isBest && (
        <View style={styles.bestBadge}>
          <Text style={styles.bestBadgeText}>BEST PRICE</Text>
        </View>
      )}
      <View style={styles.headerRow}>
        <View style={[styles.logoPill, { backgroundColor: colors.bg }]}>
          <Text style={[styles.logoText, { color: colors.text }]}>
            {estimate.providerName}
          </Text>
        </View>
        <View style={styles.etaBlock}>
          <Text style={styles.etaValue}>{estimate.durationMin} min</Text>
          <Text style={styles.etaLabel}>
            {estimate.distanceKm.toFixed(1)} km
          </Text>
        </View>
      </View>

      <Text style={styles.fare}>{formatFare(estimate)}</Text>
      <Text style={styles.fareSub}>
        Estimated · ≈{" "}
        {formatAmount(estimate.estimate, estimate.currencySymbol, estimate.decimals)}
      </Text>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: colors.accent }]}
        onPress={onBook}
      >
        <Text style={styles.buttonText}>Book with {estimate.providerName}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  bestCard: {
    borderColor: "#22c55e",
    borderWidth: 2,
  },
  bestBadge: {
    position: "absolute",
    top: -10,
    right: 14,
    backgroundColor: "#22c55e",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  bestBadgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  logoPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  logoText: { fontWeight: "700", fontSize: 14 },
  etaBlock: { alignItems: "flex-end" },
  etaValue: { fontSize: 15, fontWeight: "600", color: "#111827" },
  etaLabel: { fontSize: 12, color: "#6b7280" },
  fare: {
    fontSize: 26,
    fontWeight: "700",
    color: "#111827",
    marginTop: 6,
  },
  fareSub: { fontSize: 12, color: "#6b7280", marginTop: 2, marginBottom: 14 },
  button: {
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "600", fontSize: 15 },
});
