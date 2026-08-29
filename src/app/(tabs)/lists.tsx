import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AmbientOrbs, GlassPanel, GlassPill } from '@/components/FlexiGlass';
import { resolveImageUrl } from '@/services/home';
import { getMobileLists, type MobileCustomList } from '@/services/lists';

function formatDate(value: string | null) {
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
    return 'Atualizada recentemente';
  }
}

function ListCover({ customList }: { customList: MobileCustomList }) {
  const previewItems = customList.preview_items || [];
  const coverImage = resolveImageUrl(customList.image);

  if (previewItems.length >= 2) {
    return (
      <View style={styles.coverGrid}>
        {previewItems.slice(0, 4).map((item, index) => (
          <View key={`${item.id}-${index}`} style={styles.coverGridCell}>
            {item.image ? (
              <Image source={{ uri: resolveImageUrl(item.image) }} style={styles.coverGridImage} />
            ) : (
              <View style={styles.coverPlaceholder}>
                <Ionicons name="image-outline" size={18} color="rgba(255,255,255,0.42)" />
              </View>
            )}
          </View>
        ))}

        {Array.from({ length: Math.max(0, 4 - previewItems.length) }).map((_, index) => (
          <View key={`empty-${index}`} style={styles.coverGridCell}>
            <View style={styles.coverPlaceholder}>
              <Ionicons name="albums-outline" size={18} color="rgba(255,255,255,0.28)" />
            </View>
          </View>
        ))}
      </View>
    );
  }

  if (coverImage) {
    return (
      <View style={styles.coverSingle}>
        <Image source={{ uri: coverImage }} style={styles.coverSingleImage} />
      </View>
    );
  }

  return (
    <View style={styles.coverEmpty}>
      <Ionicons name="albums-outline" size={30} color="rgba(255,255,255,0.58)" />
    </View>
  );
}

