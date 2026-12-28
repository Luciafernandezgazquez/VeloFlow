import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { FlowFrame } from "@/components/flow/frame";
import { Button } from "@/components/ui/button";
import { Headline, Txt } from "@/components/ui/text";
import { colors, radius } from "@/design/flow";
import { useAuth } from "@/state/auth";

// Navigation · You: the logged-in account and log out.
export default function You() {
  const { user, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  return <FlowFrame nav>
    <View style={styles.body}>
      <View style={styles.pad}><Headline lines={["your", "account"]} /></View>
      <View style={styles.card}>
        <View style={styles.text}>
          <Txt variant="caption" color={colors.greyText}>logged in with Google as</Txt>
          <Txt variant="label" numberOfLines={1}>{user?.email ?? "your account"}</Txt>
        </View>
        <Txt variant="caption" color={colors.greyText}>Your favourites are saved to this account, so they come back when you log in again.</Txt>
        <Button variant="outline" label="log out" busy={signingOut}
          accessibilityHint="Your favourites stay in your account"
          onPress={() => { setSigningOut(true); void signOut(); }} />
      </View>
    </View>
  </FlowFrame>;
}

const styles = StyleSheet.create({
  body: { flexGrow: 1, gap: 16, paddingBottom: 8 },
  pad: { paddingHorizontal: 8 },
  card: { gap: 14, padding: 20, borderRadius: radius.card, backgroundColor: colors.card },
  text: { gap: 2 },
});
