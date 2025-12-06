import React, { useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, Alert } from 'react-native';
import { AvailabilityCard } from '../components/AvailabilityCard';
import { AvailabilityViewModel, useAvailability } from '../hooks/useAvailability';
import { ParentProfile } from '../../domain/entities/ParentProfile';
import { enUK } from '../../config/localisation/en-UK';
import { DataProtector } from '../../services/security/DataProtector';
import { LocalAvailabilityDataSource } from '../../data/availability/LocalAvailabilityDataSource';
import { RemoteAvailabilityDataSource } from '../../data/availability/RemoteAvailabilityDataSource';
import { AvailabilityRepository } from '../../data/availability/AvailabilityRepository';
import { RealtimeAvailabilityClient } from '../../services/realtime/RealtimeAvailabilityClient';

interface Props {
  parentProfile: ParentProfile;
}

export const AvailabilityScreen: React.FC<Props> = ({ parentProfile }) => {
  // Dependencies are memoised so we do not reinitialise secure stores.
  const protector = useMemo(() => new DataProtector(), []);
  const repository = useMemo(() => {
    const local = new LocalAvailabilityDataSource(protector);
    const remote = new RemoteAvailabilityDataSource(
      {
        baseUrl: 'https://api.circlecare.uk',
        authToken: 'REPLACE_ME',
      },
      protector,
    );
    const realtime = new RealtimeAvailabilityClient('wss://api.circlecare.uk/realtime');

    // Repository mediates between layers to enforce single data pathway,
    // reducing risk of accidentally persisting child data outside encrypted storage.
    return new AvailabilityRepository(local, remote, realtime);
  }, [protector]);

  const { slots, isOffline, lastUpdated } = useAvailability(repository, { parentProfile });

  const handleSelect = (slot: AvailabilityViewModel) => {
    Alert.alert(
      'Booking request sent',
      `Your request for ${new Date(slot.start).toLocaleTimeString('en-GB')} will be confirmed shortly.`,
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>{enUK.availability.title}</Text>
      {isOffline && (
        <Text style={styles.offline}>{enUK.availability.offline}</Text>
      )}
      {lastUpdated && (
        <Text style={styles.meta}>
          {enUK.availability.lastUpdated}:{' '}
          {lastUpdated.toLocaleTimeString('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>
      )}
      <FlatList
        data={slots}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => <AvailabilityCard slot={item} onSelect={handleSelect} />}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f6f8',
    paddingHorizontal: 20,
    paddingTop: 32,
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111',
    marginBottom: 8,
  },
  offline: {
    backgroundColor: '#fff3cd',
    color: '#856404',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  meta: {
    marginBottom: 16,
    color: '#4a4a4a',
  },
  list: {
    paddingBottom: 24,
  },
});
