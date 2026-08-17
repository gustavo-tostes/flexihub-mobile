import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AmbientOrbs, GlassPanel, GlassPill } from '@/components/FlexiGlass';

export default function CalendarTab() {
  return (
    <LinearGradient colors={['#1a1b1f', '#111214', '#090a0c']} style={styles.screen}>
      <AmbientOrbs />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Calendário</Text>
        <Text style={styles.subtitle}>
          Acompanhe lançamentos, próximos episódios e datas importantes.
        </Text>

        <GlassPanel style={styles.card} innerStyle={styles.cardInner}>
          <View style={styles.row}>
            <View style={styles.iconBubble}>
              <Ionicons name="calendar" size={23} color="rgba(210,214,255,0.98)" />
            </View>

            <View style={styles.rowText}>
              <GlassPill style={styles.pill}>
                <Text style={styles.pillText}>EM BREVE</Text>
              </GlassPill>

              <Text style={styles.cardTitle}>Próximos lançamentos</Text>
            </View>
          </View>

          <Text style={styles.cardText}>
            Esta área será conectada ao calendário real da sua conta no FlexiHub.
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
  },
  cardInner: {
    padding: 22,
  },
  row: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'flex-start',
    marginBottom: 18,
  },
  iconBubble: {
    width: 50,
    height: 50,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  rowText: {
    flex: 1,
  },
  pill: {
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  pillText: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    color: 'rgba(190,196,255,0.98)',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.4,
  },
  cardTitle: {
    color: '#ffffff',
    fontSize: 21,
    fontWeight: '900',
  },
  cardText: {
    color: 'rgba(255,255,255,0.58)',
    fontSize: 14,
    lineHeight: 21,
  },
});
