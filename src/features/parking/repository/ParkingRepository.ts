import { ParkingDataset } from '../../../types/parking';

export interface ParkingRepository {
  getDataset(): Promise<ParkingDataset>;
}
