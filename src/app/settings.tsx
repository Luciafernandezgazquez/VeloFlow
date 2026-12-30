import { Pressable, StyleSheet, View } from "react-native";
import { FlowFrame } from "@/components/flow/frame";
import { Headline, Txt } from "@/components/ui/text";
import { colors, radius } from "@/design/flow";
import { PLANS, RIDE_TARIFF, type VeloPlan } from "@/services/pricing";
import { useRides } from "@/state/rides";

const euro = (cents: number) => `€${(cents / 100).toFixed(cents % 100 ? 2 : 0)}`;

// Navigation · Settings (top nav, gear). Your Velo plan, used to estimate what each ride costs.
export default function Settings() {
  const { plan, setPlan } = useRides();
  const options: { id: VeloPlan | null; label: string; detail: string }[] = [
    ...PLANS.map(p => ({ id: p.id, label: p.label, detail: `${euro(p.priceCents)} · ${p.validity}` })),
    { id: null, label: "not set", detail: "ride costs show as –" },
  ];

  return <FlowFrame nav>
    <View style={styles.body}>
      <View style={styles.pad}><Headline lines={["your", "settings"]} /></View>
      <Txt variant="label" style={styles.pad}>your Velo plan</Txt>
      <View style={styles.list} accessibilityRole="radiogroup">
        {options.map(o => {
          const selected = plan === o.id;
          return <Pressable key={o.label} accessibilityRole="radio" accessibilityState={{ selected }}
            accessibilityLabel={`${o.label}, ${o.detail}`} onPress={() => setPlan(o.id)}
            style={({ pressed }) => [styles.option, selected && styles.selected, pressed && styles.pressed]}>
            <View style={styles.optionText}>
              <Txt variant="card" color={selected ? colors.white : colors.ink}>{o.label}</Txt>
              <Txt variant="caption" color={selected ? colors.white : colors.greyText}>{o.detail}</Txt>
            </View>
            <View style={[styles.dot, selected && styles.dotOn]} />
          </Pressable>;
        })}
      </View>
      <Txt variant="caption" color={colors.greyText} style={styles.pad}>
        The first {RIDE_TARIFF.includedMinutes} minutes of every ride are included. Longer rides cost a little extra;
        the app shows an estimate. Prices from velo-antwerpen.be, check there for the current tariff. Saved on this phone only.
      </Txt>
    </View>
  </FlowFrame>;
}

const styles = StyleSheet.create({
  body: { flexGrow: 1, gap: 14, paddingBottom: 8 },
  pad: { paddingHorizontal: 8 },
  list: { gap: 8 },
  option: {
    flexDirection: "row", alignItems: "center", gap: 12, minHeight: 72, paddingHorizontal: 20, paddingVertical: 12,
    borderRadius: radius.card, backgroundColor: colors.card,
  },
  selected: { backgroundColor: colors.ink },
  optionText: { flex: 1, gap: 2 },
  dot: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.ink },
  dotOn: { borderColor: colors.white, backgroundColor: colors.bg, borderWidth: 6 },
  pressed: { opacity: 0.8 },
});
