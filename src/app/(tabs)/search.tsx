import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AmbientOrbs, GlassPanel } from '@/components/FlexiGlass';
import {
  MobileSearchResult,
  SearchMediaType,
  addMediaToLibrary,
  searchMedia,
} from '@/services/search';

const mediaTypes: {
  label: string;
  value: SearchMediaType;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { label: 'Séries', value: 'tv', icon: 'tv' },
  { label: 'Filmes', value: 'movie', icon: 'film' },
  { label: 'Animes', value: 'anime', icon: 'sparkles' },
  { label: 'Mangás', value: 'manga', icon: 'book' },
  { label: 'Jogos', value: 'game', icon: 'game-controller' },
  { label: 'Livros', value: 'book', icon: 'library' },
  { label: 'HQs', value: 'comic', icon: 'albums' },
  { label: 'Boardgames', value: 'boardgame', icon: 'dice' },
];

function getTypeLabel(type: string) {
  return mediaTypes.find((item) => item.value === type)?.label || type;
}

function getResultKey(item: MobileSearchResult) {
  return `${item.source}-${item.media_type}-${item.media_id}`;
}

function SearchResultCard({
  item,
  adding,
  added,
  onAdd,
}: {
  item: MobileSearchResult;
  adding: boolean;
  added: boolean;
  onAdd: () => void;
}) {
  return (
    <GlassPanel style={styles.resultCard} innerStyle={styles.resultInner} intensity={24}>
      <View style={styles.posterWrap}>
        {item.image ? (
          <Image source={{ uri: item.image }} style={styles.poster} />
        ) : (
          <View style={styles.posterFallback}>
            <Ionicons name="image" size={28} color="rgba(255,255,255,0.38)" />
          </View>
        )}
      </View>

      <View style={styles.resultInfo}>
        <Text style={styles.resultType} numberOfLines={1}>
          {getTypeLabel(item.media_type)} • {item.source?.toUpperCase()}
        </Text>

        <Text style={styles.resultTitle} numberOfLines={3}>
          {item.title}
        </Text>

        <Text style={styles.resultId} numberOfLines={1}>
          ID: {item.media_id}
        </Text>
      </View>

      <Pressable
        style={[styles.addButton, added && styles.addButtonAdded]}
        onPress={onAdd}
        disabled={adding || added}
      >
        {adding ? (
          <ActivityIndicator size="small" color="#111214" />
        ) : (
          <Ionicons
            name={added ? 'checkmark' : 'add'}
            size={19}
            color={added ? '#111214' : '#111214'}
          />
        )}
      </Pressable>
    </GlassPanel>
  );
}

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [selectedType, setSelectedType] = useState<SearchMediaType>('tv');
  const [results, setResults] = useState<MobileSearchResult[]>([]);
  const [totalResults, setTotalResults] = useState(0);
  const [searchedQuery, setSearchedQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [addingKey, setAddingKey] = useState('');
  const [addedKeys, setAddedKeys] = useState<Record<string, boolean>>({});
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const canSearch = useMemo(() => query.trim().length >= 2 && !loading, [query, loading]);

  async function handleSearch() {
    const cleanQuery = query.trim();

    if (cleanQuery.length < 2) {
      setError('Digite pelo menos 2 caracteres para buscar.');
      return;
    }

    try {
      Keyboard.dismiss();
      setLoading(true);
      setError('');
      setNotice('');
      setAddedKeys({});

      const response = await searchMedia(cleanQuery, selectedType, 1);

      setResults(response.results?.results || []);
      setTotalResults(response.results?.total_results || 0);
      setSearchedQuery(cleanQuery);
    } catch (err) {
      setResults([]);
      setTotalResults(0);
      setError(err instanceof Error ? err.message : 'Não foi possível realizar a busca.');
    } finally {
      setLoading(false);
    }
  }

  async function handleAdd(item: MobileSearchResult) {
    const key = getResultKey(item);

    try {
      setAddingKey(key);
      setError('');
      setNotice('');

      const response = await addMediaToLibrary(item);

      setAddedKeys((current) => ({
        ...current,
        [key]: true,
      }));

      setNotice(
        response.already_exists
          ? `${item.title} já estava na sua lista.`
          : `${item.title} foi adicionado à sua lista.`,
      );

      if (response.media?.id && response.media?.media_type) {
        router.push({
          pathname: '/media/[mediaType]/[id]',
          params: {
            mediaType: response.media.media_type,
            id: String(response.media.id),
            title: response.media.title || item.title,
            image: response.media.image || item.image || '',
            meta: response.media.media_type_label || getTypeLabel(item.media_type),
            next: response.media.next_episode_title || '',
            progressText: response.media.max_progress
              ? `${response.media.progress ?? 0} de ${response.media.max_progress}`
              : response.media.formatted_progress || '',
            progressPercent: String(response.media.progress_percent ?? 0),
            statusLabel: response.media.status_label || '',
          },
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível adicionar este item.');
    } finally {
      setAddingKey('');
    }
  }

  function handleChangeType(type: SearchMediaType) {
    setSelectedType(type);
    setResults([]);
    setTotalResults(0);
    setSearchedQuery('');
    setError('');
    setNotice('');
    setAddedKeys({});
  }

  return (
    <LinearGradient colors={['#191a1f', '#101114', '#08090b']} style={styles.screen}>
      <AmbientOrbs />

      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.header}>
            <Text style={styles.eyebrow}>FlexiHub</Text>
            <Text style={styles.title}>Buscar</Text>
            <Text style={styles.subtitle}>
              Encontre séries, filmes, livros, jogos e outros conteúdos para acompanhar.
            </Text>
          </View>

          <GlassPanel style={styles.searchCard} innerStyle={styles.searchInner} intensity={30}>
            <View style={styles.inputRow}>
              <Ionicons name="search" size={21} color="rgba(255,255,255,0.58)" />

              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Busque por Ted Lasso, Harry Potter..."
                placeholderTextColor="rgba(255,255,255,0.36)"
                style={styles.input}
                returnKeyType="search"
                onSubmitEditing={handleSearch}
                autoCapitalize="none"
                autoCorrect={false}
              />

              {query ? (
                <Pressable
                  style={styles.clearButton}
                  onPress={() => {
                    setQuery('');
                    setResults([]);
                    setTotalResults(0);
                    setSearchedQuery('');
                    setError('');
                    setNotice('');
                    setAddedKeys({});
                  }}
                >
                  <Ionicons name="close" size={18} color="rgba(255,255,255,0.62)" />
                </Pressable>
              ) : null}
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.typeScroll}
            >
              {mediaTypes.map((type) => {
                const active = selectedType === type.value;

                return (
                  <Pressable
                    key={type.value}
                    style={[styles.typeChip, active && styles.typeChipActive]}
                    onPress={() => handleChangeType(type.value)}
                  >
                    <Ionicons
                      name={type.icon}
                      size={15}
                      color={active ? '#111214' : 'rgba(255,255,255,0.66)'}
                    />
                    <Text style={[styles.typeChipText, active && styles.typeChipTextActive]}>
                      {type.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <Pressable
              style={[styles.searchButton, !canSearch && styles.searchButtonDisabled]}
              onPress={handleSearch}
              disabled={!canSearch}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#111214" />
              ) : (
                <>
                  <Ionicons name="search" size={18} color="#111214" />
                  <Text style={styles.searchButtonText}>Buscar</Text>
                </>
              )}
            </Pressable>
          </GlassPanel>

          {notice ? (
            <GlassPanel style={styles.noticeCard} innerStyle={styles.noticeInner} intensity={22}>
              <Ionicons name="checkmark-circle" size={20} color="rgba(255,255,255,0.86)" />
              <Text style={styles.noticeText}>{notice}</Text>
            </GlassPanel>
          ) : null}

          {error ? (
            <GlassPanel style={styles.stateCard} innerStyle={styles.stateInner} intensity={24}>
              <Ionicons name="alert-circle" size={24} color="rgba(255,255,255,0.72)" />
              <Text style={styles.stateTitle}>Algo deu errado</Text>
              <Text style={styles.stateText}>{error}</Text>
            </GlassPanel>
          ) : null}

          {!error && searchedQuery ? (
            <View style={styles.resultsHeader}>
              <Text style={styles.resultsTitle}>
                Resultado para “{searchedQuery}”
              </Text>

              <Text style={styles.resultsCount}>
                {totalResults} encontrado{totalResults === 1 ? '' : 's'}
              </Text>
            </View>
          ) : null}

          {!loading && !error && searchedQuery && results.length === 0 ? (
            <GlassPanel style={styles.stateCard} innerStyle={styles.stateInner} intensity={24}>
              <Ionicons name="sad" size={24} color="rgba(255,255,255,0.72)" />
              <Text style={styles.stateTitle}>Nenhum resultado</Text>
              <Text style={styles.stateText}>
                Tente outro termo ou outro tipo de mídia.
              </Text>
            </GlassPanel>
          ) : null}

          <View style={styles.resultsList}>
            {results.map((item) => {
              const key = getResultKey(item);

              return (
                <SearchResultCard
                  key={key}
                  item={item}
                  adding={addingKey === key}
                  added={Boolean(addedKeys[key])}
                  onAdd={() => handleAdd(item)}
                />
              );
            })}
          </View>

          {!searchedQuery && !error ? (
            <GlassPanel style={styles.emptyCard} innerStyle={styles.emptyInner} intensity={22}>
              <View style={styles.emptyIcon}>
                <Ionicons name="sparkles" size={24} color="rgba(255,255,255,0.76)" />
              </View>

              <Text style={styles.emptyTitle}>Busque qualquer conteúdo</Text>

              <Text style={styles.emptyText}>
                Escolha o tipo de mídia, digite o nome e o FlexiHub busca nos provedores conectados.
              </Text>
            </GlassPanel>
          ) : null}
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
    paddingBottom: 110,
  },
  header: {
    marginBottom: 22,
  },
  eyebrow: {
    color: 'rgba(199,199,255,0.88)',
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  title: {
    color: '#ffffff',
    fontSize: 38,
    lineHeight: 43,
    fontWeight: '900',
    letterSpacing: -1.3,
    marginBottom: 8,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.58)',
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '700',
  },
  searchCard: {
    borderRadius: 32,
    marginBottom: 14,
  },
  searchInner: {
    padding: 16,
  },
  inputRow: {
    height: 52,
    borderRadius: 24,
    paddingHorizontal: 15,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  input: {
    flex: 1,
    height: '100%',
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
  clearButton: {
    width: 30,
    height: 30,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeScroll: {
    gap: 8,
    paddingBottom: 14,
  },
  typeChip: {
    height: 36,
    paddingHorizontal: 13,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.075)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  typeChipActive: {
    backgroundColor: '#ffffff',
    borderColor: '#ffffff',
  },
  typeChipText: {
    color: 'rgba(255,255,255,0.68)',
    fontSize: 12,
    fontWeight: '900',
  },
  typeChipTextActive: {
    color: '#111214',
  },
  searchButton: {
    height: 48,
    borderRadius: 999,
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  searchButtonDisabled: {
    opacity: 0.42,
  },
  searchButtonText: {
    color: '#111214',
    fontSize: 15,
    fontWeight: '900',
  },
  noticeCard: {
    borderRadius: 24,
    marginBottom: 16,
  },
  noticeInner: {
    paddingHorizontal: 16,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  noticeText: {
    flex: 1,
    color: 'rgba(255,255,255,0.78)',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '800',
  },
  resultsHeader: {
    marginBottom: 13,
  },
  resultsTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 4,
  },
  resultsCount: {
    color: 'rgba(255,255,255,0.48)',
    fontSize: 13,
    fontWeight: '800',
  },
  resultsList: {
    gap: 12,
  },
  resultCard: {
    borderRadius: 28,
  },
  resultInner: {
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },
  posterWrap: {
    width: 62,
    height: 92,
    borderRadius: 17,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.07)',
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
  resultInfo: {
    flex: 1,
    minWidth: 0,
  },
  resultType: {
    color: 'rgba(199,199,255,0.90)',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  resultTitle: {
    color: '#ffffff',
    fontSize: 17,
    lineHeight: 21,
    fontWeight: '900',
    marginBottom: 6,
  },
  resultId: {
    color: 'rgba(255,255,255,0.42)',
    fontSize: 12,
    fontWeight: '800',
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonAdded: {
    backgroundColor: 'rgba(255,255,255,0.72)',
  },
  stateCard: {
    borderRadius: 28,
    marginBottom: 18,
  },
  stateInner: {
    padding: 20,
    alignItems: 'center',
  },
  stateTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '900',
    marginTop: 10,
    marginBottom: 6,
  },
  stateText: {
    color: 'rgba(255,255,255,0.56)',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptyCard: {
    borderRadius: 32,
    marginTop: 8,
  },
  emptyInner: {
    padding: 24,
    alignItems: 'center',
  },
  emptyIcon: {
    width: 54,
    height: 54,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.09)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 8,
  },
  emptyText: {
    color: 'rgba(255,255,255,0.56)',
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    textAlign: 'center',
  },
});
