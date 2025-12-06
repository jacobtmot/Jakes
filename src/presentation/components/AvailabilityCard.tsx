import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { AvailabilityViewModel } from '../hooks/useAvailability';
import { enUK } from '../../config/localisation/en-UK';

interface Props {
  slot: AvailabilityViewModel;
  onSelect(slot: AvailabilityViewModel): void;
}

export const AvailabilityCard: React.FC<Props> = ({ slot, onSelect }) => {
  return (
    <Pressable
      onPress={() => onSelect(slot)}
      accessibilityRole="button"
      accessibilityHint={enUK.accessibility.cardHint}
      style={styles.card}
    >
      <View>
        <Text style={styles.location}>{slot.locationLabel}</Text>
        <Text style={styles.time}>
          {new Date(slot.start).toLocaleTimeString('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
          })}
          {' – '}
          {new Date(slot.end).toLocaleTimeString('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>
        <Text style={styles.credits}>
          {enUK.availability.creditsLabel}: {slot.credits}
        </Text>
      </View>
      <Text style={styles.bookButton} accessibilityLabel={enUK.availability.bookButton}>
        {enUK.availability.bookButton}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  location: {
    fontSize: 16,
    fontWeight: '600',
    color: '#14213d',
  },
  time: {
    marginTop: 4,
    color: '#4a4a4a',
  },
  credits: {
    marginTop: 8,
    fontWeight: '500',
    color: '#0b6b47',
  },
  bookButton: {
    color: '#0b6b47',
    fontWeight: '700',
  },
});
