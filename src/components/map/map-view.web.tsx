import { APIProvider, Map, Marker } from '@vis.gl/react-google-maps';

import { ThemedText } from '@/components/themed-text';

import type { MapProps } from './types';

const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;

export function MapView({ latitude, longitude }: MapProps) {
  if (!apiKey) {
    return <ThemedText>Add EXPO_PUBLIC_GOOGLE_MAPS_API_KEY to .env.local to show the map.</ThemedText>;
  }

  const position = { lat: latitude, lng: longitude };

  return (
    <APIProvider apiKey={apiKey}>
      <Map style={{ width: '100%', height: '100%' }} defaultCenter={position} defaultZoom={13}>
        <Marker position={position} />
      </Map>
    </APIProvider>
  );
}
