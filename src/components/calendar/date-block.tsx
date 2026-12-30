import { StyleSheet, View } from "react-native";
import { Txt } from "@/components/ui/text";
import { colors, fonts } from "@/design/flow";
import { MONTHS, weekdayIndex, WEEKDAYS } from "@/services/time";
import { lineFor, MONTH_PULL } from "./layout";

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Big day number, then month over year on the left and the weekday on the right (calendar month + day).
 *  Line heights are never below the font size (iOS would crop the glyphs); the month row is pulled up instead. */
export function DateBlock({ year, month, day, number, text, today = false }: {
  year: number; month: number; day: number;
  /** Font size of the day number. */
  number: number;
  /** Font size of month, year and weekday. */
  text: number;
  today?: boolean;
}) {
  const weekday = WEEKDAYS[weekdayIndex(year, month, day)];
  const textStyle = { fontSize: text, lineHeight: lineFor(text) };
  return <View style={styles.block} accessible accessibilityRole="header"
    accessibilityLabel={`${capital(weekday)} ${capital(MONTHS[month - 1])} ${day}, ${year}${today ? ", today" : ""}`}>
    <Txt maxFontSizeMultiplier={1} style={[styles.number,
      { fontSize: number, lineHeight: lineFor(number), letterSpacing: -Math.round(number * 0.04) }]}>{String(day)}</Txt>
    <View style={[styles.row, { marginTop: MONTH_PULL }]}>
      <View>
        <Txt maxFontSizeMultiplier={1} style={[styles.month, textStyle]}>{MONTHS[month - 1]}</Txt>
        <Txt maxFontSizeMultiplier={1} color={colors.greyText} style={[styles.regular, textStyle]}>{String(year)}</Txt>
      </View>
      <Txt maxFontSizeMultiplier={1} color={colors.greyText} style={[styles.regular, textStyle]}>{weekday}</Txt>
    </View>
  </View>;
}

/** Height of a DateBlock, for fitting screens without scrolling. */
export const dateBlockHeight = (number: number, text: number) => lineFor(number) + MONTH_PULL + lineFor(text) * 2;

const styles = StyleSheet.create({
  block: { paddingHorizontal: 8 },
  number: { fontFamily: fonts.display, color: colors.ink },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  month: { fontFamily: fonts.display },
  regular: { fontFamily: fonts.number },
});
