import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Zone, ZoneAvailability } from '../../../types/parking';
import { colors } from '../../../shared/theme/colors';

interface ZoneCardProps {
  zone: Zone;
  availability: ZoneAvailability;
  isSelected: boolean;
  rtl: boolean;
  title: string;
  availabilityLabel: string;
  onPress: () => void;
}

export function ZoneCard({
  zone,
  availability,
  isSelected,
  rtl,
  title,
  availabilityLabel,
  onPress
}: ZoneCardProps): React.JSX.Element {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        isSelected ? styles.cardSelected : undefined,
        pressed ? styles.cardPressed : undefined
      ]}
    >
      <Text style={[styles.zoneTitle, { textAlign: rtl ? 'right' : 'left' }]}>{title}</Text>
      <Text style={[styles.zoneSubtitle, { textAlign: rtl ? 'right' : 'left' }]}>{availabilityLabel}</Text>

      <View style={styles.pillRow}>
        <View style={[styles.pill, styles.pillAvailable]}>
          <Text style={styles.pillText}>{availability.available}</Text>
        </View>
        <View style={[styles.pill, styles.pillOccupied]}>
          <Text style={styles.pillText}>{availability.occupied}</Text>
        </View>
        <View style={[styles.pill, styles.pillUnknown]}>
          <Text style={styles.pillText}>{availability.unknown}</Text>
        </View>
      </View>

      <Text style={[styles.entryPoint, { textAlign: rtl ? 'right' : 'left' }]}>
        {zone.entryPoint.latitude.toFixed(5)}, {zone.entryPoint.longitude.toFixed(5)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2
  },
  cardSelected: {
    borderColor: colors.primary,
    borderWidth: 2
  },
  cardPressed: {
    opacity: 0.9
  },
  zoneTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary
  },
  zoneSubtitle: {
    fontSize: 14,
    color: colors.textSecondary
  },
  pillRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2
  },
  pill: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999
  },
  pillAvailable: {
    backgroundColor: '#d6f5e7'
  },
  pillOccupied: {
    backgroundColor: '#fde1e1'
  },
  pillUnknown: {
    backgroundColor: '#fff0d6'
  },
  pillText: {
    color: colors.textPrimary,
    fontWeight: '700'
  },
  entryPoint: {
    marginTop: 4,
    fontSize: 12,
    color: colors.textSecondary
  }
});
