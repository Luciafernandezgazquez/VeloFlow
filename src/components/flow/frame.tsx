import { type ComponentProps, type ReactNode, useState } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CircleButton } from "@/components/ui/button";
import { DOCK_SPACE } from "@/components/ui/dock";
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

/** v2 screen: grey background, a top row of dotted circle buttons, scrollable content, room for the dock. */
export function FlowFrame({ children, back, right, withDock = false, scrollProps }: {
  children: ReactNode;
  back?: () => void;
  right?: ReactNode;
  withDock?: boolean;
  scrollProps?: Pick<ComponentProps<typeof ScrollView>, "ref" | "onScroll" | "scrollEventThrottle" | "refreshControl">;
}) {
  return <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
    <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets {...scrollProps}
      contentContainerStyle={styles.scroll}>
      <SafeAreaView edges={["bottom"]} style={[styles.page, withDock && { paddingBottom: DOCK_SPACE }]}>
        {(back || right) && <View style={styles.topRow}>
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
