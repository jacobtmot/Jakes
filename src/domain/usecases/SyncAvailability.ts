import { AvailabilitySlot } from '../entities/ParentProfile';
import { AvailabilityRepository } from '../../data/availability/AvailabilityRepository';

export interface SyncAvailabilityParams {
  forceRemote?: boolean;
}

/**
 * SyncAvailability orchestrates a GDPR-friendly pull/push that avoids
 * transmitting child personal data unnecessarily. Only slot metadata travels
 * over the wire; sensitive context stays device-side.
 */
export const syncAvailability = async (
  repository: AvailabilityRepository,
  params: SyncAvailabilityParams = {},
): Promise<AvailabilitySlot[]> => {
  const { forceRemote = false } = params;

  if (forceRemote) {
    await repository.refreshFromRemote();
  }

  return repository.listSlots();
};
