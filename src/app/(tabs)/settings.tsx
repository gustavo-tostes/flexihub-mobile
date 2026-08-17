import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AmbientOrbs, GlassPanel } from '@/components/FlexiGlass';
import { logout } from '@/services/auth';
import { getMe, type UserProfile } from '@/services/user';

export default function SettingsTab() {
  const router = useRouter();

  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    async function loadUser() {
      try {
        setIsLoadingUser(true);
        setErrorMessage('');

        const profile = await getMe();

        setUser(profile);
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Não foi possível carregar os dados da conta.',
        );
      } finally {
        setIsLoadingUser(false);
      }
    }

    loadUser();
  }, []);

  async function handleLogout() {
    await logout();
    router.replace('/');
  }

  return (
    <LinearGradient colors={['#1a1b1f', '#111214', '#090a0c']} style={styles.screen}>
      <AmbientOrbs />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Ajustes</Text>
        <Text style={styles.subtitle}>
          Configure sua conta e preferências do aplicativo.
        </Text>

        <GlassPanel style={styles.card} innerStyle={styles.cardInner}>
          <View style={styles.iconBubble}>
            <Ionicons name="person" size={22} color="rgba(210,214,255,0.98)" />
          </View>

          <Text style={styles.cardTitle}>Conta</Text>

          {isLoadingUser ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color="#ffffff" />
              <Text style={styles.loadingText}>Carregando perfil...</Text>
            </View>
          ) : errorMessage ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : user ? (
            <View style={styles.profileBox}>
              <Text style={styles.profileName}>{user.name || user.username}</Text>

              <View style={styles.profileRow}>
                <Text style={styles.profileLabel}>Usuário</Text>
                <Text style={styles.profileValue}>{user.username}</Text>
              </View>

              <View style={styles.profileRow}>
                <Text style={styles.profileLabel}>E-mail</Text>
                <Text style={styles.profileValue}>{user.email || 'Não informado'}</Text>
              </View>
            </View>
          ) : (
            <Text style={styles.cardText}>Nenhum dado de conta encontrado.</Text>
          )}
        </GlassPanel>

        <Pressable style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#fecaca" />
          <Text style={styles.logoutButtonText}>Sair</Text>
        </Pressable>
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
    marginBottom: 14,
  },
  cardText: {
    color: 'rgba(255,255,255,0.58)',
    fontSize: 14,
    lineHeight: 21,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  loadingText: {
    color: 'rgba(255,255,255,0.62)',
    fontSize: 14,
    fontWeight: '700',
  },
  errorBox: {
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(248,113,113,0.35)',
    backgroundColor: 'rgba(248,113,113,0.10)',
  },
  errorText: {
    color: '#fecaca',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
  },
  profileBox: {
    gap: 12,
  },
  profileName: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 2,
  },
  profileRow: {
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    backgroundColor: 'rgba(255,255,255,0.045)',
  },
  profileLabel: {
    color: 'rgba(255,255,255,0.42)',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 5,
  },
  profileValue: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 14,
    fontWeight: '800',
  },
  logoutButton: {
    minHeight: 54,
    borderRadius: 999,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(248,113,113,0.32)',
    backgroundColor: 'rgba(248,113,113,0.10)',
  },
  logoutButtonText: {
    color: '#fecaca',
    fontSize: 15,
    fontWeight: '900',
  },
});
