import { AvailabilitySlot } from '../../domain/entities/ParentProfile';
import { LocalAvailabilityDataSource } from './LocalAvailabilityDataSource';
import { RemoteAvailabilityDataSource } from './RemoteAvailabilityDataSource';
import { RealtimeAvailabilityClient } from '../../services/realtime/RealtimeAvailabilityClient';

export class AvailabilityRepository {
  private cache: AvailabilitySlot[] = [];

  constructor(
    private readonly local: LocalAvailabilityDataSource,
    private readonly remote: RemoteAvailabilityDataSource,
    private readonly realtime: RealtimeAvailabilityClient,
  ) {}

  async initRealtimeSync(onUpdate: (slots: AvailabilitySlot[]) => void) {
    return this.realtime.subscribe(async (slots) => {
      this.cache = slots;
      await this.local.saveSlots(slots); // Keeps offline cache fresh for resilience
      onUpdate(slots);
    });
  }

  async listSlots(): Promise<AvailabilitySlot[]> {
    if (this.cache.length) {
      return this.cache;
    }

    this.cache = await this.local.getSlots();
    return this.cache;
  }

  async refreshFromRemote(): Promise<AvailabilitySlot[]> {
    const slots = await this.remote.fetchSlots();
    this.cache = slots;
    await this.local.saveSlots(slots);
    return slots;
  }

  async upsert(slot: AvailabilitySlot): Promise<AvailabilitySlot> {
    const updated = await this.remote.upsertSlot(slot);
    await this.refreshFromRemote();
    return updated;
  }
}
