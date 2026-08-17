import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Tabs } from 'expo-router';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

const tabs = {
  index: {
    label: 'Início',
    icon: 'home',
  },
  search: {
    label: 'Buscar',
    icon: 'search',
  },
  lists: {
    label: 'Listas',
    icon: 'albums',
  },
  calendar: {
    label: 'Calendário',
    icon: 'calendar',
  },
  settings: {
    label: 'Ajustes',
    icon: 'settings',
  },
} as const;

function CustomTabBar({ state, descriptors, navigation }: any) {
  return (
    <View pointerEvents="box-none" style={styles.tabBarOuter}>
      <View style={styles.tabBar}>
        <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />

        <LinearGradient
          colors={[
            'rgba(36,34,44,0.98)',
            'rgba(26,25,32,0.98)',
            'rgba(18,18,23,0.99)',
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        <View style={styles.tabBarStroke} />

        <View style={styles.tabContent}>
          {state.routes.map((route: any, index: number) => {
            const focused = state.index === index;
            const options = descriptors[route.key]?.options;
            const tab = tabs[route.name as keyof typeof tabs];

            if (!tab) {
              return null;
            }

            const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });

              if (!focused && !event.defaultPrevented) {
                navigation.navigate(route.name, route.params);
              }
            };

            return (
              <Pressable
                key={route.key}
                accessibilityRole="button"
                accessibilityState={focused ? { selected: true } : {}}
                accessibilityLabel={options?.tabBarAccessibilityLabel}
                testID={options?.tabBarButtonTestID}
                onPress={onPress}
                android_ripple={{ color: 'transparent' }}
                style={styles.tabItem}
              >
                <View style={[styles.tabPill, focused && styles.tabPillActive]}>
                  <Ionicons
                    name={tab.icon as any}
                    size={focused ? 23 : 22}
                    color={focused ? '#ffffff' : 'rgba(255,255,255,0.48)'}
                  />

                  <Text
                    numberOfLines={1}
                    style={[styles.tabLabel, focused && styles.tabLabelActive]}
                  >
                    {tab.label}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Início' }} />
      <Tabs.Screen name="search" options={{ title: 'Buscar' }} />
      <Tabs.Screen name="lists" options={{ title: 'Listas' }} />
      <Tabs.Screen name="calendar" options={{ title: 'Calendário' }} />
      <Tabs.Screen name="settings" options={{ title: 'Ajustes' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarOuter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: Platform.OS === 'ios' ? 20 : 16,
    alignItems: 'center',
  },
  tabBar: {
    width: '84%',
    maxWidth: 342,
    height: 60,
    borderRadius: 32,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    backgroundColor: 'rgba(24,23,31,0.98)',
    shadowColor: '#000',
    shadowOpacity: 0.38,
    shadowRadius: 22,
    shadowOffset: {
      width: 0,
      height: 12,
    },
    elevation: 20,
  },
  tabBarStroke: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },
  tabContent: {
    flex: 1,
    paddingHorizontal: 5,
    paddingVertical: 5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabItem: {
    flex: 1,
    height: '100%',
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  tabPill: {
    width: '100%',
    height: 48,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
    backgroundColor: 'transparent',
  },
  tabPillActive: {
    backgroundColor: 'rgba(255,255,255,0.105)',
  },
  tabLabel: {
    color: 'rgba(255,255,255,0.48)',
    fontSize: 10,
    lineHeight: 12,
    fontWeight: '900',
  },
  tabLabelActive: {
    color: '#ffffff',
  },
});
