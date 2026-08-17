import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AmbientOrbs, GlassPanel } from '@/components/FlexiGlass';

export default function ListsTab() {
  return (
    <LinearGradient colors={['#1a1b1f', '#111214', '#090a0c']} style={styles.screen}>
      <AmbientOrbs />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Listas</Text>
        <Text style={styles.subtitle}>
          Organize coleções, favoritos e grupos personalizados.
        </Text>

        <GlassPanel style={styles.card} innerStyle={styles.cardInner}>
          <View style={styles.iconBubble}>
            <Ionicons name="albums" size={23} color="rgba(210,214,255,0.98)" />
          </View>

          <Text style={styles.cardTitle}>Minha lista</Text>
          <Text style={styles.cardText}>
            Suas listas personalizadas serão carregadas aqui quando conectarmos esta tela à API.
          </Text>
        </GlassPanel>

        <GlassPanel style={styles.card} innerStyle={styles.cardInner}>
          <View style={styles.iconBubble}>
            <Ionicons name="add" size={24} color="rgba(210,214,255,0.98)" />
          </View>

          <Text style={styles.cardTitle}>Criar nova lista</Text>
          <Text style={styles.cardText}>
            Em breve você poderá criar e editar listas direto pelo app.
          </Text>
        </GlassPanel>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 22,
    paddingTop: 64,
    paddingBottom: 124,
  },
  title: {
    color: '#ffffff',
    fontSize: 36,
    fontWeight: '900',
    marginBottom: 8,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.62)',
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 24,
  },
  card: {
    borderRadius: 32,
    marginBottom: 16,
  },
  cardInner: {
    padding: 22,
  },
  iconBubble: {
    width: 48,
    height: 48,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  cardTitle: {
    color: '#ffffff',
    fontSize: 21,
    fontWeight: '900',
    marginBottom: 8,
  },
  cardText: {
    color: 'rgba(255,255,255,0.58)',
    fontSize: 14,
    lineHeight: 21,
  },
});
