import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { slugify, useApi, type AnimeCard } from '../api';
import { EmptyState, ErrorState, Loading, PosterCard } from '../components';
import type { RootStackParamList } from '../navigation';
import { theme } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Search'>;

export default function SearchScreen({ navigation }: Props) {
  const api = useApi();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<AnimeCard[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runSearch() {
    const name = query.trim();
    if (!name) return;
    setLoading(true);
    setError(null);
    try {
      setResults(await api.search(name));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        value={query}
        onChangeText={setQuery}
        onSubmitEditing={runSearch}
        placeholder="Anime name, e.g. golden time"
        placeholderTextColor={theme.muted}
        returnKeyType="search"
        autoFocus
      />
      {loading ? (
        <Loading label="Searching…" />
      ) : error ? (
        <ErrorState message={error} onRetry={runSearch} />
      ) : results === null ? (
        <View style={styles.hint}>
          <Text style={styles.hintText}>Type a name and press search on the keyboard.</Text>
        </View>
      ) : results.length === 0 ? (
        <EmptyState message={`Nothing found for “${query.trim()}”.`} />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item, index) => `${item.name}-${index}`}
          numColumns={2}
          contentContainerStyle={styles.grid}
          renderItem={({ item }) => (
            <PosterCard
              image={item.url}
              title={item.name}
              onPress={() =>
                navigation.navigate('Anime', { slug: slugify(item.name), title: item.name })
              }
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  input: {
    margin: 12,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 12,
    padding: 14,
    color: theme.text,
    fontSize: 16,
  },
  hint: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  hintText: { color: theme.muted, textAlign: 'center' },
  grid: { padding: 6, paddingBottom: 24 },
});
