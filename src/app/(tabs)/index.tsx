import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Image,
  PanResponder,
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
  getHomeNextUp,
  HomeMediaItem,
  HomeNextUpResponse,
  resolveImageUrl,
  updateMediaProgress,
} from '@/services/home';

type ViewMode = 'list' | 'grid';

const logo = require('../../../assets/flexihub/logo-mobile-tight.png');




function getSectionLabel(section?: { status?: string; status_label?: string } | null) {
  if (!section) {
    return 'Sua lista';
  }

  const status = section.status?.toLowerCase();
  const label = section.status_label?.toLowerCase();

  if (
    status === 'planning' ||
    status === 'planned' ||
    label === 'planejado' ||
    label === 'planejada'
  ) {
    return 'Em breve';
  }

  return section.status_label ?? 'Sua lista';
}

function getItemMeta(item: HomeMediaItem) {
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

  return parts.join(' • ');
}

function getProgressText(item: HomeMediaItem) {
  if (item.max_progress) {
    return `${item.progress ?? 0} de ${item.max_progress}`;
  }

  if (item.formatted_progress) {
    return item.formatted_progress;
  }

  return `${item.progress ?? 0}`;
}

function getProgressPercent(item: HomeMediaItem) {
  if (typeof item.progress_percent === 'number') {
    return Math.max(0, Math.min(100, item.progress_percent));
  }

  if (item.max_progress && typeof item.progress === 'number') {
    return Math.max(0, Math.min(100, (item.progress / item.max_progress) * 100));
  }

  return 0;
}

function getNextText(item: HomeMediaItem) {
  if (item.next_episode_title) {
    return item.next_episode_title;
  }

  if (item.next_event?.title) {
    return item.next_event.title;
  }

  if (item.next_episode_number) {
    return `Episódio ${item.next_episode_number}`;
  }

  return 'Próximo episódio';
}

function ListMediaCard({
  item,
  disabled,
  onWatched,
  onOpen,
}: {
  item: HomeMediaItem;
  disabled: boolean;
  onWatched: () => void;
  onOpen: () => void;
}) {
  const translateX = useRef(new Animated.Value(0)).current;

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dx) > 14 && Math.abs(gesture.dy) < 12,
        onPanResponderMove: (_, gesture) => {
          if (gesture.dx < 0) {
            translateX.setValue(Math.max(gesture.dx, -78));
          }
        },
        onPanResponderRelease: (_, gesture) => {
          if (gesture.dx < -62 && !disabled) {
            onWatched();
          }

          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
            friction: 7,
            tension: 80,
          }).start();
        },
      }),
    [disabled, onWatched, translateX],
  );

  const imageUrl = resolveImageUrl(item.image);
  const progressPercent = getProgressPercent(item);
return (
    <View style={styles.listCardWrap}>
      <Animated.View
        style={[
          styles.listCardAnimated,
          {
            transform: [{ translateX }],
          },
        ]}
        {...panResponder.panHandlers}
      >
        <GlassPanel style={styles.listCard} innerStyle={styles.listCardInner} intensity={28}>
          <Pressable style={styles.listPressArea} onPress={onOpen}>
            <View style={styles.posterWrap}>
              {imageUrl ? (
                <Image source={{ uri: imageUrl }} style={styles.poster} />
              ) : (
                <View style={styles.posterFallback}>
                  <Ionicons name="film" size={24} color="rgba(255,255,255,0.46)" />
                </View>
              )}
            </View>

            <View style={styles.listInfo}>
              <Text style={styles.itemMeta} numberOfLines={1}>
                {getItemMeta(item)}
              </Text>

              <Text style={styles.itemTitle} numberOfLines={1}>
                {item.title}
              </Text>

              <Text style={styles.itemNext} numberOfLines={1}>
                {getNextText(item)}
              </Text>

              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
              </View>

              <Text style={styles.progressText} numberOfLines={1}>
                {getProgressText(item)}
              </Text>
            </View>
          </Pressable>

          <Pressable
            style={[styles.watchedButton, disabled && styles.watchedButtonDisabled]}
            onPress={onWatched}
            disabled={disabled}
          >
            {disabled ? (
              <ActivityIndicator size="small" color="#111214" />
            ) : (
              <>
                <Ionicons name="checkmark" size={13} color="#111214" />
                <Text style={styles.watchedText}>Assistido</Text>
              </>
            )}
          </Pressable>
        </GlassPanel>
      </Animated.View>
    </View>
  );
}

