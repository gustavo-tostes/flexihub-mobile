import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { AmbientOrbs, GlassPanel } from '@/components/FlexiGlass';
import { getAccessToken } from '@/services/auth';

export default function WelcomeScreen() {
  const router = useRouter();
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  useEffect(() => {
    async function checkSession() {
      const token = await getAccessToken();

      if (token) {
        router.replace('/(tabs)');
        return;
      }

      setIsCheckingSession(false);
    }

    checkSession();
  }, [router]);

  if (isCheckingSession) {
    return (
      <LinearGradient colors={['#1a1b1f', '#111214', '#090a0c']} style={styles.loadingScreen}>
        <AmbientOrbs />

        <Image
          source={require('../../assets/flexihub/logo-mobile.png')}
          style={styles.loadingLogo}
          resizeMode="contain"
        />

        <ActivityIndicator color="#ffffff" />
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#1a1b1f', '#111214', '#090a0c']} style={styles.screen}>
      <AmbientOrbs />

      <View style={styles.brand}>
        <Image
          source={require('../../assets/flexihub/logo-mobile.png')}
          style={styles.logo}
          resizeMode="contain"
        />

        <Text style={styles.subtitle}>
          Organize e acompanhe séries, filmes, livros e muito mais em um só lugar.
        </Text>
      </View>

      <GlassPanel style={styles.card} innerStyle={styles.cardInner}>
        <Pressable style={styles.primaryButton} onPress={() => router.push('/login')}>
          <Text style={styles.primaryButtonText}>Entrar</Text>
        </Pressable>

        <Pressable style={styles.secondaryButton} onPress={() => router.push('/signup')}>
          <Text style={styles.secondaryButtonText}>Criar conta</Text>
        </Pressable>
      </GlassPanel>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingLogo: {
    width: 260,
    height: 100,
    marginBottom: 24,
  },
  screen: {
    flex: 1,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    width: '100%',
    alignItems: 'flex-start',
    marginBottom: 30,
  },
  logo: {
    width: 250,
    height: 66,
    marginBottom: 14,
    marginLeft: 0,
  },
  subtitle: {
    maxWidth: 350,
    color: 'rgba(255,255,255,0.64)',
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'left',
  },
  card: {
    width: '100%',
  },
  cardInner: {
    padding: 20,
  },
  primaryButton: {
    width: '100%',
    minHeight: 54,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    marginBottom: 12,
    shadowColor: '#ffffff',
    shadowOpacity: 0.14,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
  },
  primaryButtonText: {
    color: '#111214',
    fontSize: 15,
    fontWeight: '900',
  },
  secondaryButton: {
    width: '100%',
    minHeight: 54,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    backgroundColor: 'rgba(255,255,255,0.055)',
  },
  secondaryButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '900',
  },
});
