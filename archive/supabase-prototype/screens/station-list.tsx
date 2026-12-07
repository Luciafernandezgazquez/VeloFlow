import { Button, FlatList, Linking, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StationRow } from "../components/stations/station-row";
import { StationStatus } from "../components/stations/station-status";
import { useStations } from "../hooks/use-stations";
import { useSession } from "../hooks/use-session";
import { useFavourites } from "../hooks/use-favourites";

export default function Index() {
  const { stations, loading, refreshing, error, reload } = useStations();
  const { session, error: sessionError, retry: retrySession } = useSession();
  const favourites = useFavourites(session?.user.id);
  return (
    <SafeAreaView style={styles.container} edges={["left", "right", "bottom"]}>
      <FlatList
        data={stations}
        keyExtractor={(station) => station.id}
        extraData={favourites}
        renderItem={({ item }) => <StationRow station={item}
          favourite={favourites.ids.has(item.id)} saving={favourites.pendingIds.has(item.id)}
          disabled={!favourites.ready || favourites.pendingIds.has(item.id)} onToggle={favourites.toggle} />}
        contentContainerStyle={styles.content}
        alwaysBounceVertical
        refreshing={refreshing}
        onRefresh={reload}
        ListHeaderComponent={<>
          <Text accessibilityRole="header" style={styles.title}>Velo stations</Text>
          <Text style={styles.subtitle}>Antwerp · Pull down to refresh</Text>
          {sessionError ? <View><Text accessibilityRole="alert">{sessionError}</Text>
            <Button title="Retry session" onPress={retrySession} /></View> : <>
            {favourites.loading && <Text accessibilityLiveRegion="polite">Loading favourites…</Text>}
            {favourites.error && <View>
              <Text accessibilityRole="alert">{favourites.error}</Text>
              {!favourites.ready && <Button title="Retry favourites" onPress={favourites.retry} />}
            </View>}
          </>}
          <StationStatus loading={loading} error={error} onRetry={reload} />
        </>}
        ListEmptyComponent={!loading && !error ? <Text>No stations available.</Text> : undefined}
        ListFooterComponent={<Text style={styles.credit}>Station data by <Text
          accessibilityRole="link" style={styles.link}
          onPress={() => { void Linking.openURL("https://citybik.es/").catch(() => {}); }}
        >CityBikes</Text></Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f7f7f5",
  },
  content: { padding: 20, flexGrow: 1 },
  title: { fontSize: 30, fontWeight: "700", color: "#171717" },
  subtitle: { marginTop: 6, marginBottom: 24, fontSize: 15, color: "#555555" },
  credit: { marginVertical: 20, textAlign: "center", color: "#555555" },
  link: { textDecorationLine: "underline" },
});
