export type VulnerabilityLevel = 'standard' | 'priority' | 'urgent';

export interface ChildProfile {
  readonly id: string;
  readonly givenName: string;
  readonly dateOfBirth: string; // ISO string keeps processing server-side, avoiding unnecessary duplication
  readonly allergies?: string[];
}

export interface ParentProfile {
  readonly id: string;
  readonly fullName: string;
  readonly postcodeSector: string; // UK-centric localisation detail for proximity matching
  readonly vulnerabilityLevel: VulnerabilityLevel;
  readonly safeguardingNotes?: string; // Collected under explicit consent only per GDPR Art. 9
  readonly children: ChildProfile[]; // Only essential child data stored locally to respect data-minimisation
}

export interface AvailabilitySlot {
  readonly id: string;
  readonly carerId: string;
  readonly start: string; // ISO 8601 start time
  readonly end: string; // ISO 8601 end time
  readonly maxChildren: number;
  readonly locationLabel: string;
  readonly isOvernight: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}