function GridMediaCard({
  item,
  disabled,
  onWatched,
  onOpen,
}: {
  item: HomeMediaItem;
  disabled: boolean;
  onWatched: () => void;
  onOpen: () => void;
}) {
  const imageUrl = resolveImageUrl(item.image);
  const progressPercent = getProgressPercent(item);

  return (
    <GlassPanel style={styles.gridCard} innerStyle={styles.gridCardInner} intensity={28}>
      <Pressable style={styles.gridPressArea} onPress={onOpen}>
        <View style={styles.gridPosterWrap}>
          {imageUrl ? (
            <Image source={{ uri: imageUrl }} style={styles.gridPoster} />
          ) : (
            <View style={styles.posterFallback}>
              <Ionicons name="film" size={28} color="rgba(255,255,255,0.46)" />
            </View>
          )}
        </View>

        <Text style={styles.gridMeta} numberOfLines={1}>
          {getItemMeta(item)}
        </Text>

        <Text style={styles.gridTitle} numberOfLines={2}>
          {item.title}
        </Text>

        <Text style={styles.gridNext} numberOfLines={1}>
          {getNextText(item)}
        </Text>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
        </View>
      </Pressable>

      <Pressable
        style={[styles.gridWatchedButton, disabled && styles.watchedButtonDisabled]}
        onPress={onWatched}
        disabled={disabled}
      >
        {disabled ? (
          <ActivityIndicator size="small" color="#111214" />
        ) : (
          <>
            <Ionicons name="checkmark" size={13} color="#111214" />
            <Text style={styles.gridWatchedText}>Assistido</Text>
          </>
        )}
      </Pressable>
    </GlassPanel>
  );
}


function openMediaDetail(item: HomeMediaItem) {
  router.push({
    pathname: '/media/[mediaType]/[id]' as any,
    params: {
      mediaType: item.media_type,
      id: String(item.id),
      title: item.title,
      image: resolveImageUrl(item.image),
      meta: getItemMeta(item),
      next: getNextText(item),
      progressText: getProgressText(item),
      progressPercent: String(getProgressPercent(item)),
      statusLabel:
        item.status === 'planning' || item.status_label === 'Planejado'
          ? 'Em breve'
          : item.status_label,
    },
  });
}

