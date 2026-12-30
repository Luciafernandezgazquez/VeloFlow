import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Alert, type LayoutChangeEvent, Modal, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { DateBlock, dateBlockHeight } from "@/components/calendar/date-block";
import { lineFor } from "@/components/calendar/layout";
import { TRIP_COLORS, TripCard, tripsHeight } from "@/components/calendar/trip-card";
import { Mascot } from "@/components/flow/artwork";
import { rideMinutes } from "@/components/rides/ride-card";
import { navReservedHeight } from "@/components/ui/bottom-nav";
import { Button } from "@/components/ui/button";
import { Headline, Txt } from "@/components/ui/text";
import { TopNav } from "@/components/ui/top-nav";
import { colors, fonts } from "@/design/flow";
import { brusselsDay, MONTHS, parseDay, weekdayIndex, WEEKDAYS } from "@/services/time";
import { type CalendarRide, useMonthRides } from "@/state/month-rides";
import { useRides } from "@/state/rides";

// Figma day screen: with rides (node 87-947), without (node 87-1015). Never scrolls; more than fits opens a sheet.
const NAV_GAP = 12;
const TEXT = 28; // month, year, weekday
const NUMBERS = [112, 96, 80]; // day number, shrinks only if the trips wouldn't fit
const TILE_H = 84;
const TRIPS_LABEL = 17 + 8; // "trips" + its gap to the cards
const MAX_CARDS = 2;

/** "1h 01m", "19 min", "0 min". */
function totalTime(minutes: number): string {
  const m = Math.floor(minutes);
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;
}

/** Number size, gap and how many trip cards fit in the room, without scrolling. */
function fit(room: number, rides: CalendarRide[]) {
  const wanted = rides.slice(0, MAX_CARDS);
  const top = (number: number, gap: number) => dateBlockHeight(number, TEXT) + gap + TILE_H + gap + TRIPS_LABEL;
  // Shrink the gaps first, then the day number.
  const tries = [[NUMBERS[0], 24], [NUMBERS[0], 16], [NUMBERS[1], 16], [NUMBERS[2], 16]];
  for (const [number, gap] of tries) {
    if (top(number, gap) + tripsHeight(wanted) <= room) return { number, gap, cards: wanted.length };
  }
  // Still too tall (small phones): fewer cards; the rest open in the sheet.
  const [number, gap] = tries[tries.length - 1];
  let cards = wanted.length;
  while (cards > 0 && top(number, gap) + tripsHeight(wanted.slice(0, cards)) > room) cards--;
  return { number, gap, cards };
}

export default function CalendarDay() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const valid = typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date);
  if (!valid) return <Redirect href="/calendar" />;
  return <Day date={date} />;
}

