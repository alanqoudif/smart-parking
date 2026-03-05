import {
  LatLng,
  NearestSpotResult,
  ParkingDataset,
  ParkingSpot,
  ZoneAvailability,
  ZoneId
} from '../../../types/parking';
import { haversineDistance } from './distance';

export interface SpotRecommendation {
  spot: ParkingSpot;
  distanceMeters: number;
  usedAlternativeZone: boolean;
  selectedZoneId: ZoneId;
}

function isAvailable(spot: ParkingSpot): boolean {
  return spot.status === 'available';
}

function compareByPriority(a: ParkingSpot, b: ParkingSpot): number {
  return a.priority - b.priority;
}

function pickNearestSpot(spots: ParkingSpot[], userLocation?: LatLng | null): ParkingSpot | null {
  if (spots.length === 0) {
    return null;
  }

  if (!userLocation) {
    return [...spots].sort(compareByPriority)[0] ?? null;
  }

  return [...spots].sort(
    (a, b) =>
      haversineDistance(userLocation, a.location) - haversineDistance(userLocation, b.location)
  )[0] ?? null;
}

export function getAvailableSpots(dataset: ParkingDataset, zoneId?: ZoneId): ParkingSpot[] {
  return dataset.spots
    .filter((spot) => (zoneId ? spot.zoneId === zoneId : true))
    .filter(isAvailable)
    .sort(compareByPriority);
}

export function getZoneAvailability(dataset: ParkingDataset, zoneId: ZoneId): ZoneAvailability {
  const zoneSpots = dataset.spots.filter((spot) => spot.zoneId === zoneId);

  return {
    zoneId,
    available: zoneSpots.filter((spot) => spot.status === 'available').length,
    occupied: zoneSpots.filter((spot) => spot.status === 'occupied').length,
    unknown: zoneSpots.filter((spot) => spot.status === 'unknown').length,
    total: zoneSpots.length
  };
}

export function getNearestAvailableSpot(
  dataset: ParkingDataset,
  userLocation?: LatLng | null,
  zoneId?: ZoneId
): NearestSpotResult | null {
  const availableSpots = getAvailableSpots(dataset, zoneId);
  const nearest = pickNearestSpot(availableSpots, userLocation);

  if (!nearest) {
    return null;
  }

  return {
    spotId: nearest.id,
    zoneId: nearest.zoneId,
    distanceMeters: userLocation ? haversineDistance(userLocation, nearest.location) : 0
  };
}

function getBestAlternativeZone(dataset: ParkingDataset, blockedZoneId: ZoneId): ZoneId | null {
  const alternatives = dataset.zones
    .map((zone) => getZoneAvailability(dataset, zone.id))
    .filter((availability) => availability.zoneId !== blockedZoneId)
    .sort((a, b) => b.available - a.available);

  const firstAlternative = alternatives[0];

  if (!firstAlternative || firstAlternative.available === 0) {
    return null;
  }

  return firstAlternative.zoneId;
}

export function getBestSpotRecommendation(
  dataset: ParkingDataset,
  userLocation?: LatLng | null,
  preferredZoneId?: ZoneId
): SpotRecommendation | null {
  const selectedZoneId = preferredZoneId ?? dataset.zones[0]?.id;

  if (!selectedZoneId) {
    return null;
  }

  const primaryCandidates = getAvailableSpots(dataset, selectedZoneId);
  if (primaryCandidates.length > 0) {
    const chosen = pickNearestSpot(primaryCandidates, userLocation);
    if (!chosen) {
      return null;
    }

    return {
      spot: chosen,
      distanceMeters: userLocation ? haversineDistance(userLocation, chosen.location) : 0,
      usedAlternativeZone: false,
      selectedZoneId
    };
  }

  const alternativeZone = getBestAlternativeZone(dataset, selectedZoneId);
  if (!alternativeZone) {
    return null;
  }

  const alternativeCandidates = getAvailableSpots(dataset, alternativeZone);
  const chosenAlternative = pickNearestSpot(alternativeCandidates, userLocation);

  if (!chosenAlternative) {
    return null;
  }

  return {
    spot: chosenAlternative,
    distanceMeters: userLocation ? haversineDistance(userLocation, chosenAlternative.location) : 0,
    usedAlternativeZone: true,
    selectedZoneId
  };
}
