import { type ReactNode, useEffect, useState } from "react";
import { ActivityIndicator, type LayoutChangeEvent, Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { FadeIn, ReduceMotion } from "react-native-reanimated";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { calendarLayout, GRID_GAP, MONTH_PULL, usedHeight } from "@/components/calendar/layout";
import { rideMinutes } from "@/components/rides/ride-card";
import { navReservedHeight } from "@/components/ui/bottom-nav";
import { Txt } from "@/components/ui/text";
import { TopNav } from "@/components/ui/top-nav";
import { colors, fonts, motion } from "@/design/flow";
import { brusselsDay, dayKey, daysInMonth, MONTHS, parseDay, weekdayIndex, WEEKDAYS } from "@/services/time";
import { type CalendarRide, useMonthRides } from "@/state/month-rides";
import { useRides } from "@/state/rides";

// Figma "TRACK CALENDAR" (node 86-941). Fixed layout, never scrolls, never clips:
// date of the selected day · month stats · weekday letters · month grid · legend.
// Sizes come from components/calendar/layout.ts. Never give a Text a lineHeight below its fontSize.
const NAV_GAP = 12;
const SMALL_SCALE = 1.2; // maxFontSizeMultiplier for small texts (layout.ts budgets for it)
const ERROR_HEIGHT = 24;
const LETTERS = ["m", "t", "w", "t", "f", "s", "s"];
const fade = FadeIn.duration(motion.duration).easing(motion.easing).reduceMotion(ReduceMotion.System);
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** "4h 52m", "19m", "0 min" under a minute. */
function shortDuration(minutes: number): string {
  const m = Math.floor(minutes);
  if (m < 1) return "0 min";
  return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`;
}

/** Month totals for the stat pills. Spent adds up the known estimates; "€0.00" when there are none. */
function monthStats(rides: CalendarRide[]) {
  const cents = rides.reduce((sum, r) => sum + (r.costCents ?? 0), 0);
  return {
    rides: rides.length,
    time: shortDuration(rides.reduce((sum, r) => sum + rideMinutes(r), 0)),
    spent: `€${(cents / 100).toFixed(2)}`,
  };
}

// Navigation · Calendar (top nav): the days you rode this month, in Antwerp time.
export default function Calendar() {
  const { width: screenWidth, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const riding = !!useRides().active;
  const today = brusselsDay(new Date());
  const now = parseDay(today);
  const [selected, setSelected] = useState<string | null>(null);
  // The big date fades only when it changes, not when the screen first appears.
  const [changed, setChanged] = useState(false);
  const [room, setRoom] = useState({ width: 0, height: 0 });
  const { byDay, loaded, loading, failed, retry } = useMonthRides(now.year, now.month);

  const shown = parseDay(selected ?? today);
  const shownWeekday = WEEKDAYS[weekdayIndex(shown.year, shown.month, shown.day)];

  const lead = weekdayIndex(now.year, now.month, 1); // Monday first
  const count = daysInMonth(now.year, now.month);
  const weeks = Math.ceil((lead + count) / 7);
  const cells: (string | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: count }, (_, i) => dayKey(now.year, now.month, i + 1)),
  ];

  const showRefreshError = failed && loaded;
  const extraHeight = showRefreshError ? ERROR_HEIGHT : 0;
  const l = room.height > 0
    ? calendarLayout({ height: room.height, width: room.width, screenWidth, weeks, fontScale, extraHeight })
    : null;

  useEffect(() => {
    if (__DEV__ && l) {
      console.log(`[calendar] room ${Math.round(room.height)} · used ${usedHeight(l, weeks, extraHeight)} · ` +
        `number ${l.number} · text ${l.text} · gap ${l.gap} · circle ${l.circle} (${weeks} weeks)`);
    }
  }, [l?.number, l?.circle, l?.gap, room.height, weeks, extraHeight]); // eslint-disable-line react-hooks/exhaustive-deps

  const stats = monthStats([...byDay.values()].flat());

  function open(key: string) {
    if (key !== selected) { setSelected(key); setChanged(true); }
    // The day screen comes next; for now, show which day was tapped.
    console.log(`[calendar] open day ${key}`);
  }

  const smallLine = (size: number) => ({ fontSize: size, lineHeight: Math.round(size * 1.3) });

  return <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
    <View style={[styles.page, { paddingBottom: navReservedHeight(insets.bottom, riding) + NAV_GAP }]}>
      <TopNav />
      <View style={styles.room}
        onLayout={(e: LayoutChangeEvent) => setRoom({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}>
        {l && <>
          {/* Date of the selected day (today by default). */}
          <Animated.View key={selected ?? today} entering={changed ? fade : undefined} style={styles.date}
            accessible accessibilityRole="header"
            accessibilityLabel={`${capital(shownWeekday)} ${capital(MONTHS[shown.month - 1])} ${shown.day}, ${shown.year}` +
              `${selected && selected !== today ? "" : ", today"}`}>
            <Txt maxFontSizeMultiplier={1} style={[styles.dayNumber,
              { fontSize: l.number, lineHeight: l.numberLine, letterSpacing: -Math.round(l.number * 0.04) }]}>
              {String(shown.day)}</Txt>
            <View style={[styles.dateRow, { marginTop: MONTH_PULL }]}>
              <View>
                <Txt maxFontSizeMultiplier={1} style={[styles.month, { fontSize: l.text, lineHeight: l.textLine }]}>
                  {MONTHS[shown.month - 1]}</Txt>
                <Txt maxFontSizeMultiplier={1} color={colors.greyText}
                  style={[styles.year, { fontSize: l.text, lineHeight: l.textLine }]}>{String(shown.year)}</Txt>
              </View>
              <Txt maxFontSizeMultiplier={1} color={colors.greyText}
                style={[styles.year, { fontSize: l.text, lineHeight: l.textLine }]}>{shownWeekday}</Txt>
            </View>
          </Animated.View>

          {/* This month's totals. */}
          <View style={[styles.stats, { marginTop: l.gap, height: l.statsHeight }]}>
            {!loaded && loading ? <ActivityIndicator color={colors.ink} accessibilityLabel="Loading rides" />
              : failed && !loaded ? <ErrorLine message="Couldn’t load your rides." onRetry={() => void retry()} />
              : <>
                <StatPill value={String(stats.rides)} label={stats.rides === 1 ? "ride" : "rides"} fill={colors.ink} text={colors.bg} />
                <StatPill value={stats.time} label="riding" fill={colors.yellow} text={colors.ink} />
                <StatPill value={stats.spent} label="spent" fill={colors.mint} text={colors.ink}
                  spoken={`${stats.spent} spent, estimated`} />
              </>}
          </View>

          {/* Weekday letters, Monday first; today's in coral. */}
          <View style={[styles.week, { marginTop: l.gap, gap: GRID_GAP, height: l.lettersHeight }]}
            importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
            {LETTERS.map((letter, i) => <Txt key={i} maxFontSizeMultiplier={SMALL_SCALE}
              style={[styles.letter, { width: l.circle }]}
              color={i === weekdayIndex(now.year, now.month, now.day) ? colors.coral : colors.greyText}>{letter}</Txt>)}
          </View>

          {/* Month grid. */}
          <View style={[styles.days, { width: l.circle * 7 + GRID_GAP * 6, gap: GRID_GAP }]}>
            {cells.map((key, i) => key === null
              ? <View key={`blank-${i}`} style={{ width: l.circle, height: l.circle }} />
              : <DayCircle key={key} dayKey={key} size={l.circle} font={l.dayFont} line={l.dayLine}
                rides={byDay.get(key)?.length ?? 0} isToday={key === today} future={key > today} onPress={() => open(key)} />)}
          </View>

          {/* Legend */}
          <View style={[styles.legend, { marginTop: l.gap, minHeight: l.legendHeight }]}
            importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
            <LegendItem dot={<View style={[styles.dot, { backgroundColor: colors.ink }]} />} label="rode" />
            <LegendItem dot={<View style={[styles.dot, { backgroundColor: colors.coral }]} />} label="today" />
            <LegendItem dot={<View style={[styles.dot, styles.dotOutline]} />} label="no ride" />
            <Txt maxFontSizeMultiplier={SMALL_SCALE} style={[styles.tap, smallLine(13)]}>tap a day</Txt>
          </View>
          {showRefreshError && <View style={{ height: ERROR_HEIGHT, justifyContent: "flex-end" }}>
            <ErrorLine message="Couldn’t refresh, showing earlier data." onRetry={() => void retry()} />
          </View>}
        </>}
      </View>
    </View>
  </SafeAreaView>;
}

function ErrorLine({ message, onRetry }: { message: string; onRetry: () => void }) {
  return <View style={styles.errorLine} accessibilityRole="alert">
    <Txt maxFontSizeMultiplier={SMALL_SCALE} style={styles.legendText} color={colors.coralDeep} numberOfLines={1}>{message}</Txt>
    <Pressable accessibilityRole="button" accessibilityLabel="Try again" hitSlop={10} onPress={onRetry}>
      <Txt maxFontSizeMultiplier={SMALL_SCALE} style={[styles.legendText, styles.link]}>try again</Txt>
    </Pressable>
  </View>;
}

function StatPill({ value, label, fill, text, spoken }: { value: string; label: string; fill: string; text: string; spoken?: string }) {
  return <View style={[styles.pill, { backgroundColor: fill }]} accessible accessibilityLabel={spoken ?? `${value} ${label}`}>
    <Txt style={styles.pillValue} color={text} numberOfLines={1} maxFontSizeMultiplier={SMALL_SCALE}>{value}</Txt>
    <Txt style={styles.pillLabel} color={text} numberOfLines={1} maxFontSizeMultiplier={SMALL_SCALE}>{label}</Txt>
  </View>;
}

function LegendItem({ dot, label }: { dot: ReactNode; label: string }) {
  return <View style={styles.legendItem}>{dot}
    <Txt maxFontSizeMultiplier={SMALL_SCALE} style={styles.legendText} color={colors.greyText}>{label}</Txt>
  </View>;
}

/** ink = rode, coral = today, outline = past without rides, faint fill = still to come (not tappable). */
function DayCircle({ dayKey: key, size, font, line, rides, isToday, future, onPress }: {
  dayKey: string; size: number; font: number; line: number; rides: number; isToday: boolean; future: boolean; onPress: () => void;
}) {
  const { month, day } = parseDay(key);
  const fill = isToday ? colors.coral : rides && !future ? colors.ink : "transparent";
  const solid = fill !== "transparent";
  const label = `${capital(MONTHS[month - 1])} ${day}${isToday ? ", today" : ""}, ` +
    (future ? "still to come" : rides ? plural(rides, "ride", "rides") : "no rides");

  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: future }}
    accessibilityHint={future ? undefined : "Opens this day"} disabled={future} onPress={onPress} hitSlop={GRID_GAP / 2}
    style={({ pressed }) => [styles.circle, { width: size, height: size, borderRadius: size / 2, backgroundColor: fill },
      !solid && !future && styles.outline, pressed && styles.pressed]}>
    {future && <View style={[StyleSheet.absoluteFill, styles.futureFill, { borderRadius: size / 2 }]} />}
    {/* Fixed size: the number scales with the circle, not with Dynamic Type, so it always fits inside. */}
    <Txt maxFontSizeMultiplier={1} style={[styles.dayLabel, { fontSize: font, lineHeight: line }]}
      color={solid ? colors.bg : colors.greyText}>{String(day)}</Txt>
  </Pressable>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  // Grid spans screen − 32; text rows add 8 more on each side (24 from the edge).
  page: { flex: 1, width: "100%", maxWidth: 540, alignSelf: "center", paddingHorizontal: 16 },
  room: { flex: 1 },
  date: { paddingHorizontal: 8 },
  dayNumber: { fontFamily: fonts.display, color: colors.ink },
  dateRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  month: { fontFamily: fonts.display },
  year: { fontFamily: fonts.number },
  stats: { flexDirection: "row", gap: 8, paddingHorizontal: 8, alignItems: "center" },
  pill: { flexDirection: "row", alignItems: "baseline", gap: 5, flexShrink: 1, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 14 },
  pillValue: { fontFamily: fonts.display, fontSize: 15, lineHeight: 18 },
  pillLabel: { fontFamily: fonts.bodyMedium, fontSize: 13, lineHeight: 17 },
  week: { flexDirection: "row", justifyContent: "center", marginBottom: 8 },
  letter: { fontFamily: fonts.bodyBold, fontSize: 12, lineHeight: 16, textAlign: "center" },
  days: { flexDirection: "row", flexWrap: "wrap", alignSelf: "center" },
  circle: { alignItems: "center", justifyContent: "center" },
  outline: { borderWidth: 1.5, borderColor: colors.line },
  futureFill: { backgroundColor: colors.line, opacity: 0.55 },
  dayLabel: { fontFamily: fonts.bodyBold, textAlign: "center" },
  pressed: { opacity: 0.7 },
  legend: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 16, paddingHorizontal: 8 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendText: { fontFamily: fonts.bodyMedium, fontSize: 13, lineHeight: 17 },
  tap: { fontFamily: fonts.bodySemiBold },
  dot: { width: 12, height: 12, borderRadius: 6 },
  dotOutline: { borderWidth: 1.5, borderColor: colors.line },
  errorLine: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 8 },
  link: { textDecorationLine: "underline" },
});
