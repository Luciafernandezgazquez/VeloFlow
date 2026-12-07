import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";

type Props = { loading: boolean; error: string | null; onRetry: () => void };

export function StationStatus({ loading, error, onRetry }: Props) {
  if (loading) return (
    <View style={styles.status}>
      <ActivityIndicator size="large" color="#b52222" accessibilityLabel="Loading stations" />
      <Text style={styles.message}>Loading stations…</Text>
    </View>
  );
  if (!error) return null;
  return (
    <View style={styles.status}>
      <Text accessibilityRole="alert" style={styles.message}>{error}</Text>
      <Pressable accessibilityRole="button" onPress={onRetry}
        style={({ pressed }) => [styles.button, { opacity: pressed ? 0.7 : 1 }]}>
        <Text style={styles.buttonText}>Retry</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  status: { alignItems: "center", paddingVertical: 24, gap: 12 },
  message: { fontSize: 16, color: "#444444", textAlign: "center" },
  button: { backgroundColor: "#b52222", paddingHorizontal: 24, minHeight: 48,
    justifyContent: "center", borderRadius: 10 },
  buttonText: { color: "#ffffff", fontSize: 16, fontWeight: "600" },
});
