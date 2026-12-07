import { memo } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import type { Station } from "@/services/stations";

type Props = {
  station: Station;
  favourite: boolean;
  saving: boolean;
  disabled: boolean;
  onToggle: (stationId: string) => void;
};

export const StationRow = memo(function StationRow({ station, favourite, saving, disabled, onToggle }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.heading}>
        <Text style={styles.name}>{station.name}</Text>
        <Pressable accessibilityRole="button"
          accessibilityLabel={`${favourite ? "Remove" : "Save"} ${station.name} ${favourite ? "from" : "to"} favourites`}
          accessibilityState={{ disabled, selected: favourite, busy: saving }}
          disabled={disabled} onPress={() => onToggle(station.id)}
          style={({ pressed }) => [styles.starButton, { opacity: disabled || pressed ? 0.5 : 1 }]}>
          {saving ? <ActivityIndicator color="#9b3310" /> : <Text style={styles.star}>{favourite ? "★" : "☆"}</Text>}
        </Pressable>
      </View>
      <View style={styles.counts}>
        <Text style={styles.count}>Free bikes: {station.free_bikes ?? "Unknown"}</Text>
        <Text style={styles.count}>Empty slots: {station.empty_slots ?? "Unknown"}</Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: { padding: 18, marginBottom: 12, backgroundColor: "#ffffff", borderRadius: 14,
    borderWidth: 1, borderColor: "#ddddda" },
  heading: { flexDirection: "row", alignItems: "center", gap: 12 },
  name: { flex: 1, fontSize: 18, fontWeight: "600", color: "#171717" },
  starButton: { minWidth: 48, minHeight: 48, alignItems: "center", justifyContent: "center" },
  star: { fontSize: 32, color: "#9b3310" },
  counts: { flexDirection: "row", flexWrap: "wrap", gap: 16, marginTop: 12 },
  count: { fontSize: 16, color: "#333333" },
});
