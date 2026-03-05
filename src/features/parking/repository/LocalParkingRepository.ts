import { loadParkingDataset } from '../../../data/loadParkingDataset';
import { ParkingDataset } from '../../../types/parking';
import { ParkingRepository } from './ParkingRepository';

export class LocalParkingRepository implements ParkingRepository {
  async getDataset(): Promise<ParkingDataset> {
    return loadParkingDataset();
  }
}
