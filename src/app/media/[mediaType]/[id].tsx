import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AmbientOrbs, GlassPanel } from '@/components/FlexiGlass';
import {
  getMediaDetail,
  HomeMediaItem,
  resolveImageUrl,
  updateMediaProgress,
} from '@/services/home';

function getStatusLabel(status?: string | null, label?: string | null) {
  const normalizedStatus = status?.toLowerCase();
  const normalizedLabel = label?.toLowerCase();

  if (
    normalizedStatus === 'planning' ||
    normalizedStatus === 'planned' ||
    normalizedLabel === 'planejado'
  ) {
    return 'Em breve';
  }

  return label || '';
}

function getMeta(item?: HomeMediaItem | null, fallback = '') {
  if (!item) {
    return fallback;
  }

  const parts: string[] = [];

  if (item.season_number) {
    parts.push(`Temporada ${item.season_number}`);
  }

  const episodeNumber = item.episode_number ?? item.next_episode_number;

  if (episodeNumber) {
    parts.push(`Episódio ${episodeNumber}`);
  }

  if (!parts.length && item.media_type_label) {
    parts.push(item.media_type_label);
  }

  return parts.join(' • ') || fallback;
}

function getNextText(item?: HomeMediaItem | null, fallback = '') {
  if (!item) {
    return fallback;
  }

  if (item.next_episode_title) {
    return item.next_episode_title;
  }

  if (item.next_event?.title) {
    return item.next_event.title;
  }

  if (item.next_episode_number) {
    return `Episódio ${item.next_episode_number}`;
  }

  return fallback || 'Próximo item';
}

function getProgressText(item?: HomeMediaItem | null, fallback = '') {
  if (!item) {
    return fallback;
  }

  if (item.max_progress) {
    return `${item.progress ?? 0} de ${item.max_progress}`;
  }

  if (fallback) {
    return fallback;
  }

  if (item.formatted_progress) {
    return item.formatted_progress;
  }

  return String(item.progress ?? 0);
}

function getProgressPercent(item?: HomeMediaItem | null, fallback = 0) {
  if (!item) {
    return fallback;
  }

  if (typeof item.progress_percent === 'number') {
    return Math.max(0, Math.min(100, item.progress_percent));
  }

  if (item.max_progress && typeof item.progress === 'number') {
    return Math.max(0, Math.min(100, (item.progress / item.max_progress) * 100));
  }

  return fallback;
}

