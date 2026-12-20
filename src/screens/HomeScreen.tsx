import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { slugify, useApi, type AnimeCard, type LatestEpisode } from '../api';
import { EmptyState, ErrorState, Loading, PosterCard } from '../components';
import type { RootStackParamList } from '../navigation';
import { theme } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export default function HomeScreen({ navigation }: Props) {
  const api = useApi();
  const [episodes, setEpisodes] = useState<LatestEpisode[] | null>(null);
  const [genres, setGenres] = useState<string[]>([]);
  const [genre, setGenre] = useState<string | null>(null);
  const [genreResults, setGenreResults] = useState<AnimeCard[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [latest, types] = await Promise.all([api.getLatestEpisodes(), api.getGenres()]);
      setEpisodes(latest);
      setGenres(types);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    }
  }, [api]);

  useEffect(() => {
    load();
  }, [load]);

  const pickGenre = useCallback(
    async (name: string | null) => {
      setGenre(name);
      setGenreResults(null);
      if (!name) return;
      try {
        setGenreResults(await api.getByGenre(slugify(name)));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      }
    },
    [api],
  );

  const showingGenre = genre !== null;

  // The header (search + settings) stays visible in every state: when the
  // server address is wrong, Settings is the only way out of the error screen.
  const header = (
    <View style={styles.actions}>
      <Pressable style={styles.searchButton} onPress={() => navigation.navigate('Search')}>
        <Text style={styles.searchText}>🔍 Search anime</Text>
      </Pressable>
      <Pressable
        style={styles.iconButton}
        accessibilityLabel="Settings"
        onPress={() => navigation.navigate('Settings')}>
        <Text style={styles.searchText}>⚙</Text>
      </Pressable>
    </View>
  );

  if (error && !episodes) {
    return (
      <View style={styles.container}>
        {header}
        <ErrorState message={error} onRetry={load} />
      </View>
    );
  }
  if (!episodes) {
    return (
      <View style={styles.container}>
        {header}
        <Loading label="Loading latest episodes…" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {header}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
        <Pressable
          style={[styles.chip, !showingGenre && styles.chipActive]}
          onPress={() => pickGenre(null)}>
          <Text style={styles.chipText}>Latest episodes</Text>
        </Pressable>
        {genres.map((name) => (
          <Pressable
            key={name}
            style={[styles.chip, genre === name && styles.chipActive]}
            onPress={() => pickGenre(name)}>
            <Text style={styles.chipText}>{name}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {showingGenre ? (
        genreResults === null ? (
          <Loading label={`Loading ${genre}…`} />
        ) : genreResults.length === 0 ? (
          <EmptyState message="No anime found in this genre." />
        ) : (
          <FlatList
            data={genreResults}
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
        )
      ) : episodes.length === 0 ? (
        <EmptyState message="No episodes returned by the API." />
      ) : (
        <FlatList
          data={episodes}
          keyExtractor={(item, index) => item.slug ?? `${item.name}-${index}`}
          numColumns={2}
          contentContainerStyle={styles.grid}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={async () => {
                setRefreshing(true);
                await load();
                setRefreshing(false);
              }}
            />
          }
          renderItem={({ item }) => (
            <PosterCard
              image={item.url}
              title={item.name}
              subtitle={item.slug ? 'Tap to watch' : undefined}
              onPress={() => {
                if (item.slug) {
                  navigation.navigate('Player', { slug: item.slug, title: item.name });
                } else {
                  navigation.navigate('Anime', { slug: slugify(item.name), title: item.name });
                }
              }}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  actions: { flexDirection: 'row', gap: 10, padding: 12, paddingBottom: 4 },
  searchButton: {
    flex: 1,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 12,
    padding: 14,
  },
  iconButton: {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  searchText: { color: theme.muted, fontSize: 16 },
  chips: { flexGrow: 0, paddingHorizontal: 8, paddingVertical: 8 },
  chip: {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 7,
    marginHorizontal: 4,
  },
  chipActive: { backgroundColor: theme.accent, borderColor: theme.accent },
  chipText: { color: theme.text, fontWeight: '600' },
  grid: { padding: 6, paddingBottom: 24 },
});
