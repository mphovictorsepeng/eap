import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';

export default function WellnessScreen({ navigation }) {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Wellness Resources</Text>

      <ResourceCard
        icon="spa"
        title="Mindfulness Exercises"
        description="Guided breathing, meditation, and body scan sessions."
      />

      <ResourceCard
        icon="running"
        title="Daily Fitness Routine"
        description="Stretching, movement, and step challenges."
      />

      <ResourceCard
        icon="smile"
        title="Mood Check-in"
        description="Track your emotional state daily."
      />
    </ScrollView>
  );
}

function ResourceCard({ icon, title, description }) {
  return (
    <TouchableOpacity style={styles.card}>
      <FontAwesome5 name={icon} size={26} color="#1E90FF" />
      <View style={styles.textContainer}>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardDescription}>{description}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#121212',
    padding: 16,
    flexGrow: 1,
  },
  heading: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  textContainer: {
    marginLeft: 16,
    flex: 1,
  },
  cardTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  cardDescription: {
    color: '#aaa',
    marginTop: 4,
    fontSize: 13,
  },
});
