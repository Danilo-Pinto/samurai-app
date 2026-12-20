import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useApi, type AnimeEpisode } from '../api';
import { EmptyState, ErrorState, Loading } from '../components';
import type { RootStackParamList } from '../navigation';
import { theme } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Anime'>;

export default function AnimeScreen({ navigation, route }: Props) {
  const api = useApi();
  const { slug, title } = route.params;
  const [episodes, setEpisodes] = useState<AnimeEpisode[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    setEpisodes(null);
    try {
      setEpisodes(await api.getAnimeEpisodes(slug));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    }
  }, [api, slug]);

  useEffect(() => {
    load();
  }, [load]);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!episodes) return <Loading label={`Loading episodes of ${title}…`} />;
  if (episodes.length === 0) {
    return (
      <EmptyState
        message={`No episodes found for “${title}”. The API derives the address from the name, so a different title spelling may be needed.`}
      />
    );
  }

  return (
    <FlatList
      style={styles.container}
      data={episodes}
      keyExtractor={(item, index) => item.slug ?? `${item.episodio}-${index}`}
      contentContainerStyle={styles.list}
      ListHeaderComponent={<Text style={styles.heading}>{title}</Text>}
      renderItem={({ item }) => (
        <Pressable
          style={styles.row}
          disabled={!item.slug}
          onPress={() =>
            item.slug &&
            navigation.navigate('Player', { slug: item.slug, title: `${title} — ${item.episodio}` })
          }>
          {item.image ? (
            <Image source={{ uri: item.image }} style={styles.thumb} resizeMode="cover" />
          ) : (
            <View style={[styles.thumb, styles.thumbPlaceholder]}>
              <Text style={styles.play}>▶</Text>
            </View>
          )}
          <View style={styles.rowBody}>
            <Text style={styles.episode} numberOfLines={2}>
              {item.episodio}
            </Text>
            <Text style={styles.muted}>{item.slug ? 'Tap to watch' : 'No video link'}</Text>
          </View>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  list: { padding: 12, paddingBottom: 24, gap: 10 },
  heading: { color: theme.text, fontSize: 22, fontWeight: '800', marginBottom: 6 },
  row: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
  },
  thumb: { width: 96, aspectRatio: 16 / 10, borderRadius: 8, backgroundColor: theme.surfaceAlt },
  thumbPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  play: { color: theme.accent, fontSize: 20 },
  rowBody: { flex: 1, gap: 4 },
  episode: { color: theme.text, fontWeight: '600' },
  muted: { color: theme.muted },
});
