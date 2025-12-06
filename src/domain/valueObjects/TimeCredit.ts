/**
 * TimeCredit enforces the "1 hour = 1 credit" rule, while allowing
 * policy-driven multipliers (e.g. priority families or overnight care).
 * Keeping this logic in a value object prevents UI layers from bypassing
 * safeguards or mis-applying credits.
 */
export class TimeCredit {
  private constructor(public readonly value: number) {}

  static fromHours(hours: number, multiplier = 1): TimeCredit {
    if (hours <= 0) {
      throw new Error('Hours must be positive to earn or spend credits.');
    }

    const normalisedMultiplier = Math.max(0.5, Math.min(multiplier, 3));
    const value = Number((hours * normalisedMultiplier).toFixed(2));

    return new TimeCredit(value);
  }

  add(other: TimeCredit): TimeCredit {
    return new TimeCredit(Number((this.value + other.value).toFixed(2)));
  }

  subtract(other: TimeCredit): TimeCredit {
    if (other.value > this.value) {
      throw new Error('Cannot spend more credits than available.');
    }

    return new TimeCredit(Number((this.value - other.value).toFixed(2)));
  }
}
