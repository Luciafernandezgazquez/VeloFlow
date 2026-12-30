import { useState } from "react";
import { ActivityIndicator, Alert, Pressable, StyleSheet, View } from "react-native";
import Animated, { FadeIn, ReduceMotion } from "react-native-reanimated";
import { FlowFrame } from "@/components/flow/frame";
import { RIDE_COLORS, RideCard, rideMinutes } from "@/components/rides/ride-card";
import { Button, CircleButton } from "@/components/ui/button";
import { Headline, Txt } from "@/components/ui/text";
import { colors, motion, radius } from "@/design/flow";
import { formatEuro } from "@/services/pricing";
import {
  brusselsDay, dayKey, daysInMonth, formatMinutes, MONTHS, parseDay, weekdayIndex, WEEKDAYS,
} from "@/services/time";
import { type CalendarRide, useMonthRides } from "@/state/month-rides";

const GAP = 8;
const LETTERS = ["M", "T", "W", "T", "F", "S", "S"];
const fade = FadeIn.duration(motion.duration).easing(motion.easing).reduceMotion(ReduceMotion.System);
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Total time and estimated cost of some rides. Cost is "–" when none of them has a known cost. */
function totals(rides: CalendarRide[]) {
  const minutes = rides.reduce((sum, r) => sum + rideMinutes(r), 0);
  const known = rides.filter(r => r.costCents !== null);
  const cost = known.length ? formatEuro(known.reduce((sum, r) => sum + (r.costCents ?? 0), 0)) : "–";
  return { time: formatMinutes(minutes), cost };
}

