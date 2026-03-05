import { useCallback, useEffect, useState } from 'react';
import * as Location from 'expo-location';
import { LatLng } from '../../../types/parking';

interface UseUserLocationResult {
  loading: boolean;
  permissionStatus: Location.PermissionStatus | null;
  location: LatLng | null;
  errorMessage: string | null;
  refresh: () => Promise<LatLng | null>;
}

async function fetchCurrentLocation(): Promise<LatLng> {
  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced
  });

  return {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude
  };
}

export function useUserLocation(): UseUserLocationResult {
  const [loading, setLoading] = useState(false);
  const [permissionStatus, setPermissionStatus] =
    useState<Location.PermissionStatus | null>(null);
  const [location, setLocation] = useState<LatLng | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const refresh = useCallback(async (): Promise<LatLng | null> => {
    setLoading(true);
    setErrorMessage(null);

    try {
      const currentPermissions = await Location.getForegroundPermissionsAsync();
      let finalStatus = currentPermissions.status;

      if (finalStatus !== Location.PermissionStatus.GRANTED) {
        const requested = await Location.requestForegroundPermissionsAsync();
        finalStatus = requested.status;
      }

      setPermissionStatus(finalStatus);

      if (finalStatus !== Location.PermissionStatus.GRANTED) {
        setLocation(null);
        return null;
      }

      const userLocation = await fetchCurrentLocation();
      setLocation(userLocation);
      return userLocation;
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Unknown location error');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return {
    loading,
    permissionStatus,
    location,
    errorMessage,
    refresh
  };
}