function Day({ date }: { date: string }) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const riding = !!useRides().active;
  const { year, month, day } = parseDay(date);
  const { byDay, loaded, loading, failed, retry, remove } = useMonthRides(year, month);
  const [room, setRoom] = useState(0);
  const [sheet, setSheet] = useState(false);

  const rides = byDay.get(date) ?? [];
  const goBack = () => router.canGoBack() ? router.back() : router.replace("/calendar");

  function confirmDelete(ride: CalendarRide) {
    Alert.alert("Delete this ride?", `${ride.startStationName} → ${ride.endStationName}. This can’t be undone.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete", style: "destructive",
        onPress: () => void remove(ride).catch(() => Alert.alert("Couldn’t delete the ride", "Check your connection and try again.")),
      },
    ]);
  }

  const layout = fit(room, rides);
  const shown = rides.slice(0, layout.cards);
  const hidden = rides.length - shown.length;
  const known = rides.filter(r => r.costCents !== null);
  const spent = `€${(known.reduce((sum, r) => sum + (r.costCents ?? 0), 0) / 100).toFixed(2)}`;
  const time = totalTime(rides.reduce((sum, r) => sum + rideMinutes(r), 0));
  const weekday = WEEKDAYS[weekdayIndex(year, month, day)];

  // Empty day: the mascot takes what's left after the date, the words and the button.
  const emptyRest = room - dateBlockHeight(NUMBERS[0], TEXT) - 24 - lineFor(28) - 8 - 20 - 24 - 56 - 24;
  const mascot = Math.max(96, Math.min(width * 0.5, emptyRest));

  return <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
    <View style={[styles.page, { paddingBottom: navReservedHeight(insets.bottom, riding) + NAV_GAP }]}>
      <TopNav back={goBack} />
      <View style={styles.room} onLayout={(e: LayoutChangeEvent) => setRoom(e.nativeEvent.layout.height)}>
        {room > 0 && (!loaded ? <>
          <DateBlock year={year} month={month} day={day} number={NUMBERS[0]} text={TEXT} today={date === brusselsDay(new Date())} />
          <View style={styles.state}>
            {loading || !failed ? <ActivityIndicator color={colors.ink} accessibilityLabel="Loading rides" />
              : <View style={styles.errorLine} accessibilityRole="alert">
                <Txt style={styles.small} color={colors.coralDeep}>Couldn’t load your rides.</Txt>
                <Pressable accessibilityRole="button" accessibilityLabel="Try again" hitSlop={10} onPress={() => void retry()}>
                  <Txt style={[styles.small, styles.link]}>try again</Txt>
                </Pressable>
              </View>}
          </View>
        </> : rides.length === 0 ? <>
          <DateBlock year={year} month={month} day={day} number={NUMBERS[0]} text={TEXT} today={date === brusselsDay(new Date())} />
          <View style={styles.empty}>
            <Mascot pose="waving" size={mascot} />
            <View style={styles.emptyText}>
              <Txt style={styles.emptyTitle} maxFontSizeMultiplier={1.1} accessibilityRole="header">no rides this day</Txt>
              <Txt style={styles.emptyBody} color={colors.greyText} maxFontSizeMultiplier={1.2}>rest days count too.</Txt>
            </View>
            <View style={styles.emptyButton}>
              <Button variant="outline" label={`back to ${MONTHS[month - 1]}`} onPress={goBack} />
            </View>
          </View>
        </> : <>
          <DateBlock year={year} month={month} day={day} number={layout.number} text={TEXT} today={date === brusselsDay(new Date())} />
          <View style={[styles.tiles, { marginTop: layout.gap }]}>
            <Tile value={time} label="time riding" color={colors.yellow} />
            <Tile value={spent} label="money spent" color={colors.mint} spoken={`${spent} spent, estimated`} />
            <Tile value={String(rides.length)} label={rides.length === 1 ? "ride" : "rides"} color={colors.lilac} />
          </View>
          <View style={[styles.tripsRow, { marginTop: layout.gap }]}>
            <Txt style={styles.tripsLabel} color={colors.greyText} accessibilityRole="header">trips</Txt>
            {hidden > 0 && <Pressable accessibilityRole="button" onPress={() => setSheet(true)}
              accessibilityLabel={shown.length ? `${hidden} more ${hidden === 1 ? "trip" : "trips"}` : `Show ${rides.length} trips`}
              style={({ pressed }) => [styles.more, pressed && styles.pressed]}>
              <Txt style={styles.small} maxFontSizeMultiplier={1.1}>{shown.length ? `+${hidden} more` : "show trips"}</Txt>
            </Pressable>}
          </View>
          <View>
            {shown.map((ride, i) => <TripCard key={ride.startedAt} ride={ride} color={TRIP_COLORS[i % TRIP_COLORS.length]}
              first={i === 0} onLongPress={() => confirmDelete(ride)} />)}
          </View>
        </>)}
      </View>
    </View>

    {/* Trips that don't fit on the screen. The sheet may scroll; the screen never does. */}
    <Modal visible={sheet && hidden > 0} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setSheet(false)}>
      <ScrollView style={styles.sheet} contentContainerStyle={styles.sheetContent}>
        <Headline size={30} lines={[`${weekday} ${day}`, `${rides.length} trips`]} />
        <View>
          {rides.slice(shown.length).map((ride, i) => <TripCard key={ride.startedAt} ride={ride}
            color={TRIP_COLORS[(i + shown.length) % TRIP_COLORS.length]} first={i === 0} onLongPress={() => confirmDelete(ride)} />)}
        </View>
        <Txt style={styles.small} color={colors.greyText}>Press and hold a trip to delete it.</Txt>
        <Button label="done" onPress={() => setSheet(false)} />
      </ScrollView>
    </Modal>
  </SafeAreaView>;
}

function Tile({ value, label, color, spoken }: { value: string; label: string; color: string; spoken?: string }) {
  return <View style={[styles.tile, { backgroundColor: color }]} accessible accessibilityLabel={spoken ?? `${value} ${label}`}>
    <Txt style={styles.tileValue} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1}>{value}</Txt>
    <Txt style={styles.tileLabel} numberOfLines={1} maxFontSizeMultiplier={1.1}>{label}</Txt>
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  page: { flex: 1, width: "100%", maxWidth: 540, alignSelf: "center", paddingHorizontal: 16 },
  room: { flex: 1 },
  state: { paddingTop: 32, paddingHorizontal: 8, alignItems: "flex-start" },
  tiles: { flexDirection: "row", gap: 12 },
  tile: { flex: 1, height: TILE_H, borderRadius: 24, paddingVertical: 14, paddingHorizontal: 16, justifyContent: "space-between" },
  tileValue: { fontFamily: fonts.display, fontSize: 26, lineHeight: lineFor(26) },
  tileLabel: { fontFamily: fonts.bodyMedium, fontSize: 13, lineHeight: 17 },
  tripsRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", height: 17, marginBottom: 8, paddingHorizontal: 8 },
  tripsLabel: { fontFamily: fonts.bodyBold, fontSize: 13, lineHeight: 17 },
  more: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999, borderWidth: 1.5, borderColor: colors.ink },
  small: { fontFamily: fonts.bodyMedium, fontSize: 13, lineHeight: 17 },
  link: { textDecorationLine: "underline" },
  errorLine: { flexDirection: "row", alignItems: "center", gap: 8 },
  pressed: { opacity: 0.7 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", gap: 24 },
  emptyText: { alignItems: "center", gap: 8 },
  emptyTitle: { fontFamily: fonts.display, fontSize: 28, lineHeight: lineFor(28) },
  emptyBody: { fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 20 },
  emptyButton: { minWidth: 220 },
  sheet: { flex: 1, backgroundColor: colors.bg },
  sheetContent: { padding: 24, gap: 14 },
});
