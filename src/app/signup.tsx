import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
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

export default function SignupScreen() {
  const router = useRouter();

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
            <Text style={styles.pillText}>Criar conta</Text>
          </GlassPill>

          <Text style={styles.brandSubtitle}>
            Comece a organizar suas séries, filmes, livros e muito mais no FlexiHub.
          </Text>
        </View>

        <GlassPanel style={styles.card} innerStyle={styles.cardInner}>
          <TextInput
            placeholder="Nome de usuário"
            placeholderTextColor="rgba(255,255,255,0.38)"
            style={styles.input}
            autoCapitalize="none"
            autoCorrect={false}
          />

          <TextInput
            placeholder="E-mail"
            placeholderTextColor="rgba(255,255,255,0.38)"
            style={styles.input}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <TextInput
            placeholder="Senha"
            placeholderTextColor="rgba(255,255,255,0.38)"
            style={styles.input}
            secureTextEntry
          />

          <Pressable style={styles.primaryButton} onPress={() => router.replace('/(tabs)')}>
            <Text style={styles.primaryButtonText}>Criar conta</Text>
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
  primaryButton: {
    width: '100%',
    minHeight: 54,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    marginTop: 8,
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