function ListCard({ customList }: { customList: MobileCustomList }) {
  return (
    <GlassPanel style={styles.listCard} innerStyle={styles.listCardInner} intensity={26}>
      <View style={styles.listCardContent}>
        <ListCover customList={customList} />

        <View style={styles.listTextArea}>
          <View style={styles.listTopRow}>
            <View style={styles.titleArea}>
              <Text numberOfLines={1} style={styles.listTitle}>
                {customList.name}
              </Text>

              {!!customList.description && (
                <Text numberOfLines={2} style={styles.listDescription}>
                  {customList.description}
                </Text>
              )}
            </View>

            <View style={styles.chevron}>
              <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.48)" />
            </View>
          </View>

          <View style={styles.metaRow}>
            <GlassPill style={styles.metaPill}>
              <View style={styles.metaPillContent}>
                <Ionicons name="library-outline" size={13} color="rgba(255,255,255,0.72)" />
                <Text style={styles.metaPillText}>
                  {customList.item_count} {customList.item_count === 1 ? 'item' : 'itens'}
                </Text>
              </View>
            </GlassPill>

            {customList.collaborators.length > 0 && (
              <GlassPill style={styles.metaPill}>
                <View style={styles.metaPillContent}>
                  <Ionicons name="people-outline" size={13} color="rgba(255,255,255,0.72)" />
                  <Text style={styles.metaPillText}>
                    {customList.collaborators.length}
                  </Text>
                </View>
              </GlassPill>
            )}

            {customList.is_owner && (
              <GlassPill style={styles.ownerPill}>
                <View style={styles.metaPillContent}>
                  <Ionicons name="person-outline" size={13} color="rgba(255,255,255,0.78)" />
                  <Text style={styles.ownerPillText}>Sua lista</Text>
                </View>
              </GlassPill>
            )}
          </View>

          <Text numberOfLines={1} style={styles.updatedText}>
            Atualizada em {formatDate(customList.last_added_at)}
          </Text>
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

  const loadLists = useCallback(async (showRefreshing = false) => {
    try {
      if (showRefreshing) {
        setRefreshing(true);
      } else {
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

  useFocusEffect(
    useCallback(() => {
      loadLists(false);
    }, [loadLists]),
  );

  return (
    <View style={styles.screen}>
      <LinearGradient
        colors={['#1a1b1f', '#101114', '#08090b']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <AmbientOrbs />

      <SafeAreaView style={styles.safeArea}>
        <FlatList
          data={lists}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadLists(true)}
              tintColor="#ffffff"
            />
          }
          ListHeaderComponent={
            <View style={styles.header}>
              <GlassPill style={styles.eyebrowPill}>
                <View style={styles.eyebrowContent}>
                  <Ionicons name="albums-outline" size={14} color="rgba(255,255,255,0.8)" />
                  <Text style={styles.eyebrow}>Suas coleções</Text>
                </View>
              </GlassPill>

              <Text style={styles.title}>Listas</Text>
              <Text style={styles.subtitle}>
                Organize filmes, séries, livros, jogos e tudo que você acompanha em coleções personalizadas.
              </Text>

              <GlassPanel style={styles.summaryCard} innerStyle={styles.summaryInner} intensity={24}>
                <View style={styles.summaryIcon}>
                  <Ionicons name="sparkles-outline" size={22} color="#ffffff" />
                </View>

                <View style={styles.summaryTextArea}>
                  <Text style={styles.summaryTitle}>
                    {lists.length} {lists.length === 1 ? 'lista criada' : 'listas criadas'}
                  </Text>
                  <Text style={styles.summarySubtitle}>
                    {lists.reduce((total, item) => total + item.item_count, 0)} itens organizados
                  </Text>
                </View>
              </GlassPanel>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptyArea}>
              {loading ? (
                <GlassPanel style={styles.stateCard} innerStyle={styles.stateInner} intensity={24}>
                  <ActivityIndicator color="#ffffff" />
                  <Text style={styles.stateTitle}>Carregando listas...</Text>
                </GlassPanel>
              ) : error ? (
                <GlassPanel style={styles.stateCard} innerStyle={styles.stateInner} intensity={24}>
                  <Ionicons name="warning-outline" size={28} color="#ffffff" />
                  <Text style={styles.stateTitle}>Não foi possível carregar</Text>
                  <Text style={styles.stateText}>{error}</Text>
                </GlassPanel>
              ) : (
                <GlassPanel style={styles.stateCard} innerStyle={styles.stateInner} intensity={24}>
                  <Ionicons name="albums-outline" size={32} color="#ffffff" />
                  <Text style={styles.stateTitle}>Nenhuma lista por aqui</Text>
                  <Text style={styles.stateText}>
                    Crie suas listas na versão web por enquanto. Em breve você poderá criar e editar listas direto pelo app.
                  </Text>
                </GlassPanel>
              )}
            </View>
          }
          renderItem={({ item }) => <ListCard customList={item} />}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListFooterComponent={<View style={styles.footerSpace} />}
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#08090b',
  },
  safeArea: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 112,
  },
  header: {
    marginBottom: 18,
  },
  eyebrowPill: {
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  eyebrowContent: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  eyebrow: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  title: {
    color: '#ffffff',
    fontSize: 38,
    lineHeight: 43,
    fontWeight: '900',
    letterSpacing: -1.2,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.64)',
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '600',
    marginTop: 8,
    maxWidth: 330,
  },
  summaryCard: {
    marginTop: 20,
    borderRadius: 28,
  },
  summaryInner: {
    padding: 16,
  },
  summaryIcon: {
    width: 46,
    height: 46,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 13,
  },
  summaryTextArea: {
    gap: 3,
  },
  summaryTitle: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '900',
  },
  summarySubtitle: {
    color: 'rgba(255,255,255,0.58)',
    fontSize: 13,
    fontWeight: '700',
  },
  listCard: {
    borderRadius: 30,
  },
  listCardInner: {
    padding: 12,
  },
  listCardContent: {
    flexDirection: 'row',
    gap: 13,
  },
  coverGrid: {
    width: 92,
    height: 112,
    borderRadius: 22,
    overflow: 'hidden',
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
  },
  coverGridCell: {
    width: '50%',
    height: '50%',
    overflow: 'hidden',
  },
  coverGridImage: {
    width: '100%',
    height: '100%',
  },
  coverPlaceholder: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.055)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverSingle: {
    width: 92,
    height: 112,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
  },
  coverSingleImage: {
    width: '100%',
    height: '100%',
  },
  coverEmpty: {
    width: 92,
    height: 112,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.075)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  listTextArea: {
    flex: 1,
    paddingVertical: 4,
  },
  listTopRow: {
    flexDirection: 'row',
    gap: 8,
  },
  titleArea: {
    flex: 1,
  },
  listTitle: {
    color: '#ffffff',
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '900',
    letterSpacing: -0.35,
  },
  listDescription: {
    color: 'rgba(255,255,255,0.56)',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    marginTop: 4,
  },
  chevron: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.07)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 12,
  },
  metaPill: {
    alignSelf: 'flex-start',
  },
  metaPillContent: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaPillText: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 11,
    fontWeight: '900',
  },
  ownerPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  ownerPillText: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 11,
    fontWeight: '900',
  },
  updatedText: {
    color: 'rgba(255,255,255,0.44)',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 10,
  },
  separator: {
    height: 12,
  },
  emptyArea: {
    paddingTop: 18,
  },
  stateCard: {
    borderRadius: 30,
  },
  stateInner: {
    minHeight: 210,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  stateTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '900',
    textAlign: 'center',
  },
  stateText: {
    color: 'rgba(255,255,255,0.58)',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    textAlign: 'center',
  },
  footerSpace: {
    height: 20,
  },
});
