import { type ComponentProps, type ReactNode, useState } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CircleButton } from "@/components/ui/button";
import { useNavSpace } from "@/components/ui/bottom-nav";
import { TopNav } from "@/components/ui/top-nav";
import { Txt } from "@/components/ui/text";
import { colors, space } from "@/design/flow";

/** Station data attribution required by CityBikes (PLAN §5). */
export function CityBikesCredit() {
  const [linkFailed, setLinkFailed] = useState(false);
  return <Pressable accessibilityRole="link" accessibilityLabel="Station data by CityBikes"
    onPress={() => Linking.openURL("https://citybik.es/").catch(() => setLinkFailed(true))}
    style={({ pressed }) => [styles.credit, pressed && styles.pressed]}>
    <Txt variant="caption" color={colors.greyText}>
      {linkFailed ? "Antwerp · station data: citybik.es" : "Antwerp · station data by CityBikes ↗"}
    </Txt>
  </Pressable>;
}

/** v2 screen: grey background, the top nav (or a back row of dotted circles), scrollable content,
 *  and room for the bottom nav when the screen shows it. */
export function FlowFrame({ children, nav = false, back, right, scrollProps }: {
  children: ReactNode;
  /** Top nav (settings · velo · calendar) and room for the bottom nav. Screens without it use `back`. */
  nav?: boolean;
  back?: () => void;
  right?: ReactNode;
  scrollProps?: Pick<ComponentProps<typeof ScrollView>, "ref" | "onScroll" | "scrollEventThrottle" | "refreshControl">;
}) {
  const navSpace = useNavSpace();
  return <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
    <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets {...scrollProps}
      contentContainerStyle={styles.scroll}>
      <SafeAreaView edges={["bottom"]} style={[styles.page, nav && { paddingBottom: navSpace }]}>
        {nav && <TopNav />}
        {!nav && (back || right) && <View style={styles.topRow}>
          {back ? <CircleButton icon="back" label="Go back" onPress={back} /> : <View />}
          {right}
        </View>}
        {children}
        <CityBikesCredit />
      </SafeAreaView>
    </ScrollView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  scroll: { flexGrow: 1 },
  page: { width: "100%", flexGrow: 1, maxWidth: 540, alignSelf: "center", paddingHorizontal: space.medium },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingTop: 8, paddingBottom: 16 },
  credit: { justifyContent: "center", minHeight: 48, paddingHorizontal: 8 },
  pressed: { opacity: 0.6 },
});
