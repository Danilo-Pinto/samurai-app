import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { theme } from './theme';

export function Loading({ label = 'Loading…' }: { label?: string }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={theme.accent} />
      <Text style={styles.muted}>{label}</Text>
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View style={styles.center}>
      <Text style={styles.errorTitle}>Something went wrong</Text>
      <Text style={styles.muted}>{message}</Text>
      <Pressable style={styles.button} onPress={onRetry}>
        <Text style={styles.buttonText}>Try again</Text>
      </Pressable>
    </View>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <View style={styles.center}>
      <Text style={styles.muted}>{message}</Text>
    </View>
  );
}

export function PosterCard({
  image,
  title,
  subtitle,
  onPress,
}: {
  image?: string;
  title: string;
  subtitle?: string;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      {image ? (
        <Image source={{ uri: image }} style={styles.poster} resizeMode="cover" />
      ) : (
        <View style={[styles.poster, styles.posterPlaceholder]}>
          <Text style={styles.posterPlaceholderText}>⚔</Text>
        </View>
      )}
      <View style={styles.cardBody}>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {title}
        </Text>
        {subtitle ? <Text style={styles.muted}>{subtitle}</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
    backgroundColor: theme.background,
  },
  muted: { color: theme.muted, textAlign: 'center' },
  errorTitle: { color: theme.text, fontSize: 18, fontWeight: '700' },
  button: {
    backgroundColor: theme.accent,
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  buttonText: { color: '#fff', fontWeight: '700' },
  card: {
    flex: 1,
    margin: 6,
    backgroundColor: theme.surface,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.border,
  },
  poster: { width: '100%', aspectRatio: 16 / 10, backgroundColor: theme.surfaceAlt },
  posterPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  posterPlaceholderText: { fontSize: 32, color: theme.muted },
  cardBody: { padding: 10, gap: 4 },
  cardTitle: { color: theme.text, fontWeight: '600' },
});