// Navigation · Calendar (top nav): the days you rode, per month, in Antwerp time.
export default function Calendar() {
  const today = brusselsDay(new Date());
  const now = parseDay(today);
  const [view, setView] = useState({ year: now.year, month: now.month });
  const [selected, setSelected] = useState<string | null>(null);
  // The big date fades only when it changes, not when the screen first appears.
  const [changed, setChanged] = useState(false);
  const [gridWidth, setGridWidth] = useState(0);
  const { byDay, loaded, loading, failed, retry, remove } = useMonthRides(view.year, view.month);

  const shown = parseDay(selected ?? today);
  const isCurrentMonth = view.year === now.year && view.month === now.month;
  const size = gridWidth ? Math.floor((gridWidth - GAP * 6) / 7) : 0;

  function changeMonth(step: number) {
    const index = view.year * 12 + (view.month - 1) + step;
    setView({ year: Math.floor(index / 12), month: (index % 12) + 1 });
    if (selected) { setSelected(null); setChanged(true); }
  }

  function select(key: string) {
    if (key === selected) return;
    setSelected(key);
    setChanged(true);
  }

  function confirmDelete(ride: CalendarRide) {
    Alert.alert("Delete this ride?", `${ride.startStationName} → ${ride.endStationName}. This can’t be undone.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete", style: "destructive",
        onPress: () => void remove(ride).catch(() => Alert.alert("Couldn’t delete the ride", "Check your connection and try again.")),
      },
    ]);
  }

  // Month grid: blanks before the 1st (Monday first), then the days.
  const lead = weekdayIndex(view.year, view.month, 1);
  const count = daysInMonth(view.year, view.month);
  const cells: (string | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: count }, (_, i) => dayKey(view.year, view.month, i + 1)),
  ];

  const monthRides = [...byDay.values()].flat();
  const month = totals(monthRides);
  const dayRides = selected ? byDay.get(selected) ?? [] : [];
  const day = totals(dayRides);

  return <FlowFrame nav>
    <View style={styles.body}>
      <View style={styles.header}>
        <Animated.View key={selected ?? today} entering={changed ? fade : undefined} style={styles.date}
          accessible accessibilityLabel={`${capital(WEEKDAYS[weekdayIndex(shown.year, shown.month, shown.day)])} ` +
            `${capital(MONTHS[shown.month - 1])} ${shown.day}${selected ? "" : ", today"}`}>
          <Txt variant="numberXL" style={styles.bigNumber}>{String(shown.day)}</Txt>
          <Txt variant="headline" color={colors.greyText} style={styles.weekday}>
            {WEEKDAYS[weekdayIndex(shown.year, shown.month, shown.day)]}</Txt>
        </Animated.View>
        <View style={styles.monthRow}>
          <View style={styles.monthName} accessible accessibilityRole="header"
            accessibilityLabel={`${capital(MONTHS[view.month - 1])} ${view.year}`}>
            <Txt variant="headline">{MONTHS[view.month - 1]}</Txt>
            <Txt variant="headline" color={colors.greyText}> {view.year}</Txt>
          </View>
          <CircleButton icon="back" label="Previous month" size={40} onPress={() => changeMonth(-1)} />
          <CircleButton icon="chevron" label="Next month" size={40} disabled={isCurrentMonth} onPress={() => changeMonth(1)} />
        </View>
      </View>

      {failed && loaded && <View style={styles.banner} accessibilityRole="alert">
        <Txt variant="caption" color={colors.white} style={styles.bannerText}>Couldn’t refresh. Showing earlier data.</Txt>
        <Pressable accessibilityRole="button" onPress={() => void retry()} hitSlop={8}>
          <Txt variant="label" color={colors.white}>Retry</Txt>
        </Pressable>
      </View>}

      <View onLayout={e => setGridWidth(e.nativeEvent.layout.width)}>
        <View style={styles.week} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          {LETTERS.map((letter, i) => <Txt key={i} variant="label" style={[styles.letter, { width: size }]}
            color={isCurrentMonth && i === weekdayIndex(now.year, now.month, now.day) ? colors.coral : colors.greyText}>
            {letter}</Txt>)}
        </View>
        {size > 0 && <View style={styles.grid}>
          {cells.map((key, i) => key === null
            ? <View key={`blank-${i}`} style={{ width: size, height: size }} />
            : <DayCircle key={key} dayKey={key} size={size} rides={byDay.get(key)?.length ?? 0}
              isToday={key === today} future={key > today} selected={key === selected} onPress={() => select(key)} />)}
        </View>}
      </View>

      <View style={styles.summary}>
        {!loaded && loading ? <ActivityIndicator color={colors.ink} accessibilityLabel="Loading rides" />
          : <Txt variant="label">
            {plural(byDay.size, "ride day", "ride days")} · {month.time} · {month.cost}</Txt>}
      </View>

      {failed && !loaded && <View style={styles.error} accessibilityRole="alert">
        <Headline lines={["couldn’t load", "your rides"]} size={28} />
        <Txt color={colors.greyText}>Check your connection and try again.</Txt>
        <Button icon="refresh" label="try again" busy={loading} onPress={() => void retry()} />
      </View>}

      {selected && <Animated.View key={selected} entering={fade} style={styles.panel}>
        <Headline size={30} lines={[
          `${WEEKDAYS[weekdayIndex(shown.year, shown.month, shown.day)]} ${shown.day}`,
          plural(dayRides.length, "ride", "rides"),
        ]} />
        {dayRides.length === 0 ? <Txt color={colors.greyText}>no rides this day</Txt> : <>
          <View style={styles.facts}>
            <View style={styles.fact}>
              <Txt variant="card">{day.time}</Txt>
              <Txt variant="caption" color={colors.greyText}>time riding</Txt>
            </View>
            <View style={styles.fact}>
              <Txt variant="card">{day.cost}</Txt>
              <Txt variant="caption" color={colors.greyText}>spent, estimated</Txt>
            </View>
          </View>
          <View>
            {dayRides.map((ride, i) => <RideCard key={ride.startedAt} ride={ride}
              color={RIDE_COLORS[i % RIDE_COLORS.length]} first={i === 0} last={i === dayRides.length - 1}
              onDelete={() => confirmDelete(ride)} />)}
          </View>
        </>}
      </Animated.View>}
    </View>
  </FlowFrame>;
}

/** One day: ink = rode, terracotta = today, grey = past without rides, light outline = still to come. */
function DayCircle({ dayKey: key, size, rides, isToday, future, selected, onPress }: {
  dayKey: string; size: number; rides: number; isToday: boolean; future: boolean; selected: boolean; onPress: () => void;
}) {
  const { month, day } = parseDay(key);
  const fill = isToday ? (rides ? colors.coral : "transparent")
    : rides ? colors.ink : future ? "transparent" : colors.dayPast;
  const border = isToday ? colors.coral : future ? colors.line : fill;
  const text = rides && !isToday ? colors.white : future ? colors.greyText : colors.ink;
  const label = `${capital(MONTHS[month - 1])} ${day}${isToday ? ", today" : ""}, ` +
    (future ? "still to come" : rides ? plural(rides, "ride", "rides") : "no rides");

  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected, disabled: future }}
    disabled={future} onPress={onPress}
    style={({ pressed }) => [styles.ring, { width: size, height: size, borderRadius: size / 2 },
      selected && styles.ringOn, pressed && styles.pressed]}>
    <View style={[styles.circle, { backgroundColor: fill, borderColor: border, borderWidth: isToday && !rides ? 2 : 1 }]}>
      <Txt variant="caption" color={text} maxFontSizeMultiplier={1.2}>{String(day)}</Txt>
    </View>
  </Pressable>;
}

const styles = StyleSheet.create({
  body: { flexGrow: 1, gap: 18, paddingBottom: 8 },
  header: { gap: 4, paddingHorizontal: 8 },
  date: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" },
  bigNumber: { fontSize: 128, lineHeight: 124 },
  weekday: { paddingBottom: 12 },
  monthRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  monthName: { flex: 1, flexDirection: "row", flexWrap: "wrap" },
  banner: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: radius.small, backgroundColor: colors.ink },
  bannerText: { flex: 1 },
  week: { flexDirection: "row", gap: GAP, marginBottom: 8 },
  letter: { textAlign: "center" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: GAP },
  // The ring shows on the selected day; the circle sits inside it.
  ring: { padding: 3, borderWidth: 2, borderColor: "transparent" },
  ringOn: { borderColor: colors.ink },
  circle: { flex: 1, borderRadius: 999, alignItems: "center", justifyContent: "center" },
  pressed: { opacity: 0.7 },
  summary: { minHeight: 24, paddingHorizontal: 8, alignItems: "flex-start" },
  error: { gap: 12, paddingHorizontal: 8 },
  panel: { gap: 14 },
  facts: { flexDirection: "row", gap: 12 },
  fact: { flex: 1, gap: 4, padding: 18, borderRadius: radius.card, backgroundColor: colors.card },
});