export default function MediaDetailScreen() {
  const params = useLocalSearchParams<{
    mediaType?: string;
    id?: string;
    title?: string;
    image?: string;
    meta?: string;
    next?: string;
    progressText?: string;
    progressPercent?: string;
    statusLabel?: string;
  }>();

  const [media, setMedia] = useState<HomeMediaItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');

  const fallbackProgressPercent = useMemo(() => {
    return Math.max(0, Math.min(100, Number(params.progressPercent ?? 0)));
  }, [params.progressPercent]);

  const mediaType = params.mediaType ?? '';
  const mediaId = Number(params.id ?? 0);

  const title = media?.title || params.title || 'Detalhes';
  const image = resolveImageUrl(media?.image || params.image || '');
  const meta = getMeta(media, params.meta || '');
  const next = getNextText(media, params.next || '');
  const progressText = getProgressText(media, params.progressText || '');
  const progressPercent = getProgressPercent(media, fallbackProgressPercent);
  const statusLabel = getStatusLabel(media?.status, media?.status_label) || params.statusLabel || '';

  const loadDetail = useCallback(async () => {
    if (!mediaType || !mediaId) {
      setError('Mídia inválida.');
      setLoading(false);
      return;
    }

    try {
      setError('');
      const detail = await getMediaDetail(mediaType, mediaId);
      setMedia(detail);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível carregar os detalhes.');
    } finally {
      setLoading(false);
    }
  }, [mediaType, mediaId]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  async function onRefresh() {
    try {
      setRefreshing(true);
      await loadDetail();
    } finally {
      setRefreshing(false);
    }
  }

  async function handleWatched() {
    if (!mediaType || !mediaId) {
      return;
    }

    try {
      setUpdating(true);
      await updateMediaProgress(mediaType, mediaId, 'increase');
      await loadDetail();
    } finally {
      setUpdating(false);
    }
  }

  return (
    <LinearGradient colors={['#191a1f', '#101114', '#08090b']} style={styles.screen}>
      <AmbientOrbs />

      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#ffffff"
              colors={['#ffffff']}
            />
          }
        >
          <View style={styles.topBar}>
            <Pressable style={styles.backButton} onPress={() => router.back()}>
              <Ionicons name="chevron-back" size={24} color="#ffffff" />
            </Pressable>

            <Text style={styles.topTitle} numberOfLines={1}>
              Detalhes
            </Text>

            <View style={styles.backButtonGhost} />
          </View>

          <GlassPanel style={styles.heroCard} innerStyle={styles.heroInner} intensity={30}>
            <View style={styles.posterWrap}>
              {image ? (
                <Image source={{ uri: image }} style={styles.poster} />
              ) : (
                <View style={styles.posterFallback}>
                  <Ionicons name="film" size={40} color="rgba(255,255,255,0.46)" />
                </View>
              )}
            </View>

            <View style={styles.info}>
              {statusLabel ? (
                <View style={styles.statusPill}>
                  <Text style={styles.statusText}>{statusLabel}</Text>
                </View>
              ) : null}

              {meta ? (
                <Text style={styles.meta} numberOfLines={2}>
                  {meta}
                </Text>
              ) : null}

              <Text style={styles.title} numberOfLines={3}>
                {title}
              </Text>

              {next ? (
                <Text style={styles.next} numberOfLines={2}>
                  {next}
                </Text>
              ) : null}

              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
              </View>

              {progressText ? (
                <Text style={styles.progressText}>
                  {progressText}
                </Text>
              ) : null}
            </View>
          </GlassPanel>

          {loading ? (
            <View style={styles.stateBox}>
              <ActivityIndicator color="#ffffff" />
              <Text style={styles.stateText}>Carregando detalhes...</Text>
            </View>
          ) : error ? (
            <GlassPanel style={styles.actionCard} innerStyle={styles.actionInner} intensity={26}>
              <Text style={styles.actionTitle}>Não foi possível carregar</Text>
              <Text style={styles.actionText}>{error}</Text>

              <Pressable style={styles.secondaryButton} onPress={loadDetail}>
                <Text style={styles.secondaryButtonText}>Tentar novamente</Text>
              </Pressable>
            </GlassPanel>
          ) : (
            <GlassPanel style={styles.actionCard} innerStyle={styles.actionInner} intensity={26}>
              <Text style={styles.actionTitle}>Progresso</Text>

              <Text style={styles.actionText}>
                Marque o próximo episódio, capítulo ou item como assistido/concluído.
              </Text>

              <Pressable
                style={[styles.primaryButton, updating && styles.primaryButtonDisabled]}
                onPress={handleWatched}
                disabled={updating}
              >
                {updating ? (
                  <ActivityIndicator size="small" color="#111214" />
                ) : (
                  <>
                    <Ionicons name="checkmark" size={18} color="#111214" />
                    <Text style={styles.primaryButtonText}>Marcar como assistido</Text>
                  </>
                )}
              </Pressable>
            </GlassPanel>
          )}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#090a0c',
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 42,
  },
  topBar: {
    height: 48,
    marginBottom: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonGhost: {
    width: 44,
    height: 44,
  },
  topTitle: {
    flex: 1,
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '900',
    textAlign: 'center',
  },
  heroCard: {
    borderRadius: 34,
    marginBottom: 16,
  },
  heroInner: {
    padding: 16,
    flexDirection: 'row',
    gap: 16,
  },
  posterWrap: {
    width: 118,
    height: 170,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  poster: {
    width: '100%',
    height: '100%',
  },
  posterFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  statusPill: {
    alignSelf: 'flex-start',
    height: 28,
    paddingHorizontal: 11,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  statusText: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 11,
    fontWeight: '900',
  },
  meta: {
    color: 'rgba(199,199,255,0.92)',
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.85,
    marginBottom: 8,
  },
  title: {
    color: '#ffffff',
    fontSize: 24,
    lineHeight: 29,
    fontWeight: '900',
    marginBottom: 10,
  },
  next: {
    color: 'rgba(255,255,255,0.62)',
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '800',
    marginBottom: 12,
  },
  progressTrack: {
    width: '100%',
    height: 6,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.11)',
    marginBottom: 6,
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.76)',
  },
  progressText: {
    color: 'rgba(255,255,255,0.50)',
    fontSize: 12,
    fontWeight: '900',
  },
  actionCard: {
    borderRadius: 30,
  },
  actionInner: {
    padding: 20,
  },
  actionTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 8,
  },
  actionText: {
    color: 'rgba(255,255,255,0.62)',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
    marginBottom: 18,
  },
  primaryButton: {
    height: 46,
    borderRadius: 999,
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryButtonDisabled: {
    opacity: 0.74,
  },
  primaryButtonText: {
    color: '#111214',
    fontSize: 14,
    fontWeight: '900',
  },
  secondaryButton: {
    height: 42,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '900',
  },
  stateBox: {
    minHeight: 120,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  stateText: {
    color: 'rgba(255,255,255,0.62)',
    fontSize: 14,
    fontWeight: '800',
  },
});
