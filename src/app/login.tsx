import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { AmbientOrbs, GlassPanel, GlassPill } from '@/components/FlexiGlass';
import { login } from '@/services/auth';

export default function LoginScreen() {
  const router = useRouter();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  async function handleLogin() {
    if (!username.trim() || !password.trim()) {
      setErrorMessage('Informe seu usuário/e-mail e sua senha.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage('');

      await login({
        username: username.trim(),
        password,
      });

      router.replace('/(tabs)');
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Não foi possível entrar. Tente novamente.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <LinearGradient colors={['#1a1b1f', '#111214', '#090a0c']} style={styles.screen}>
      <AmbientOrbs />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
      >
        <View style={styles.brand}>
          <Image
            source={require('../../assets/flexihub/logo-mobile.png')}
            style={styles.logo}
            resizeMode="contain"
          />

          <GlassPill style={styles.pill}>
            <Text style={styles.pillText}>Entrar</Text>
          </GlassPill>

          <Text style={styles.brandSubtitle}>
            Acesse sua conta para continuar acompanhando suas mídias.
          </Text>
        </View>

        <GlassPanel style={styles.card} innerStyle={styles.cardInner}>
          <TextInput
            placeholder="Usuário ou e-mail"
            placeholderTextColor="rgba(255,255,255,0.38)"
            style={styles.input}
            autoCapitalize="none"
            autoCorrect={false}
            value={username}
            onChangeText={setUsername}
          />

          <TextInput
            placeholder="Senha"
            placeholderTextColor="rgba(255,255,255,0.38)"
            style={styles.input}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          {errorMessage ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}

          <Pressable
            style={[styles.primaryButton, isSubmitting && styles.primaryButtonDisabled]}
            onPress={handleLogin}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#111214" />
            ) : (
              <Text style={styles.primaryButtonText}>Entrar</Text>
            )}
          </Pressable>

          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>Voltar</Text>
          </Pressable>
        </GlassPanel>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    width: '100%',
    alignItems: 'flex-start',
    marginBottom: 22,
  },
  logo: {
    width: 250,
    height: 66,
    marginBottom: 14,
    marginLeft: 0,
  },
  pill: {
    marginBottom: 12,
  },
  pillText: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '900',
  },
  brandSubtitle: {
    maxWidth: 320,
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'left',
  },
  card: {
    width: '100%',
  },
  cardInner: {
    padding: 24,
  },
  input: {
    width: '100%',
    minHeight: 54,
    borderRadius: 19,
    paddingHorizontal: 16,
    color: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    backgroundColor: 'rgba(255,255,255,0.065)',
    marginBottom: 14,
  },
  errorBox: {
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(248,113,113,0.35)',
    backgroundColor: 'rgba(248,113,113,0.10)',
    marginBottom: 14,
  },
  errorText: {
    color: '#fecaca',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
  },
  primaryButton: {
    width: '100%',
    minHeight: 54,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    marginTop: 8,
  },
  primaryButtonDisabled: {
    opacity: 0.72,
  },
  primaryButtonText: {
    color: '#111214',
    fontWeight: '900',
    fontSize: 15,
  },
  backButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 46,
    marginTop: 10,
  },
  backButtonText: {
    color: 'rgba(255,255,255,0.62)',
    fontWeight: '800',
  },
});
