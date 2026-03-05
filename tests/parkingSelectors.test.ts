import { describe, expect, it } from '@jest/globals';
import {
  getBestSpotRecommendation,
  getNearestAvailableSpot,
  getZoneAvailability
} from '../src/features/parking/logic/parkingSelectors';
import { ParkingDataset } from '../src/types/parking';

const fixture: ParkingDataset = {
  campusId: 'gutech_main',
  updatedAt: '2026-03-05T00:00:00.000Z',
  zones: [
    {
      id: 'zone_1',
      nameAr: 'المنطقة 1',
      nameEn: 'Zone 1',
      entryPoint: { latitude: 23.59, longitude: 58.19 },
      polygon: [
        { latitude: 23.59, longitude: 58.19 },
        { latitude: 23.59, longitude: 58.2 },
        { latitude: 23.58, longitude: 58.2 },
        { latitude: 23.58, longitude: 58.19 }
      ],
      virtualBounds: { x: 0.1, y: 0.1, width: 0.4, height: 0.3 }
    },
    {
      id: 'zone_2',
      nameAr: 'المنطقة 2',
      nameEn: 'Zone 2',
      entryPoint: { latitude: 23.6, longitude: 58.2 },
      polygon: [
        { latitude: 23.6, longitude: 58.2 },
        { latitude: 23.6, longitude: 58.21 },
        { latitude: 23.59, longitude: 58.21 },
        { latitude: 23.59, longitude: 58.2 }
      ],
      virtualBounds: { x: 0.1, y: 0.5, width: 0.4, height: 0.3 }
    }
  ],
  spots: [
    {
      id: 'spot_a',
      zoneId: 'zone_1',
      label: 'Z1-A-01',
      location: { latitude: 23.5901, longitude: 58.1901 },
      status: 'available',
      priority: 2,
      virtualPosition: { x: 0.15, y: 0.15 }
    },
    {
      id: 'spot_b',
      zoneId: 'zone_1',
      label: 'Z1-A-02',
      location: { latitude: 23.5909, longitude: 58.1909 },
      status: 'available',
      priority: 1,
      virtualPosition: { x: 0.22, y: 0.18 }
    },
    {
      id: 'spot_c',
      zoneId: 'zone_1',
      label: 'Z1-A-03',
      location: { latitude: 23.5911, longitude: 58.1911 },
      status: 'occupied',
      priority: 3,
      virtualPosition: { x: 0.26, y: 0.18 }
    },
    {
      id: 'spot_d',
      zoneId: 'zone_2',
      label: 'Z2-A-01',
      location: { latitude: 23.6001, longitude: 58.2001 },
      status: 'available',
      priority: 1,
      virtualPosition: { x: 0.15, y: 0.55 }
    }
  ]
};

describe('parkingSelectors', () => {
  it('picks nearest available spot using user GPS', () => {
    const nearest = getNearestAvailableSpot(
      fixture,
      { latitude: 23.59015, longitude: 58.19015 },
      'zone_1'
    );

    expect(nearest?.spotId).toBe('spot_a');
    expect(nearest?.zoneId).toBe('zone_1');
  });

  it('falls back to priority ordering when GPS is unavailable', () => {
    const nearest = getNearestAvailableSpot(fixture, null, 'zone_1');
    expect(nearest?.spotId).toBe('spot_b');
    expect(nearest?.distanceMeters).toBe(0);
  });

  it('counts available/occupied/unknown by zone', () => {
    const availability = getZoneAvailability(fixture, 'zone_1');

    expect(availability.available).toBe(2);
    expect(availability.occupied).toBe(1);
    expect(availability.unknown).toBe(0);
    expect(availability.total).toBe(3);
  });

  it('suggests alternative zone when selected zone is full', () => {
    const fullZoneFixture: ParkingDataset = {
      ...fixture,
      spots: fixture.spots.map((spot) =>
        spot.zoneId === 'zone_1' ? { ...spot, status: 'occupied' } : spot
      )
    };

    const recommendation = getBestSpotRecommendation(
      fullZoneFixture,
      { latitude: 23.59015, longitude: 58.19015 },
      'zone_1'
    );

    expect(recommendation?.spot.zoneId).toBe('zone_2');
    expect(recommendation?.usedAlternativeZone).toBe(true);
  });
});
