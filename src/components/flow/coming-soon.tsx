import { StyleSheet, View } from "react-native";
import { FlowFrame } from "@/components/flow/frame";
import { Headline, Txt } from "@/components/ui/text";
import { colors, radius } from "@/design/flow";

/** Placeholder for top-nav panels (settings, calendar) until they're designed. */
export function ComingSoon({ title, body }: { title: readonly [string, string]; body: string }) {
  return <FlowFrame nav>
    <View style={styles.body}>
      <View style={styles.pad}><Headline lines={title} /></View>
      <View style={styles.card}>
        <Txt variant="card">coming soon</Txt>
        <Txt color={colors.greyText}>{body}</Txt>
      </View>
    </View>
  </FlowFrame>;
}

const styles = StyleSheet.create({
  body: { flexGrow: 1, gap: 16, paddingBottom: 8 },
  pad: { paddingHorizontal: 8 },
  card: { gap: 8, padding: 20, borderRadius: radius.card, backgroundColor: colors.card,
    borderWidth: 1.5, borderStyle: "dashed", borderColor: colors.line },
});
