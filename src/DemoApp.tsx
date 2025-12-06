import React from 'react';
import { AppNavigator } from './presentation/navigation/AppNavigator';
import { ParentProfile } from './domain/entities/ParentProfile';

const demoParent: ParentProfile = {
  id: 'parent-001',
  fullName: 'Amelia Hughes',
  postcodeSector: 'SW1A',
  vulnerabilityLevel: 'priority',
  safeguardingNotes: 'Prefers carers with paediatric first aid.',
  children: [
    {
      id: 'child-001',
      givenName: 'Theo',
      dateOfBirth: '2019-07-21',
      allergies: ['Peanuts'],
    },
  ],
};

/**
 * DemoApp wires the navigator with a sample parent profile so designers and QA
 * can try real flows without exposing production accounts.
 */
const DemoApp = () => <AppNavigator parentProfile={demoParent} />;

export default DemoApp;
