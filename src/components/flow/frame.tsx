import { type ComponentProps, type ReactNode, useState } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon } from "@/components/ui/icon";
import { Txt } from "@/components/ui/text";
import { colors, space } from "@/design/flow";
import { Wordmark } from "./artwork";

export function FlowHeader({ back, right }: { back?: () => void; right?: ReactNode }) {
  return <View style={styles.header}>
    {back && <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={back} hitSlop={8}
      style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
      <Icon name="back" size={24} />
    </Pressable>}
    <Wordmark />
    {right && <View style={styles.right}>{right}</View>}
  </View>;
}

/** Station data attribution required by CityBikes (PLAN §5). */
export function CityBikesCredit() {
  const [linkFailed, setLinkFailed] = useState(false);
  return <View style={styles.footer}>
    <View style={styles.city}><View style={styles.dot} /><Txt variant="caption" color={colors.grey}>Antwerp, Belgium</Txt></View>
    <Pressable accessibilityRole="link" accessibilityLabel="Station data by CityBikes"
      onPress={() => Linking.openURL("https://citybik.es/").catch(() => setLinkFailed(true))}
      style={({ pressed }) => [styles.credit, pressed && styles.pressed]}>
      <Txt variant="caption" color={colors.grey}>{linkFailed ? "Station data: citybik.es" : "Station data by CityBikes ↗"}</Txt>
    </Pressable>
  </View>;
}

export function FlowFrame({ children, back, right, scrollProps }: {
  children: ReactNode;
  back?: () => void;
  right?: ReactNode;
  scrollProps?: Pick<ComponentProps<typeof ScrollView>, "ref" | "onScroll" | "scrollEventThrottle" | "refreshControl">;
}) {
  return <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
    <ScrollView {...scrollProps} contentContainerStyle={styles.scroll}>
      <SafeAreaView edges={["bottom"]} style={styles.page}>
        <FlowHeader back={back} right={right} />
        {children}
        <CityBikesCredit />
      </SafeAreaView>
    </ScrollView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  scroll: { flexGrow: 1 },
  page: { width: "100%", flexGrow: 1, maxWidth: 540, alignSelf: "center", paddingHorizontal: space.gutter },
  header: { minHeight: 64, alignItems: "center", justifyContent: "center" },
  back: { position: "absolute", left: -8, minWidth: 48, minHeight: 48, alignItems: "center", justifyContent: "center" },
  right: { position: "absolute", right: -8 },
  footer: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 },
  city: { flexDirection: "row", alignItems: "center", gap: 8 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.coral },
  credit: { justifyContent: "center", minHeight: 48 },
  pressed: { opacity: 0.6 },
});
