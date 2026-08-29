import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AmbientOrbs, GlassPanel, GlassPill } from '@/components/FlexiGlass';
import { getMobileLists, type MobileCustomList } from '@/services/lists';
import { resolveImageUrl } from '@/services/home';

function formatDate(value?: string | null) {
  if (!value) {
    return 'Sem itens recentes';
  }

  try {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(value));
  } catch {
    return 'Atualizado recentemente';
  }
}

function getItemCountLabel(count: number) {
  if (count === 0) {
    return 'Nenhum item';
  }

  if (count === 1) {
    return '1 item';
  }

  return `${count} itens`;
}

function ListCover({ customList }: { customList: MobileCustomList }) {
  const coverUrl = resolveImageUrl(customList.image);
  const previewItems = customList.preview_items.slice(0, 4);

  if (previewItems.length >= 2) {
    return (
      <View style={styles.previewGrid}>
        {previewItems.map((item) => {
          const imageUrl = resolveImageUrl(item.image);

          return (
            <View key={`${item.id}-${item.title}`} style={styles.previewCell}>
              {imageUrl ? (
                <Image source={{ uri: imageUrl }} style={styles.previewImage} />
              ) : (
                <View style={styles.previewFallback}>
                  <Ionicons name="albums" size={18} color="rgba(255,255,255,0.55)" />
                </View>
              )}
            </View>
          );
        })}

        {Array.from({ length: Math.max(0, 4 - previewItems.length) }).map((_, index) => (
          <View key={`empty-${index}`} style={styles.previewCell}>
            <View style={styles.previewFallback}>
              <Ionicons name="albums" size={18} color="rgba(255,255,255,0.28)" />
            </View>
          </View>
        ))}
      </View>
    );
  }

  if (coverUrl) {
    return <Image source={{ uri: coverUrl }} style={styles.singleCover} />;
  }

  return (
    <LinearGradient
      colors={['rgba(255,255,255,0.14)', 'rgba(255,255,255,0.04)']}
      style={styles.emptyCover}
    >
      <Ionicons name="albums" size={34} color="rgba(255,255,255,0.72)" />
    </LinearGradient>
  );
}

