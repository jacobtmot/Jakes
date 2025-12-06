import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AvailabilityScreen } from '../screens/AvailabilityScreen';
import { ParentProfile } from '../../domain/entities/ParentProfile';

export type RootStackParamList = {
  Availability: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

interface Props {
  parentProfile: ParentProfile;
}

/**
 * Minimal navigator that can scale to additional CircleCare flows while keeping
 * the availability feature isolated behind clean navigation boundaries.
 */
export const AppNavigator: React.FC<Props> = ({ parentProfile }) => (
  <NavigationContainer>
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Availability">
        {() => <AvailabilityScreen parentProfile={parentProfile} />}
      </Stack.Screen>
    </Stack.Navigator>
  </NavigationContainer>
);
