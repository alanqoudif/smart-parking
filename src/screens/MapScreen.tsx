import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { MapLegend } from '../features/map/components/MapLegend';
import { VirtualParkingMap } from '../features/map/components/VirtualParkingMap';
import { haversineDistance } from '../features/parking/logic/distance';
import {
  SpotRecommendation,
  getAvailableSpots,
  getZoneAvailability
} from '../features/parking/logic/parkingSelectors';
import { ParkingDataset, ParkingSpot, ZoneId } from '../types/parking';
import { colors } from '../shared/theme/colors';

interface MapScreenProps {
  dataset: ParkingDataset;
  selectedZoneId: ZoneId;
  recommendation: SpotRecommendation | null;
  userLocation: { latitude: number; longitude: number } | null;
  rtl: boolean;
  onBack: () => void;
  onSelectZone: (zoneId: ZoneId) => void;
  onNavigate: (spot: ParkingSpot) => void;
}

export function MapScreen({
  dataset,
  selectedZoneId,
  recommendation,
  userLocation,
  rtl,
  onBack,
  onSelectZone,
  onNavigate
}: MapScreenProps): React.JSX.Element {
  const { t } = useTranslation();
  const [activeSpot, setActiveSpot] = useState<ParkingSpot | null>(recommendation?.spot ?? null);

  const zone = dataset.zones.find((entry) => entry.id === selectedZoneId) ?? dataset.zones[0];
  const selectedZoneName = zone ? (rtl ? zone.nameAr : zone.nameEn) : selectedZoneId;

  const availability = useMemo(
    () => getZoneAvailability(dataset, selectedZoneId),
    [dataset, selectedZoneId]
  );

  const isZoneFull = availability.available === 0;
  const hasSpotsAnywhere = getAvailableSpots(dataset).length > 0;

  useEffect(() => {
    if (activeSpot && activeSpot.zoneId === selectedZoneId) {
      return;
    }

    const nextSpot =
      (recommendation?.spot.zoneId === selectedZoneId ? recommendation.spot : null) ??
      dataset.spots.find((spot) => spot.zoneId === selectedZoneId) ??
      null;

    setActiveSpot(nextSpot);
  }, [activeSpot, dataset.spots, recommendation, selectedZoneId]);

  const distanceLabel = useMemo(() => {
    if (!activeSpot || !userLocation) {
      return t('details.notAvailable');
    }

    return `${Math.round(haversineDistance(userLocation, activeSpot.location))} ${t('details.meter')}`;
  }, [activeSpot, t, userLocation]);

  const activeZoneName = useMemo(() => {
    if (!activeSpot) {
      return null;
    }

    const activeZone = dataset.zones.find((entry) => entry.id === activeSpot.zoneId);
    if (!activeZone) {
      return activeSpot.zoneId;
    }

    return rtl ? activeZone.nameAr : activeZone.nameEn;
  }, [activeSpot, dataset.zones, rtl]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>{t('common.back')}</Text>
        </Pressable>
        <Text style={[styles.zoneTag, { textAlign: rtl ? 'right' : 'left' }]}>
          {t('map.selectedZone', { zone: selectedZoneName })}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.virtualStage}>
          <VirtualParkingMap
            zones={dataset.zones}
            spots={dataset.spots}
            selectedZoneId={selectedZoneId}
            rtl={rtl}
            onSelectZone={onSelectZone}
            onSelectSpot={setActiveSpot}
          />
        </View>

        <Text style={[styles.panelTitle, { textAlign: rtl ? 'right' : 'left' }]}>{t('map.title')}</Text>
        <Text style={[styles.panelHint, { textAlign: rtl ? 'right' : 'left' }]}>{t('map.tapHint')}</Text>

        {recommendation?.usedAlternativeZone ? (
          <Text style={[styles.infoText, { textAlign: rtl ? 'right' : 'left' }]}>
            {t('map.alternativeSuggested', {
              zone:
                dataset.zones.find((entry) => entry.id === recommendation.spot.zoneId)?.[
                  rtl ? 'nameAr' : 'nameEn'
                ] ?? recommendation.spot.zoneId
            })}
          </Text>
        ) : null}

        {isZoneFull ? (
          <Text style={[styles.warningText, { textAlign: rtl ? 'right' : 'left' }]}>
            {hasSpotsAnywhere ? t('home.noSpots') : t('map.noSpotsAnywhere')}
          </Text>
        ) : null}

        <MapLegend
          availableLabel={t('map.legendAvailable')}
          occupiedLabel={t('map.legendOccupied')}
          unknownLabel={t('map.legendUnknown')}
        />

        {activeSpot ? (
          <View style={styles.detailsCard}>
            <Text style={[styles.detailsTitle, { textAlign: rtl ? 'right' : 'left' }]}>
              {t('details.title')}
            </Text>
            <Text style={[styles.detailsText, { textAlign: rtl ? 'right' : 'left' }]}>
              {t('details.zone')}: {activeZoneName ?? activeSpot.zoneId}
            </Text>
            <Text style={[styles.detailsText, { textAlign: rtl ? 'right' : 'left' }]}>
              {t('details.status')}: {t(`status.${activeSpot.status}`)}
            </Text>
            <Text style={[styles.detailsText, { textAlign: rtl ? 'right' : 'left' }]}>
              {t('details.distance')}: {distanceLabel}
            </Text>

            <Pressable style={styles.navigateButton} onPress={() => onNavigate(activeSpot)}>
              <Text style={styles.navigateButtonText}>{t('common.navigate')}</Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f6f8fb'
  },
  header: {
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 6,
    backgroundColor: '#e8eef6',
    borderBottomWidth: 1,
    borderBottomColor: '#d3deea'
  },
  backButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#ffffff',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 8
  },
  backButtonText: {
    color: colors.primary,
    fontWeight: '700'
  },
  zoneTag: {
    color: '#17324d',
    fontWeight: '700',
    fontSize: 14
  },
  content: {
    padding: 14,
    paddingBottom: 24
  },
  virtualStage: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#cbd8e6',
    backgroundColor: '#d9e6f2',
    padding: 8,
    marginBottom: 12
  },
  panelTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary
  },
  panelHint: {
    color: colors.textSecondary,
    marginBottom: 8
  },
  infoText: {
    color: '#14532d',
    backgroundColor: '#e8f8ed',
    borderColor: '#bcdfc7',
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
    fontWeight: '600'
  },
  warningText: {
    color: '#92400e',
    backgroundColor: '#fff2df',
    borderColor: '#f9d69a',
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
    fontWeight: '600'
  },
  detailsCard: {
    marginTop: 8,
    borderRadius: 12,
    borderColor: colors.border,
    borderWidth: 1,
    backgroundColor: '#ffffff',
    padding: 12,
    gap: 6
  },
  detailsTitle: {
    fontWeight: '800',
    fontSize: 16,
    color: colors.textPrimary
  },
  detailsText: {
    color: colors.textPrimary,
    fontSize: 14
  },
  navigateButton: {
    marginTop: 8,
    backgroundColor: colors.secondary,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center'
  },
  navigateButtonText: {
    color: '#102437',
    fontWeight: '800'
  }
});
