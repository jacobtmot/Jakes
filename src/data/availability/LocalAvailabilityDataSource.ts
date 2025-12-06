import AsyncStorage from '@react-native-async-storage/async-storage';
import { AvailabilitySlot } from '../../domain/entities/ParentProfile';
import { DataProtector } from '../../services/security/DataProtector';

const STORAGE_KEY = 'circlecare.availability.v1';

export class LocalAvailabilityDataSource {
  constructor(private readonly protector: DataProtector) {}

  async saveSlots(slots: AvailabilitySlot[]): Promise<void> {
    // Encrypt before persisting to satisfy GDPR Art. 32 (security of processing)
    const payload = await this.protector.encrypt(JSON.stringify(slots));
    await AsyncStorage.setItem(STORAGE_KEY, payload);
  }

  async getSlots(): Promise<AvailabilitySlot[]> {
    const encrypted = await AsyncStorage.getItem(STORAGE_KEY);
    if (!encrypted) {
      return [];
    }

    try {
      const decrypted = await this.protector.decrypt(encrypted);
      return JSON.parse(decrypted) as AvailabilitySlot[];
    } catch (error) {
      // On corruption we remove local data to avoid stale/ambiguous records.
      await AsyncStorage.removeItem(STORAGE_KEY);
      return [];
    }
  }
}
