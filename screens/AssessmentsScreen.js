import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Image, Dimensions } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

const windowWidth = Dimensions.get('window').width;

export default function AssessmentsScreen() {
  const navigation = useNavigation();

  const handleCardClick = (route) => {
    navigation.navigate(route);
  };

  return (
    <View style={styles.container}>
      {/* Banner */}
      

      <ScrollView contentContainerStyle={styles.cardsContainer}>
        <AssessmentCard
          icon="brain"
          title="Mental Health"
          description="Check in with your emotional and mental wellness."
          image={{ uri: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80' }}
          onPress={() => handleCardClick('MentalQuestionnaire')}
        />
        <AssessmentCard
          icon="dumbbell"
          title="Physical Health"
          description="Assess your fitness and physical wellbeing."
          image={{ uri: 'https://images.unsplash.com/photo-1605296867304-46d5465a13f1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200' }}
          onPress={() => handleCardClick('PhysicalQuestionnaire')}
        />
        <AssessmentCard
          icon="money-bill-wave"
          title="Financial Health"
          description="Understand and improve your money mindset."
          image={require('../assets/financial.jpg')}
          onPress={() => handleCardClick('FinancialQuestionnaire')}
        />
      </ScrollView>

     
    </View>
  );
}

function AssessmentCard({ icon, title, description, image, onPress }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Image source={image} style={styles.cardImage} />
      <View style={styles.cardContent}>
        <FontAwesome5 name={icon} size={20} color="#1E90FF" />
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardDescription}>{description}</Text>
      </View>
    </TouchableOpacity>
  );
}

function BottomNavItem({ icon, label, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.navItem}>
      <FontAwesome5 name={icon} size={20} color="#1E90FF" />
      <Text style={styles.navLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  banner: {
    backgroundColor: '#1E90FF',
    paddingVertical: 20,
    alignItems: 'center',
  },
  bannerText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  cardsContainer: {
    padding: 16,
    paddingBottom: 80,
  },
  card: {
    backgroundColor: '#1E1E1E',
    borderRadius: 10,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 3,
  },
  cardImage: {
    width: '100%',
    height: windowWidth * 0.5,
  },
  cardContent: {
    padding: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 8,
    color: '#fff',
  },
  cardDescription: {
    fontSize: 14,
    color: '#aaa',
    marginTop: 4,
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    backgroundColor: '#1E1E1E',
    borderTopColor: '#333',
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 10,
  },
  navItem: {
    alignItems: 'center',
  },
  navLabel: {
    fontSize: 12,
    marginTop: 4,
    color: '#fff',
  },
});