export default function HomeScreen() {
  const [data, setData] = useState<HomeNextUpResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [selectedSectionIndex, setSelectedSectionIndex] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [processingKey, setProcessingKey] = useState('');
  const hasFocusedOnce = useRef(false);

  const loadHome = useCallback(async () => {
    const response = await getHomeNextUp(12);
    setData(response);
  }, []);

  useEffect(() => {
    let mounted = true;

    async function init() {
      try {
        setError('');
        const response = await getHomeNextUp(12);

        if (mounted) {
          setData(response);
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Não foi possível carregar sua Home.');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    init();

    return () => {
      mounted = false;
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!hasFocusedOnce.current) {
        hasFocusedOnce.current = true;
        return;
      }

      loadHome().catch((err) => {
        setError(err instanceof Error ? err.message : 'Não foi possível atualizar sua Home.');
      });
    }, [loadHome]),
  );

  const sections = data?.sections ?? [];
  const activeSection = sections[selectedSectionIndex] ?? sections[0] ?? null;

  const items = useMemo(() => {
    if (!activeSection) {
      return [];
    }

    return activeSection.media_types.flatMap((section) => section.items);
  }, [activeSection]);

  const onRefresh = useCallback(async () => {
    try {
      setRefreshing(true);
      setError('');
      await loadHome();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível atualizar sua Home.');
    } finally {
      setRefreshing(false);
    }
  }, [loadHome]);

  async function handleWatched(item: HomeMediaItem) {
    const key = `${item.media_type}-${item.id}`;

    try {
      setProcessingKey(key);
      await updateMediaProgress(item.media_type, item.id, 'increase');
      await loadHome();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível atualizar o progresso.');
    } finally {
      setProcessingKey('');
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
          <View style={styles.header}>
            <Image source={logo} style={styles.logo} resizeMode="contain" />

            <Text style={styles.subtitle}>
              Acompanhe suas séries, filmes, livros e tudo que você ama.
            </Text>
          </View>

          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleWrap}>
              <Text style={styles.sectionTitle}>
                {getSectionLabel(activeSection)}
              </Text>

              <Text style={styles.sectionCount}>
                {activeSection?.count ?? 0}
              </Text>
            </View>

            <View style={styles.viewToggle}>
              <Pressable
                style={[styles.viewButton, viewMode === 'list' && styles.viewButtonActive]}
                onPress={() => setViewMode('list')}
              >
                <Ionicons
                  name="list"
                  size={21}
                  color={viewMode === 'list' ? '#111214' : 'rgba(255,255,255,0.58)'}
                />
              </Pressable>

              <Pressable
                style={[styles.viewButton, viewMode === 'grid' && styles.viewButtonActive]}
                onPress={() => setViewMode('grid')}
              >
                <Ionicons
                  name="grid"
                  size={17}
                  color={viewMode === 'grid' ? '#111214' : 'rgba(255,255,255,0.58)'}
                />
              </Pressable>
            </View>
          </View>

          {sections.length > 1 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.sectionPicker}
            >
              {sections.map((section, index) => {
                const active = index === selectedSectionIndex;

                return (
                  <Pressable
                    key={section.status}
                    style={[styles.sectionChip, active && styles.sectionChipActive]}
                    onPress={() => setSelectedSectionIndex(index)}
                  >
                    <Text style={[styles.sectionChipText, active && styles.sectionChipTextActive]}>
                      {getSectionLabel(section)}
                    </Text>

                    <View style={[styles.sectionChipCount, active && styles.sectionChipCountActive]}>
                      <Text style={styles.sectionChipCountText}>
                        {section.count}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : null}

          {loading ? (
            <View style={styles.stateBox}>
              <ActivityIndicator color="#ffffff" />
              <Text style={styles.stateText}>Carregando sua lista...</Text>
            </View>
          ) : error ? (
            <GlassPanel style={styles.feedbackPanel} innerStyle={styles.feedbackInner}>
              <Text style={styles.feedbackTitle}>Algo deu errado</Text>
              <Text style={styles.feedbackText}>{error}</Text>
              <Pressable style={styles.retryButton} onPress={onRefresh}>
                <Text style={styles.retryText}>Tentar novamente</Text>
              </Pressable>
            </GlassPanel>
          ) : items.length === 0 ? (
            <GlassPanel style={styles.feedbackPanel} innerStyle={styles.feedbackInner}>
              <Text style={styles.feedbackTitle}>Nada por aqui ainda</Text>
              <Text style={styles.feedbackText}>
                Quando houver itens nessa seção, eles aparecerão aqui.
              </Text>
            </GlassPanel>
          ) : viewMode === 'list' ? (
            <View style={styles.list}>
              {items.map((item) => {
                const key = `${item.media_type}-${item.id}`;

                return (
                  <ListMediaCard
                    key={key}
                    item={item}
                    disabled={processingKey === key}
                    onWatched={() => handleWatched(item)}
                    onOpen={() => openMediaDetail(item)}
                  />
                );
              })}
            </View>
          ) : (
            <View style={styles.grid}>
              {items.map((item) => {
                const key = `${item.media_type}-${item.id}`;

                return (
                  <GridMediaCard
                    key={key}
                    item={item}
                    disabled={processingKey === key}
                    onWatched={() => handleWatched(item)}
                    onOpen={() => openMediaDetail(item)}
                  />
                );
              })}
            </View>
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
    paddingTop: 26,
    paddingBottom: 128,
  },
  header: {
    width: '100%',
    alignItems: 'flex-start',
    marginBottom: 26,
  },
  logo: {
    width: 198,
    height: 52,
    marginBottom: 18,
    marginLeft: -8,
  },
  subtitle: {
    maxWidth: 342,
    color: 'rgba(255,255,255,0.64)',
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '700',
    textAlign: 'left',
  },
  sectionHeader: {
    width: '100%',
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
  },
  sectionTitleWrap: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
  },
  sectionTitle: {
    color: '#ffffff',
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '900',
  },
  sectionCount: {
    color: 'rgba(255,255,255,0.46)',
    fontSize: 18,
    fontWeight: '900',
  },
  viewToggle: {
    height: 46,
    padding: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.13)',
    backgroundColor: 'rgba(255,255,255,0.055)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewButton: {
    width: 38,
    height: 38,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewButtonActive: {
    backgroundColor: '#ffffff',
  },
  sectionPicker: {
    paddingBottom: 16,
    gap: 8,
  },
  sectionChip: {
    height: 34,
    paddingLeft: 13,
    paddingRight: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.11)',
    backgroundColor: 'rgba(255,255,255,0.045)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionChipActive: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderColor: 'rgba(255,255,255,0.9)',
  },
  sectionChipText: {
    color: 'rgba(255,255,255,0.58)',
    fontSize: 12,
    fontWeight: '900',
  },
  sectionChipTextActive: {
    color: '#111214',
  },
  sectionChipCount: {
    minWidth: 23,
    height: 23,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionChipCountActive: {
    backgroundColor: 'rgba(17,18,20,0.10)',
  },
  sectionChipCountText: {
    color: 'rgba(17,18,20,0.72)',
    fontSize: 12,
    fontWeight: '900',
  },
  list: {
    gap: 9,
  },
  listCardWrap: {
    width: '100%',
  },
  listCardAnimated: {
    width: '100%',
  },
  listCard: {
    width: '100%',
    borderRadius: 28,
  },
  listCardInner: {
    minHeight: 112,
    padding: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  listPressArea: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  posterWrap: {
    width: 68,
    height: 94,
    borderRadius: 18,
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
  listInfo: {
    flex: 1,
    minWidth: 0,
    alignSelf: 'stretch',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  itemMeta: {
    color: 'rgba(199,199,255,0.92)',
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.75,
    marginBottom: 4,
  },
  itemTitle: {
    color: '#ffffff',
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '900',
    marginBottom: 4,
  },
  itemNext: {
    color: 'rgba(255,255,255,0.57)',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
    marginBottom: 6,
  },
  bottomRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  progressBox: {
    flex: 1,
    minWidth: 0,
  },
  progressTrack: {
    width: '100%',
    height: 5,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.11)',
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.72)',
  },
  progressText: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 11,
    fontWeight: '900',
  },
  watchedButton: {
    height: 29,
    minWidth: 78,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  watchedButtonDisabled: {
    opacity: 0.74,
  },
  watchedText: {
    color: '#111214',
    fontSize: 11,
    fontWeight: '900',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  gridCard: {
    width: '48%',
    borderRadius: 28,
  },
  gridCardInner: {
    padding: 10,
  },
  gridPressArea: {
    width: '100%',
  },
  gridPosterWrap: {
    width: '100%',
    aspectRatio: 0.72,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginBottom: 10,
  },
  gridPoster: {
    width: '100%',
    height: '100%',
  },
  gridMeta: {
    color: 'rgba(199,199,255,0.92)',
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.9,
    marginBottom: 5,
  },
  gridTitle: {
    color: '#ffffff',
    fontSize: 15,
    lineHeight: 18,
    fontWeight: '900',
    marginBottom: 5,
  },
  gridNext: {
    color: 'rgba(255,255,255,0.56)',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 8,
  },
  gridWatchedButton: {
    height: 34,
    marginTop: 8,
    borderRadius: 999,
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  gridWatchedText: {
    color: '#111214',
    fontSize: 11,
    fontWeight: '900',
  },
  stateBox: {
    minHeight: 240,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  stateText: {
    color: 'rgba(255,255,255,0.62)',
    fontSize: 14,
    fontWeight: '800',
  },
  feedbackPanel: {
    borderRadius: 30,
  },
  feedbackInner: {
    padding: 22,
  },
  feedbackTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 8,
  },
  feedbackText: {
    color: 'rgba(255,255,255,0.64)',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
  },
  retryButton: {
    height: 42,
    marginTop: 16,
    borderRadius: 999,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryText: {
    color: '#111214',
    fontSize: 14,
    fontWeight: '900',
  },
});
