import { Pressable, StyleSheet, View } from "react-native";
import { Icon } from "@/components/ui/icon";
import { Txt } from "@/components/ui/text";
import { colors, modes, radius, type TravelMode } from "@/design/flow";

export function ModeToggle({ mode, onChange }: { mode: TravelMode; onChange: (mode: TravelMode) => void }) {
  return <View style={styles.toggle} accessibilityRole="tablist">
    {(["bike", "spot"] as const).map(option => {
      const active = option === mode;
      const theme = modes[option];
      const foreground = active ? (option === "bike" ? colors.white : colors.ink) : colors.grey;
      return <Pressable key={option} accessibilityRole="tab" accessibilityState={{ selected: active }}
        accessibilityLabel={option === "bike" ? "Bike mode, find bikes" : "Spot mode, find free docks"}
        onPress={() => onChange(option)}
        style={[styles.segment, active && { backgroundColor: option === "bike" ? theme.strong : theme.surface }]}>
        <Icon name={option} size={18} color={foreground} />
        <Txt variant="label" color={foreground}>{option}</Txt>
      </Pressable>;
    })}
  </View>;
}

const styles = StyleSheet.create({
  toggle: {
    flexDirection: "row", gap: 4, padding: 4, borderRadius: radius.pill, backgroundColor: colors.white,
    shadowColor: "#3A2A14", shadowOpacity: 0.12, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 3,
  },
  segment: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 40, paddingHorizontal: 16, borderRadius: radius.pill },
});
