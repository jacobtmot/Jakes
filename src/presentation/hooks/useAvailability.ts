import { useEffect, useMemo, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { AvailabilityRepository } from '../../data/availability/AvailabilityRepository';
import { AvailabilitySlot, ParentProfile } from '../../domain/entities/ParentProfile';
import { calculateCreditsForSlot } from '../../domain/services/CreditCalculator';

export interface AvailabilityViewModel extends AvailabilitySlot {
  credits: number;
}

export interface UseAvailabilityOptions {
  parentProfile: ParentProfile;
}

export const useAvailability = (
  repository: AvailabilityRepository,
  options: UseAvailabilityOptions,
) => {
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [isOffline, setIsOffline] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  useEffect(() => {
    let unsubscribeRealtime: (() => void) | undefined;
    let unsubscribeNetInfo: (() => void) | undefined;

    const init = async () => {
      unsubscribeNetInfo = NetInfo.addEventListener((state) => {
        setIsOffline(!state.isConnected);
      });

      const currentSlots = await repository.listSlots();
      setSlots(currentSlots);

      // Real-time subscription keeps carers' availability accurate without
      // polling, meeting the "real-time updates" requirement.
      unsubscribeRealtime = await repository.initRealtimeSync((liveSlots) => {
        setSlots(liveSlots);
        setLastUpdated(new Date());
      });

      await repository.refreshFromRemote();
    };

    init();

    return () => {
      unsubscribeRealtime?.();
      unsubscribeNetInfo?.();
    };
  }, [repository]);

  const enrichedSlots: AvailabilityViewModel[] = useMemo(
    () =>
      slots.map((slot) => ({
        ...slot,
        credits: calculateCreditsForSlot(slot, {
          childrenCount: options.parentProfile.children.length,
          vulnerabilityLevel: options.parentProfile.vulnerabilityLevel,
        }).value,
      })),
    [slots, options.parentProfile],
  );

  return {
    slots: enrichedSlots,
    isOffline,
    lastUpdated,
  };
};
