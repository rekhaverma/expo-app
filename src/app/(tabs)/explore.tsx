import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MapView } from '@/components/map/map-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';

export default function ExploreScreen() {
  const insets = useSafeAreaInsets();

  return (
    <ThemedView
      style={[styles.screen, { paddingTop: Platform.OS === 'web' ? Spacing.six : insets.top }]}>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="subtitle">Explore</ThemedText>
      </ThemedView>
      <View style={styles.map}>
        <MapView latitude={28.6139} longitude={77.209} />
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  titleContainer: {
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.four,
  },
  map: {
    flex: 1,
  },
});
