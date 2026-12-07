import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Button, FlatList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "../utils/supabase";

type Todo = { id: string | number; name: string };

// Optional sample route: /todos. Requires an existing todos table and read policy.
export default function Todos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    void (async () => {
      try {
        const { data, error: queryError } = await supabase.from("todos")
          .select("id, name").abortSignal(controller.signal);
        if (queryError) throw queryError;
        if (!controller.signal.aborted) setTodos(data ?? []);
      } catch {
        if (!controller.signal.aborted) setError("Could not load todos. Check the connection and table permissions.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();
    return () => controller.abort();
  }, [attempt]);

  return (
    <SafeAreaView style={styles.screen} edges={["left", "right", "bottom"]}>
      {loading ? <ActivityIndicator accessibilityLabel="Loading todos" /> : error ? (
        <View><Text accessibilityRole="alert">{error}</Text><Button title="Retry" onPress={retry} /></View>
      ) : (
        <FlatList data={todos} keyExtractor={(todo) => String(todo.id)}
          renderItem={({ item }) => <Text style={styles.row}>{item.name}</Text>}
          ListEmptyComponent={<Text>No todos found.</Text>} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 20 },
  row: { fontSize: 18, paddingVertical: 12 },
});