function ListCard({ customList }: { customList: MobileCustomList }) {
  return (
    <GlassPanel style={styles.listCard} innerStyle={styles.listCardInner} intensity={26}>
      <View style={styles.listCardContent}>
        <ListCover customList={customList} />

        <View style={styles.listInfo}>
          <View style={styles.listTitleRow}>
            <Text numberOfLines={2} style={styles.listTitle}>
              {customList.name}
            </Text>

            {customList.is_owner ? (
              <View style={styles.ownerBadge}>
                <Ionicons name="person" size={11} color="rgba(255,255,255,0.82)" />
                <Text style={styles.ownerBadgeText}>Sua</Text>
              </View>
            ) : null}
          </View>

          {customList.description ? (
            <Text numberOfLines={2} style={styles.listDescription}>
              {customList.description}
            </Text>
          ) : (
            <Text numberOfLines={2} style={styles.listDescriptionMuted}>
              Lista personalizada do FlexiHub.
            </Text>
          )}

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons name="layers" size={14} color="rgba(255,255,255,0.58)" />
              <Text style={styles.metaText}>{getItemCountLabel(customList.item_count)}</Text>
            </View>

            <View style={styles.metaItem}>
              <Ionicons name="time" size={14} color="rgba(255,255,255,0.58)" />
              <Text style={styles.metaText}>{formatDate(customList.last_added_at)}</Text>
            </View>
          </View>

          {customList.collaborators.length > 0 ? (
            <View style={styles.collabRow}>
              <Ionicons name="people" size={14} color="rgba(255,255,255,0.58)" />
              <Text numberOfLines={1} style={styles.collabText}>
                {customList.collaborators.length === 1
                  ? '1 colaborador'
                  : `${customList.collaborators.length} colaboradores`}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </GlassPanel>
  );
}

export default function ListsScreen() {
  const [lists, setLists] = useState<MobileCustomList[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const totalItems = useMemo(
    () => lists.reduce((total, customList) => total + customList.item_count, 0),
    [lists],
  );

  const loadLists = useCallback(async ({ silent = false } = {}) => {
    try {
      if (!silent) {
        setLoading(true);
      }

      setError('');

      const response = await getMobileLists();

      setLists(response.results || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível carregar suas listas.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadLists();
  }, [loadLists]);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    loadLists({ silent: true });
  }, [loadLists]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient colors={['#1a1b1f', '#111214', '#090a0c']} style={StyleSheet.absoluteFill} />
      <AmbientOrbs />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} tintColor="#fff" onRefresh={handleRefresh} />
        }
      >
        <View style={styles.header}>
          <GlassPill style={styles.headerPill}>
            <View style={styles.headerPillContent}>
              <Ionicons name="albums" size={15} color="#fff" />
              <Text style={styles.headerPillText}>Coleções personalizadas</Text>
            </View>
          </GlassPill>

          <Text style={styles.title}>Listas</Text>
          <Text style={styles.subtitle}>
            Organize séries, filmes, livros, jogos e tudo que você acompanha em coleções próprias.
          </Text>
        </View>

        <View style={styles.statsRow}>
          <GlassPanel style={styles.statCard} innerStyle={styles.statInner} intensity={22}>
            <Text style={styles.statValue}>{lists.length}</Text>
            <Text style={styles.statLabel}>{lists.length === 1 ? 'lista' : 'listas'}</Text>
          </GlassPanel>

          <GlassPanel style={styles.statCard} innerStyle={styles.statInner} intensity={22}>
            <Text style={styles.statValue}>{totalItems}</Text>
            <Text style={styles.statLabel}>{totalItems === 1 ? 'item salvo' : 'itens salvos'}</Text>
          </GlassPanel>
        </View>

        {loading ? (
          <GlassPanel style={styles.stateCard} innerStyle={styles.stateInner} intensity={24}>
            <ActivityIndicator color="#fff" />
            <Text style={styles.stateTitle}>Carregando suas listas</Text>
            <Text style={styles.stateText}>Buscando suas coleções no FlexiHub.</Text>
          </GlassPanel>
        ) : error ? (
          <GlassPanel style={styles.stateCard} innerStyle={styles.stateInner} intensity={24}>
            <Ionicons name="warning" size={32} color="rgba(255,255,255,0.82)" />
            <Text style={styles.stateTitle}>Não foi possível carregar</Text>
            <Text style={styles.stateText}>{error}</Text>
          </GlassPanel>
        ) : lists.length === 0 ? (
          <GlassPanel style={styles.stateCard} innerStyle={styles.stateInner} intensity={24}>
            <Ionicons name="albums-outline" size={36} color="rgba(255,255,255,0.82)" />
            <Text style={styles.stateTitle}>Nenhuma lista por enquanto</Text>
            <Text style={styles.stateText}>
              Quando você criar listas no FlexiHub, elas aparecerão aqui automaticamente.
            </Text>
          </GlassPanel>
        ) : (
          <View style={styles.listStack}>
            {lists.map((customList) => (
              <ListCard key={customList.id} customList={customList} />
            ))}
          </View>
        )}

        <GlassPanel style={styles.noticeCard} innerStyle={styles.noticeInner} intensity={18}>
          <Ionicons name="construct" size={18} color="rgba(255,255,255,0.78)" />
          <Text style={styles.noticeText}>
            Nesta primeira versão mobile, as listas já são carregadas da sua conta. A criação,
            edição e detalhes entram na próxima etapa.
          </Text>
        </GlassPanel>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#090a0c',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 112,
  },
  header: {
    marginBottom: 22,
  },
  headerPill: {
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  headerPillContent: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerPillText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
  title: {
    color: '#fff',
    fontSize: 42,
    lineHeight: 46,
    fontWeight: '900',
    letterSpacing: -1.4,
  },
  subtitle: {
    marginTop: 10,
    color: 'rgba(255,255,255,0.62)',
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 18,
  },
  statCard: {
    flex: 1,
    borderRadius: 26,
  },
  statInner: {
    padding: 18,
  },
  statValue: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.8,
  },
  statLabel: {
    marginTop: 3,
    color: 'rgba(255,255,255,0.56)',
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  listStack: {
    gap: 14,
  },
  listCard: {
    borderRadius: 30,
  },
  listCardInner: {
    padding: 13,
  },
  listCardContent: {
    flexDirection: 'row',
    gap: 14,
  },
  singleCover: {
    width: 104,
    height: 136,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  emptyCover: {
    width: 104,
    height: 136,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
  },
  previewGrid: {
    width: 104,
    height: 136,
    borderRadius: 22,
    overflow: 'hidden',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 2,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  previewCell: {
    width: 51,
    height: 67,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  previewFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listInfo: {
    flex: 1,
    paddingVertical: 3,
  },
  listTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  listTitle: {
    flex: 1,
    color: '#fff',
    fontSize: 19,
    lineHeight: 23,
    fontWeight: '900',
    letterSpacing: -0.35,
  },
  ownerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  ownerBadgeText: {
    color: 'rgba(255,255,255,0.84)',
    fontSize: 10,
    fontWeight: '900',
  },
  listDescription: {
    marginTop: 7,
    color: 'rgba(255,255,255,0.62)',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
  listDescriptionMuted: {
    marginTop: 7,
    color: 'rgba(255,255,255,0.40)',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
  metaRow: {
    marginTop: 13,
    gap: 7,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  metaText: {
    color: 'rgba(255,255,255,0.58)',
    fontSize: 12,
    fontWeight: '800',
  },
  collabRow: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  collabText: {
    color: 'rgba(255,255,255,0.50)',
    fontSize: 12,
    fontWeight: '800',
  },
  stateCard: {
    borderRadius: 30,
    marginTop: 8,
  },
  stateInner: {
    minHeight: 210,
    padding: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stateTitle: {
    marginTop: 14,
    color: '#fff',
    fontSize: 19,
    fontWeight: '900',
    textAlign: 'center',
  },
  stateText: {
    marginTop: 8,
    color: 'rgba(255,255,255,0.58)',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    textAlign: 'center',
  },
  noticeCard: {
    marginTop: 18,
    borderRadius: 26,
  },
  noticeInner: {
    padding: 16,
    flexDirection: 'row',
    gap: 11,
    alignItems: 'flex-start',
  },
  noticeText: {
    flex: 1,
    color: 'rgba(255,255,255,0.56)',
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '700',
  },
});
