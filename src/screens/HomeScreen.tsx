import * as Location from 'expo-location';
import { useTranslation } from 'react-i18next';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ZoneCard } from '../features/parking/components/ZoneCard';
import {
  SpotRecommendation,
  getZoneAvailability
} from '../features/parking/logic/parkingSelectors';
import { ParkingDataset, ZoneId } from '../types/parking';
import { colors } from '../shared/theme/colors';

interface HomeScreenProps {
  dataset: ParkingDataset;
  selectedZoneId: ZoneId;
  recommendation: SpotRecommendation | null;
  permissionStatus: Location.PermissionStatus | null;
  rtl: boolean;
  onSelectZone: (zoneId: ZoneId) => void;
  onOpenZone: (zoneId: ZoneId) => void;
  onFindBest: () => void;
  onToggleLanguage: () => void;
}

function PrimaryButton({ label, onPress }: { label: string; onPress: () => void }): React.JSX.Element {
  return (
    <Pressable style={styles.primaryButton} onPress={onPress}>
      <Text style={styles.primaryButtonText}>{label}</Text>
    </Pressable>
  );
}

export function HomeScreen({
  dataset,
  selectedZoneId,
  recommendation,
  permissionStatus,
  rtl,
  onSelectZone,
  onOpenZone,
  onFindBest,
  onToggleLanguage
}: HomeScreenProps): React.JSX.Element {
  const { t } = useTranslation();

  const selectedZoneAvailability = getZoneAvailability(dataset, selectedZoneId);
  const recommendationZone = recommendation
    ? dataset.zones.find((zone) => zone.id === recommendation.spot.zoneId)
    : null;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.headerRow, { flexDirection: rtl ? 'row-reverse' : 'row' }]}>
          <View style={styles.headerTextContainer}>
            <Text style={[styles.title, { textAlign: rtl ? 'right' : 'left' }]}>{t('home.title')}</Text>
            <Text style={[styles.subtitle, { textAlign: rtl ? 'right' : 'left' }]}>
              {t('home.subtitle')}
            </Text>
          </View>

          <Pressable style={styles.langButton} onPress={onToggleLanguage}>
            <Text style={styles.langButtonText}>{t('home.changeLanguage')}</Text>
          </Pressable>
        </View>

        {permissionStatus === Location.PermissionStatus.DENIED ? (
          <Text style={[styles.warningText, { textAlign: rtl ? 'right' : 'left' }]}>
            {t('home.locationDenied')}
          </Text>
        ) : null}

        <View style={styles.zoneList}>
          {dataset.zones.map((zone) => {
            const availability = getZoneAvailability(dataset, zone.id);
            const zoneTitle = rtl ? zone.nameAr : zone.nameEn;

            return (
              <View key={zone.id} style={styles.zoneCardContainer}>
                <ZoneCard
                  zone={zone}
                  availability={availability}
                  isSelected={selectedZoneId === zone.id}
                  rtl={rtl}
                  title={zoneTitle}
                  availabilityLabel={t('home.availability', {
                    available: availability.available,
                    total: availability.total
                  })}
                  onPress={() => onSelectZone(zone.id)}
                />
                <PrimaryButton
                  label={t('home.openZone', { zone: zoneTitle })}
                  onPress={() => onOpenZone(zone.id)}
                />
              </View>
            );
          })}
        </View>

        <PrimaryButton label={t('home.findBest')} onPress={onFindBest} />

        {selectedZoneAvailability.available === 0 ? (
          <Text style={[styles.warningText, { textAlign: rtl ? 'right' : 'left' }]}>
            {t('home.noSpots')}
          </Text>
        ) : null}

        {recommendation ? (
          <View style={styles.recommendCard}>
            <Text style={[styles.recommendText, { textAlign: rtl ? 'right' : 'left' }]}>
              {t('home.recommended', {
                spot: recommendation.spot.label,
                zone: recommendationZone ? (rtl ? recommendationZone.nameAr : recommendationZone.nameEn) : ''
              })}
            </Text>
            {recommendation.distanceMeters === 0 ? (
              <Text style={[styles.recommendSubtext, { textAlign: rtl ? 'right' : 'left' }]}>
                {t('home.locationFallback')}
              </Text>
            ) : null}
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background
  },
  content: {
    padding: 16,
    gap: 14
  },
  headerRow: {
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12
  },
  headerTextContainer: {
    flex: 1
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: colors.textPrimary
  },
  subtitle: {
    marginTop: 4,
    fontSize: 15,
    color: colors.textSecondary
  },
  langButton: {
    backgroundColor: '#e8f0fa',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  langButtonText: {
    color: colors.primary,
    fontWeight: '700'
  },
  zoneList: {
    gap: 12
  },
  zoneCardContainer: {
    gap: 8
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center'
  },
  primaryButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 16
  },
  warningText: {
    color: '#b45309',
    backgroundColor: '#fff4e5',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f9d69a',
    padding: 10,
    fontWeight: '600'
  },
  recommendCard: {
    backgroundColor: '#e8f5ee',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#b8e3cb',
    padding: 12,
    gap: 6
  },
  recommendText: {
    color: '#14532d',
    fontWeight: '700'
  },
  recommendSubtext: {
    color: '#166534'
  }
});
