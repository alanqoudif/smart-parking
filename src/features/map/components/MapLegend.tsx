import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../../shared/theme/colors';

interface MapLegendProps {
  availableLabel: string;
  occupiedLabel: string;
  unknownLabel: string;
}

function LegendItem({ color, label }: { color: string; label: string }): React.JSX.Element {
  return (
    <View style={styles.item}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={styles.text}>{label}</Text>
    </View>
  );
}

export function MapLegend({ availableLabel, occupiedLabel, unknownLabel }: MapLegendProps): React.JSX.Element {
  return (
    <View style={styles.container}>
      <LegendItem color={colors.success} label={availableLabel} />
      <LegendItem color={colors.danger} label={occupiedLabel} />
      <LegendItem color={colors.warning} label={unknownLabel} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
    marginBottom: 10
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 10
  },
  text: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600'
  }
});
