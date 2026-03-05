import dataset from './gutech.parking.json';
import { ParkingDataset } from '../types/parking';

export function loadParkingDataset(): ParkingDataset {
  return dataset as ParkingDataset;
}
