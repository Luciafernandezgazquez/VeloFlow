import { type ComponentProps, type ReactNode, useState } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, fonts, space } from "@/design/flow";
import { Wordmark } from "./artwork";

export function FlowHeader({ back }: { back?: () => void }) {
  return <View style={styles.header}>
    {back && <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={back}
      style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
      <Text style={styles.backText}>‹</Text>
    </Pressable>}
    <Wordmark />
  </View>;
}

export function FlowFrame({ children, back, scrollProps }: {
  children: ReactNode;
  back?: () => void;
  scrollProps?: Pick<ComponentProps<typeof ScrollView>, "ref" | "onScroll" | "scrollEventThrottle">;
}) {
  const [linkFailed, setLinkFailed] = useState(false);
  return <SafeAreaView style={styles.screen}>
    <ScrollView {...scrollProps} contentContainerStyle={styles.scroll}>
      <View style={styles.page}>
        <FlowHeader back={back} />
        {children}
        <View style={styles.footer}>
          <View style={styles.city}><View style={styles.dot} /><Text style={styles.caption}>Antwerp, Belgium</Text></View>
          <Pressable accessibilityRole="link" accessibilityLabel="Station data by CityBikes"
            onPress={() => Linking.openURL("https://citybik.es/").catch(() => setLinkFailed(true))}
            style={({ pressed }) => [styles.credit, pressed && styles.pressed]}>
            <Text style={styles.caption}>CityBikes ↗</Text>
          </Pressable>
        </View>
        {linkFailed && <Text accessibilityRole="alert">Station data provider: citybik.es</Text>}
      </View>
    </ScrollView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  scroll: { flexGrow: 1 },
  page: { width: "100%", flexGrow: 1, maxWidth: 540, alignSelf: "center", paddingHorizontal: space.gutter },
  header: { minHeight: 76, alignItems: "center", justifyContent: "center", borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  back: { position: "absolute", left: 0, minWidth: 48, minHeight: 48, justifyContent: "center" },
  backText: { fontSize: 36, color: colors.ink },
  footer: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  city: { flexDirection: "row", alignItems: "center", gap: 8 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.coral },
  caption: { fontSize: 13, fontFamily: fonts.body, color: colors.grey },
  credit: { justifyContent: "center", minHeight: 48 },
  pressed: { opacity: 0.6 },
});
