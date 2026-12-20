import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

// The samurai-source API has no public deployment yet, so the app talks to
// a server the user runs. 10.0.2.2 is how the Android emulator reaches the
// host machine; on a physical phone, set the computer's LAN address in the
// Settings screen (or bake one in with EXPO_PUBLIC_API_URL at build time).
const DEFAULT_API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:3333';
const STORAGE_KEY = 'samurai-app:api-url';

export interface LatestEpisode {
  /** Poster image URL. */
  url?: string;
  name: string;
  slug?: string;
  watch?: string;
}

export interface AnimeCard {
  /** Poster image URL. */
  url?: string;
  name: string;
}

export interface AnimeEpisode {
  image?: string;
  episodio: string;
  slug?: string;
  watch?: string;
}

interface ApiContextValue {
  apiUrl: string;
  setApiUrl: (url: string) => Promise<void>;
  getLatestEpisodes: () => Promise<LatestEpisode[]>;
  getGenres: () => Promise<string[]>;
  getByGenre: (genreSlug: string) => Promise<AnimeCard[]>;
  search: (name: string) => Promise<AnimeCard[]>;
  getAnimeEpisodes: (animeSlug: string) => Promise<AnimeEpisode[]>;
  watchUrl: (episodeSlug: string, quality: '720p' | '360p') => string;
}

const ApiContext = createContext<ApiContextValue | null>(null);

function normalize(url: string): string {
  return url.trim().replace(/\/+$/, '');
}

export function ApiProvider({ children }: { children: ReactNode }) {
  const [apiUrl, setApiUrlState] = useState(normalize(DEFAULT_API_URL));

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((saved) => {
      if (saved) setApiUrlState(normalize(saved));
    });
  }, []);

  const setApiUrl = useCallback(async (url: string) => {
    const clean = normalize(url);
    setApiUrlState(clean);
    await AsyncStorage.setItem(STORAGE_KEY, clean);
  }, []);

  const value = useMemo<ApiContextValue>(() => {
    async function get<T>(path: string): Promise<T> {
      let response: Response;
      try {
        response = await fetch(`${apiUrl}${path}`);
      } catch {
        throw new Error(
          `Could not reach the API at ${apiUrl}. Is samurai-source running? ` +
            'Check the server address in Settings.',
        );
      }
      if (response.status === 404) return [] as T;
      if (!response.ok) {
        throw new Error(`The API answered ${response.status}. Try again in a moment.`);
      }
      return (await response.json()) as T;
    }

    return {
      apiUrl,
      setApiUrl,
      getLatestEpisodes: () => get<LatestEpisode[]>('/episodios'),
      getGenres: () => get<string[]>('/types'),
      getByGenre: (genreSlug) => get<AnimeCard[]>(`/type/${encodeURIComponent(genreSlug)}`),
      search: (name) => get<AnimeCard[]>(`/search/${encodeURIComponent(name.trim())}`),
      getAnimeEpisodes: (animeSlug) =>
        get<AnimeEpisode[]>(`/anime/${encodeURIComponent(animeSlug)}`),
      // /watch streams the MP4 through the API (Range supported), which is
      // the only way the signed Google links play on another device.
      watchUrl: (episodeSlug, quality) =>
        `${apiUrl}/video/${encodeURIComponent(episodeSlug)}/watch?quality=${quality}`,
    };
  }, [apiUrl, setApiUrl]);

  return <ApiContext.Provider value={value}>{children}</ApiContext.Provider>;
}

export function useApi(): ApiContextValue {
  const context = useContext(ApiContext);
  if (!context) throw new Error('useApi must be used inside ApiProvider');
  return context;
}

/**
 * Search and genre results carry only a name (the API does not return the
 * anime slug there yet), so the slug is derived the same way the origin
 * site builds it: lowercase, accents stripped, punctuation as hyphens.
 */
export function slugify(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
