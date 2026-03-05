import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { openExternalNavigation } from '../features/navigation/openExternalNavigation';
import { useUserLocation } from '../features/parking/location/useUserLocation';
import {
  SpotRecommendation,
  getBestSpotRecommendation
} from '../features/parking/logic/parkingSelectors';
import { LocalParkingRepository } from '../features/parking/repository/LocalParkingRepository';
import { LanguageScreen } from '../screens/LanguageScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { MapScreen } from '../screens/MapScreen';
import { AppLanguage, isLanguageRtl, setLanguage } from '../shared/i18n';
import '../shared/i18n';
import { colors } from '../shared/theme/colors';
import { ParkingDataset, ParkingSpot, ZoneId } from '../types/parking';

type Screen = 'language' | 'home' | 'map';

export function RootApp(): React.JSX.Element {
  const { t, i18n } = useTranslation();
  const rtl = isLanguageRtl(i18n.language);

  const repository = useMemo(() => new LocalParkingRepository(), []);

  const [screen, setScreen] = useState<Screen>('language');
  const [dataset, setDataset] = useState<ParkingDataset | null>(null);
  const [selectedZoneId, setSelectedZoneId] = useState<ZoneId>('zone_1');
  const [recommendation, setRecommendation] = useState<SpotRecommendation | null>(null);
  const [loadingDataset, setLoadingDataset] = useState(true);

  const { permissionStatus, location, refresh } = useUserLocation();

  useEffect(() => {
    let mounted = true;

    void repository.getDataset().then((result) => {
      if (!mounted) {
        return;
      }

      setDataset(result);
      const firstZone = result.zones[0];
      if (firstZone) {
        setSelectedZoneId(firstZone.id);
      }
      setLoadingDataset(false);
    });

    return () => {
      mounted = false;
    };
  }, [repository]);

  const handleContinue = async (language: AppLanguage): Promise<void> => {
    await setLanguage(language);
    setScreen('home');
  };

  const toggleLanguage = async (): Promise<void> => {
    const nextLanguage: AppLanguage = i18n.language === 'ar' ? 'en' : 'ar';
    await setLanguage(nextLanguage);
  };

  const openZone = (zoneId: ZoneId): void => {
    if (!dataset) {
      return;
    }

    const zoneRecommendation = getBestSpotRecommendation(dataset, location, zoneId);
    setSelectedZoneId(zoneId);
    setRecommendation(zoneRecommendation);
    setScreen('map');
  };

  const findBestSpot = async (): Promise<void> => {
    if (!dataset) {
      return;
    }

    const currentLocation = await refresh();
    const nextRecommendation = getBestSpotRecommendation(dataset, currentLocation, selectedZoneId);

    setRecommendation(nextRecommendation);

    if (nextRecommendation) {
      setSelectedZoneId(nextRecommendation.spot.zoneId);
    }

    setScreen('map');
  };

  const handleNavigate = async (spot: ParkingSpot): Promise<void> => {
    try {
      await openExternalNavigation(spot.location);
    } catch (error) {
      Alert.alert(
        'Navigation Error',
        error instanceof Error ? error.message : 'Unable to open external navigation.'
      );
    }
  };

  if (loadingDataset || !dataset) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar barStyle="dark-content" />
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>{t('common.loading')}</Text>
      </SafeAreaView>
    );
  }

  if (screen === 'language') {
    return (
      <View style={styles.screenContainer}>
        <StatusBar barStyle="dark-content" />
        <LanguageScreen onContinue={handleContinue} />
      </View>
    );
  }

  if (screen === 'home') {
    return (
      <View style={styles.screenContainer}>
        <StatusBar barStyle="dark-content" />
        <HomeScreen
          dataset={dataset}
          selectedZoneId={selectedZoneId}
          recommendation={recommendation}
          permissionStatus={permissionStatus}
          rtl={rtl}
          onSelectZone={setSelectedZoneId}
          onOpenZone={openZone}
          onFindBest={findBestSpot}
          onToggleLanguage={toggleLanguage}
        />
      </View>
    );
  }

  return (
    <View style={styles.screenContainer}>
      <StatusBar barStyle="light-content" />
      <MapScreen
        dataset={dataset}
        selectedZoneId={selectedZoneId}
        recommendation={recommendation}
        userLocation={location}
        rtl={rtl}
        onBack={() => setScreen('home')}
        onSelectZone={setSelectedZoneId}
        onNavigate={handleNavigate}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: colors.background
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.background
  },
  loadingText: {
    color: colors.textSecondary,
    fontSize: 16,
    fontWeight: '600'
  }
});
