import { AvailabilitySlot } from '../../domain/entities/ParentProfile';
import { DataProtector } from '../../services/security/DataProtector';

export interface RemoteAvailabilityConfig {
  readonly baseUrl: string;
  readonly authToken: string;
}

export class RemoteAvailabilityDataSource {
  constructor(
    private readonly config: RemoteAvailabilityConfig,
    private readonly protector: DataProtector,
  ) {}

  private buildUrl(path: string) {
    return `${this.config.baseUrl}${path}`;
  }

  async fetchSlots(): Promise<AvailabilitySlot[]> {
    const response = await fetch(this.buildUrl('/availability'));
    if (!response.ok) {
      throw new Error('Unable to load availability.');
    }

    return (await response.json()) as AvailabilitySlot[];
  }

  async upsertSlot(slot: AvailabilitySlot): Promise<AvailabilitySlot> {
    const body = JSON.stringify(slot);
    const response = await fetch(this.buildUrl('/availability'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${await this.protector.maskToken(this.config.authToken)}`,
      },
      body,
    });

    if (!response.ok) {
      throw new Error('Unable to update availability.');
    }

    return (await response.json()) as AvailabilitySlot;
  }
}
