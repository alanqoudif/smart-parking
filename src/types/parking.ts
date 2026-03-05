export type ZoneId = 'zone_1' | 'zone_2';

export type SpotStatus = 'available' | 'occupied' | 'unknown';

export interface LatLng {
  latitude: number;
  longitude: number;
}

export interface VirtualPoint {
  x: number;
  y: number;
}

export interface Zone {
  id: ZoneId;
  nameAr: string;
  nameEn: string;
  polygon: LatLng[];
  entryPoint: LatLng;
  virtualBounds: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface ParkingSpot {
  id: string;
  zoneId: ZoneId;
  label: string;
  location: LatLng;
  status: SpotStatus;
  priority: number;
  virtualPosition: VirtualPoint;
}

export interface ParkingDataset {
  campusId: 'gutech_main';
  zones: Zone[];
  spots: ParkingSpot[];
  updatedAt: string;
}

export interface NearestSpotResult {
  spotId: string;
  zoneId: ZoneId;
  distanceMeters: number;
}

export interface ZoneAvailability {
  zoneId: ZoneId;
  available: number;
  occupied: number;
  unknown: number;
  total: number;
}
