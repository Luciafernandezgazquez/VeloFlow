import { router } from "expo-router";
import { type ReactNode, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Button } from "@/components/ui/button";
import { LetterBadge } from "@/components/ui/shapes";
import { Headline, Txt } from "@/components/ui/text";
import { colors, LETTERS, modes, radius } from "@/design/flow";
import { formatDistance, rankStations } from "@/services/geo";
import { positionIfAllowed } from "@/services/location";
import { estimateCostCents, formatCost } from "@/services/pricing";
import { rideTimer } from "@/services/rides";
import type { Coordinates } from "@/services/stations";
import { useRides } from "@/state/rides";
import { useSession } from "@/state/session";
import { useStations } from "@/state/stations";

const CHOICES = 5;
type From = { coordinates: Coordinates; label: string };

/** End-ride sheet: the 5 nearest stations with free docks. Picking one saves the ride. */
export default function EndRide() {
  const { active, finish, cancel, plan } = useRides();
  const { origin } = useSession();
  const { stations, byId, loading, refresh } = useStations();
  const [from, setFrom] = useState<From | null>(null);
  const [locating, setLocating] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [queued, setQueued] = useState(false);

  useEffect(() => { void refresh(); }, [refresh]);

  // Nearest to you when location is already allowed (no new prompt); otherwise the starting point
  // chosen in the app; otherwise the station where the ride started.
  useEffect(() => {
    let live = true;
    void positionIfAllowed().then(here => {
      if (!live) return;
      const start = active ? byId(active.startStationId)?.coordinates : null;
      setFrom(here ? { coordinates: here, label: "you" }
        : origin ? { coordinates: origin.coordinates, label: origin.kind === "device" ? "your last location" : origin.label }
          : start ? { coordinates: start, label: active?.startStationName ?? "the start station" } : null);
      setLocating(false);
    });
    return () => { live = false; };
    // Only once, when the sheet opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const choices = useMemo(() => from ? rankStations(stations, "spot", from.coordinates).slice(0, CHOICES) : [],
    [stations, from]);

  if (queued) return <Sheet>
    <Headline lines={["ride saved", "on this phone"]} size={28} />
    <Txt>No connection right now. The ride uploads to your account next time you open the app.</Txt>
    <Button label="done" onPress={() => router.back()} />
  </Sheet>;

  if (!active) return <Sheet>
    <Headline lines={["no ride", "in progress"]} size={28} />
    <Button label="close" onPress={() => router.back()} />
  </Sheet>;

  async function pick(id: string, name: string) {
    if (saving) return;
    setSaving(id);
    const result = await finish({ id, name });
    setSaving(null);
    if (result === "queued") setQueued(true);
    else router.back();
  }

  const estimate = formatCost(estimateCostCents(plan, new Date(active.startedAt), new Date()));
  const theme = modes.spot;

  return <Sheet>
    <Headline lines={["end your", "ride"]} size={28} />
    <Txt variant="caption" color={colors.greyText}>
      from {active.startStationName} · {rideTimer(active.startedAt)} · cost {estimate}
    </Txt>
    <Txt variant="label">{from ? `docks nearest ${from.label}` : "where do you return the bike?"}</Txt>

    {(locating || (loading && !choices.length)) ? <ActivityIndicator color={colors.ink} style={styles.loading} />
      : !choices.length ? <Txt color={colors.greyText}>
        No stations with free docks found right now. Pull down to close and try again in a moment.</Txt>
        : <View style={styles.list}>
          {choices.map((s, i) => <Pressable key={s.id} accessibilityRole="button"
            accessibilityLabel={`${s.displayName}, ${s.count} ${s.count === 1 ? theme.unitOne : theme.unit}, ${formatDistance(s.distance)}`}
            accessibilityHint="Ends the ride here" disabled={!!saving} onPress={() => void pick(s.id, s.displayName)}
            style={({ pressed }) => [styles.row, { backgroundColor: theme.ranks[i] ?? colors.white }, pressed && styles.pressed]}>
            <LetterBadge letter={LETTERS[i] ?? ""} size={36} />
            <View style={styles.rowText}>
              <Txt variant="label" numberOfLines={1}>{s.displayName}</Txt>
              <Txt variant="caption">{s.count} {s.count === 1 ? theme.unitOne : theme.unit} · {formatDistance(s.distance)}</Txt>
            </View>
            {saving === s.id && <ActivityIndicator color={colors.ink} />}
          </Pressable>)}
        </View>}

    <Pressable accessibilityRole="button" accessibilityHint="Removes the ride without saving it" hitSlop={8}
      disabled={!!saving} onPress={() => { cancel(); router.back(); }} style={({ pressed }) => [styles.cancel, pressed && styles.pressed]}>
      <Txt variant="caption" color={colors.coralDeep}>cancel ride, don’t save</Txt>
    </Pressable>
  </Sheet>;
}

function Sheet({ children }: { children: ReactNode }) {
  return <ScrollView style={styles.sheet} contentContainerStyle={styles.content}>{children}</ScrollView>;
}

const styles = StyleSheet.create({
  sheet: { backgroundColor: colors.bg },
  content: { padding: 24, gap: 14 },
  loading: { paddingVertical: 32 },
  list: { gap: 8 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 64, paddingHorizontal: 14, borderRadius: radius.card },
  rowText: { flex: 1, gap: 2 },
  cancel: { alignSelf: "center", paddingVertical: 12 },
  pressed: { opacity: 0.7 },
});
