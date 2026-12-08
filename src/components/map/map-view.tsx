import { AppleMaps, GoogleMaps } from 'expo-maps';
import { Platform, StyleSheet } from 'react-native';

import type { MapProps } from './types';

export function MapView({ latitude, longitude }: MapProps) {
  const coordinates = { latitude, longitude };
  const Map = Platform.OS === 'ios' ? AppleMaps.View : GoogleMaps.View;

  return (
    <Map
     style={styles.map} cameraPosition={{ coordinates, zoom: 13 }} markers={[{ coordinates }]} />
  );
}

const styles = StyleSheet.create({
  map: {
    flex: 1,
  },
});
