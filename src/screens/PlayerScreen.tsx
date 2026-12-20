import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useApi } from '../api';
import type { RootStackParamList } from '../navigation';
import { theme } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Player'>;
type Quality = '720p' | '360p';

export default function PlayerScreen({ route }: Props) {
  const api = useApi();
  const { slug, title } = route.params;
  const [quality, setQuality] = useState<Quality>('720p');

  // The /watch route streams the MP4 through the samurai-source API with
  // Range support, so seeking works and the IP-signed Google link is never
  // exposed to the phone.
  const player = useVideoPlayer(
    { uri: api.watchUrl(slug, '720p'), contentType: 'progressive' },
    (instance) => {
      instance.loop = false;
      instance.play();
    },
  );

  async function pickQuality(next: Quality) {
    if (next === quality) return;
    setQuality(next);
    await player.replaceAsync({ uri: api.watchUrl(slug, next), contentType: 'progressive' });
    player.play();
  }

  return (
    <View style={styles.container}>
      <VideoView
        style={styles.video}
        player={player}
        fullscreenOptions={{ enable: true }}
        allowsPictureInPicture
        nativeControls
        contentFit="contain"
      />
      <View style={styles.body}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.muted}>
          Streaming from {api.apiUrl} — if the video does not start, the episode upload may be
          dead on the origin site; try the other quality or another episode.
        </Text>
        <View style={styles.qualityRow}>
          {(['720p', '360p'] as Quality[]).map((option) => (
            <Pressable
              key={option}
              style={[styles.quality, quality === option && styles.qualityActive]}
              onPress={() => pickQuality(option)}>
              <Text style={styles.qualityText}>{option}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  video: { width: '100%', aspectRatio: 16 / 9, backgroundColor: '#000' },
  body: { padding: 16, gap: 12, backgroundColor: theme.background, flex: 1 },
  title: { color: theme.text, fontSize: 19, fontWeight: '800' },
  muted: { color: theme.muted, lineHeight: 20 },
  qualityRow: { flexDirection: 'row', gap: 10 },
  quality: {
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.surface,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  qualityActive: { backgroundColor: theme.accent, borderColor: theme.accent },
  qualityText: { color: theme.text, fontWeight: '700' },
});
