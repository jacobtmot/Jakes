import { AvailabilitySlot } from '../entities/ParentProfile';
import { TimeCredit } from '../valueObjects/TimeCredit';

export interface CreditContext {
  readonly childrenCount: number;
  readonly vulnerabilityLevel: 'standard' | 'priority' | 'urgent';
}

const VULNERABILITY_MULTIPLIER: Record<CreditContext['vulnerabilityLevel'], number> = {
  standard: 1,
  priority: 1.25,
  urgent: 1.5,
};

export const calculateCreditsForSlot = (
  slot: AvailabilitySlot,
  context: CreditContext,
): TimeCredit => {
  const hours =
    (new Date(slot.end).getTime() - new Date(slot.start).getTime()) / 3_600_000;

  const childrenMultiplier = Math.min(1 + context.childrenCount * 0.05, 1.3);
  const overnightMultiplier = slot.isOvernight ? 1.4 : 1;

  const multiplier =
    VULNERABILITY_MULTIPLIER[context.vulnerabilityLevel] *
    childrenMultiplier *
    overnightMultiplier;

  return TimeCredit.fromHours(hours, multiplier);
};
