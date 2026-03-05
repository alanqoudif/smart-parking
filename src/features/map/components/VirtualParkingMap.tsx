import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Rect, Text as SvgText } from 'react-native-svg';
import { ParkingSpot, Zone, ZoneId } from '../../../types/parking';
import { colors } from '../../../shared/theme/colors';

interface VirtualParkingMapProps {
  zones: Zone[];
  spots: ParkingSpot[];
  selectedZoneId: ZoneId;
  rtl: boolean;
  onSelectZone: (zoneId: ZoneId) => void;
  onSelectSpot: (spot: ParkingSpot) => void;
}

const CANVAS_WIDTH = 1000;
const CANVAS_HEIGHT = 700;

function spotColor(status: ParkingSpot['status']): string {
  if (status === 'available') {
    return colors.success;
  }
  if (status === 'occupied') {
    return colors.danger;
  }
  return colors.warning;
}

export function VirtualParkingMap({
  zones,
  spots,
  selectedZoneId,
  rtl,
  onSelectZone,
  onSelectSpot
}: VirtualParkingMapProps): React.JSX.Element {
  const sortedSpots = useMemo(
    () => [...spots].sort((a, b) => a.priority - b.priority),
    [spots]
  );

  return (
    <View style={styles.wrapper}>
      <View style={[styles.zoneTabs, { flexDirection: rtl ? 'row-reverse' : 'row' }]}>
        {zones.map((zone) => {
          const zoneName = rtl ? zone.nameAr : zone.nameEn;
          const isActive = selectedZoneId === zone.id;

          return (
            <Pressable
              key={zone.id}
              onPress={() => onSelectZone(zone.id)}
              style={[styles.zoneTab, isActive ? styles.zoneTabActive : undefined]}
            >
              <Text style={[styles.zoneTabText, isActive ? styles.zoneTabTextActive : undefined]}>
                {zoneName}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.canvasContainer}>
        <Svg width="100%" height="100%" viewBox={`0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}`}>
          <Rect x={0} y={0} width={CANVAS_WIDTH} height={CANVAS_HEIGHT} fill="#d9e6f2" rx={24} />

          {zones.map((zone) => {
            const x = zone.virtualBounds.x * CANVAS_WIDTH;
            const y = zone.virtualBounds.y * CANVAS_HEIGHT;
            const width = zone.virtualBounds.width * CANVAS_WIDTH;
            const height = zone.virtualBounds.height * CANVAS_HEIGHT;
            const isSelected = zone.id === selectedZoneId;

            return (
              <Rect
                key={zone.id}
                x={x}
                y={y}
                width={width}
                height={height}
                rx={14}
                fill={isSelected ? 'rgba(14,107,168,0.25)' : 'rgba(255,255,255,0.35)'}
                stroke={isSelected ? colors.primary : '#8eaac3'}
                strokeWidth={isSelected ? 5 : 2}
              />
            );
          })}

          {sortedSpots.map((spot) => {
            const cx = spot.virtualPosition.x * CANVAS_WIDTH;
            const cy = spot.virtualPosition.y * CANVAS_HEIGHT;
            const isInSelectedZone = spot.zoneId === selectedZoneId;
            return (
              <Circle
                key={spot.id}
                cx={cx}
                cy={cy}
                r={isInSelectedZone ? 14 : 10}
                fill={spotColor(spot.status)}
                stroke={isInSelectedZone ? '#0b2f52' : '#17324d'}
                strokeWidth={2}
                opacity={isInSelectedZone ? 1 : 0.65}
                onPress={() => onSelectSpot(spot)}
              />
            );
          })}

          {zones.map((zone) => {
            const centerX = (zone.virtualBounds.x + zone.virtualBounds.width / 2) * CANVAS_WIDTH;
            const centerY = (zone.virtualBounds.y + 0.04) * CANVAS_HEIGHT;
            const zoneLabel = rtl ? zone.nameAr : zone.nameEn;

            return (
              <SvgText
                key={`${zone.id}-label`}
                x={centerX}
                y={centerY}
                fill="#062645"
                fontSize={26}
                fontWeight="700"
                textAnchor="middle"
              >
                {zoneLabel}
              </SvgText>
            );
          })}
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 10
  },
  zoneTabs: {
    gap: 8
  },
  zoneTab: {
    flex: 1,
    borderRadius: 12,
    backgroundColor: '#e7edf4',
    paddingVertical: 10,
    alignItems: 'center'
  },
  zoneTabActive: {
    backgroundColor: colors.primary
  },
  zoneTabText: {
    color: '#204060',
    fontWeight: '700'
  },
  zoneTabTextActive: {
    color: '#ffffff'
  },
  canvasContainer: {
    height: 280,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#d9e6f2'
  }
});
