import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

const windowWidth = Dimensions.get('window').width;

export default function DashboardScreen() {
  const navigation = useNavigation();

  const features = [
    { title: 'Mental Wellness', icon: 'brain', screen: 'Assessments' },
    { title: 'Physical Health', icon: 'heartbeat', screen: 'Wellness' },
    { title: 'Financial Support', icon: 'money-bill-wave', screen: 'Assessments' },
    { title: 'Work Tools', icon: 'briefcase', screen: 'WorkTools' },
    { title: 'Assessments', icon: 'clipboard-list', screen: 'Assessments' },
    { title: 'Get Support', icon: 'comments', screen: 'Support' },
  ];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Welcome to Your Wellness Dashboard</Text>
      <View style={styles.grid}>
        {features.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.card}
            onPress={() => navigation.navigate(item.screen)}
          >
            <FontAwesome5 name={item.icon} size={30} color="#00BFFF" />
            <Text style={styles.cardText}>{item.title}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#0D0D0D',
    flexGrow: 1,
  },
  heading: {
    fontSize: 20,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  card: {
    width: windowWidth / 2 - 24,
    height: 130,
    backgroundColor: '#1A1A1A',
    borderRadius: 14,
    marginBottom: 16,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 6,
  },
  cardText: {
    marginTop: 12,
    fontSize: 15,
    color: '#E0E0E0',
    textAlign: 'center',
  },
});
