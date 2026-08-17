import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

type GlassPanelProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  innerStyle?: StyleProp<ViewStyle>;
  intensity?: number;
};

export function GlassPanel({
  children,
  style,
  innerStyle,
  intensity = 34,
}: GlassPanelProps) {
  return (
    <View style={[styles.panel, style]}>
      <BlurView intensity={intensity} tint="dark" style={StyleSheet.absoluteFill} />

      <LinearGradient
        colors={[
          'rgba(255,255,255,0.18)',
          'rgba(255,255,255,0.075)',
          'rgba(255,255,255,0.035)',
        ]}
        start={{ x: 0.08, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.innerGlow} />

      <View style={[styles.content, innerStyle]}>
        {children}
      </View>
    </View>
  );
}

export function GlassPill({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.pill, style]}>
      <BlurView intensity={26} tint="dark" style={StyleSheet.absoluteFill} />
      <LinearGradient
        colors={[
          'rgba(255,255,255,0.15)',
          'rgba(255,255,255,0.055)',
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.pillContent}>{children}</View>
    </View>
  );
}

export function AmbientOrbs() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={[styles.orb, styles.orbOne]} />
      <View style={[styles.orb, styles.orbTwo]} />
      <View style={[styles.orb, styles.orbThree]} />
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    overflow: 'hidden',
    borderRadius: 34,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    backgroundColor: 'rgba(255,255,255,0.055)',
    shadowColor: '#000',
    shadowOpacity: 0.34,
    shadowRadius: 34,
    shadowOffset: {
      width: 0,
      height: 18,
    },
    elevation: 14,
  },
  innerGlow: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 34,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  content: {
    position: 'relative',
    zIndex: 1,
  },
  pill: {
    overflow: 'hidden',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    backgroundColor: 'rgba(255,255,255,0.055)',
  },
  pillContent: {
    position: 'relative',
    zIndex: 1,
  },
  orb: {
    position: 'absolute',
    borderRadius: 999,
    opacity: 0.58,
  },
  orbOne: {
    width: 280,
    height: 280,
    top: -90,
    right: -110,
    backgroundColor: 'rgba(132,142,255,0.18)',
  },
  orbTwo: {
    width: 220,
    height: 220,
    top: 230,
    left: -120,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  orbThree: {
    width: 180,
    height: 180,
    bottom: -70,
    right: 22,
    backgroundColor: 'rgba(160,130,255,0.12)',
  },
});
