import { type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { FlowFrame } from "@/components/flow/frame";
import { ArrowCircle, LetterBadge } from "@/components/ui/shapes";
import { Headline, Txt } from "@/components/ui/text";
import { colors, LETTERS, modes, radius } from "@/design/flow";

// Navigation · Help: how the screens read, in a few short blocks.
export default function Help() {
  return <FlowFrame nav>
    <View style={styles.body}>
      <View style={styles.pad}><Headline lines={["how it", "works"]} /></View>

      <Block color={colors.coral} title="bikes or docks">
        <Txt>Need a bike? Bikes shows stations with bikes to take. Bringing one back? Docks shows stations with a free spot.</Txt>
        <Txt color={colors.ink}>On the nearby screen, tap the bike or P in the bar to switch.</Txt>
      </Block>

      <Block color={colors.lilac} title="letters A to E">
        <View style={styles.letters}>
          {LETTERS.map((letter, i) => <LetterBadge key={letter} letter={letter} size={34} fill={modes.bike.ranks[i]} />)}
        </View>
        <Txt>The five best stations, best first. Pin A on the map is card A in the list.</Txt>
      </Block>

      <Block color={colors.yellow} title="arrows">
        <View style={styles.row}>
          <ArrowCircle angle={45} size={40} />
          <Txt style={styles.flex}>Each card&apos;s arrow points toward the station. Distances are straight lines, not walking routes.</Txt>
        </View>
      </Block>

      <Block color={colors.sand} title="how fresh">
        <Txt>Counts come live from Velo through CityBikes. “seen just now” says when the station last reported. Counts change fast, so pull down to refresh.</Txt>
      </Block>
    </View>
  </FlowFrame>;
}

function Block({ color, title, children }: { color: string; title: string; children: ReactNode }) {
  return <View style={[styles.block, { backgroundColor: color }]}>
    <Txt variant="card">{title}</Txt>
    {children}
  </View>;
}

const styles = StyleSheet.create({
  body: { flexGrow: 1, gap: 12, paddingBottom: 8 },
  pad: { paddingHorizontal: 8, paddingBottom: 4 },
  block: { gap: 10, padding: 20, borderRadius: radius.card },
  letters: { flexDirection: "row", gap: 6 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  flex: { flex: 1 },
});
