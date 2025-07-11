import React, { useContext } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import HomeScreen from '../screens/HomeScreen';
import FitnessScreen from '../screens/FitnessScreen';
import ProgressScreen from '../screens/ProgressScreen';
import ProfileScreen from '../screens/ProfileScreen';
import HeaderMenu from '../components/HeaderMenu';
import { AuthContext } from '../context/AuthContext';
import AssessmentsScreen from '../screens/AssessmentsScreen';
//import ProfileScreen from '../screens/ProfileScreen'; // Keep for header menu navigation
import { useNavigation } from '@react-navigation/native'; // Required for header menu navigation
import MentalQuestionnaireScreen from '../screens/MentalQuestionnaireScreen';
import PhysicalQuestionnaireScreen from '../screens/PhysicalQuestionnaireScreen';
import FinancialQuestionnaireScreen from '../screens/FinancialQuestionnaireScreen';
import WorkoutPlansScreen from "../screens/WorkoutPlansScreen";

const Tab = createBottomTabNavigator();

export default function BottomTabNavigator() {
  const { signOut } = useContext(AuthContext);
  const navigation = useNavigation(); // ✅ Add navigation hook
  const BrandTitle = () => (
    <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 18, marginLeft: 10 }}>
      WHEALTH
    </Text>
  );

  const screenOptions = ({ route }) => ({
    tabBarIcon: ({ color, size }) => {
    const icons = {
  Home: 'home-outline',
  Data: 'analytics-outline', // Use 'fitness-outline' if barbell doesn't exist
  Progress: 'stats-chart-outline',
  Assessments: 'clipboard-outline',
  Workout: 'body-outline', // or 'walk-outline', 'bicycle-outline'
};


      return <Ionicons name={icons[route.name]} size={size} color={color} />;
    },
    headerStyle: {
      backgroundColor: '#121212',
    },
    headerTintColor: '#fff',
    headerTitle: () => <BrandTitle />,
    headerRight: () => (
  <HeaderMenu
    logout={signOut}
    onSettings={() => navigation.navigate('Profile')} // 👈 Navigate to Profile
  />
),

    tabBarStyle: {
      backgroundColor: '#121212',
      borderTopColor: '#1E1E1E',
    },
    tabBarActiveTintColor: '#1E90FF',
    tabBarInactiveTintColor: 'gray',
  });

  return (
    <Tab.Navigator screenOptions={screenOptions}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Data" component={FitnessScreen} />
      <Tab.Screen name="Progress" component={ProgressScreen} />
      <Tab.Screen name="Workout" component={WorkoutPlansScreen} />
	  <Tab.Screen name="Assessments" component={AssessmentsScreen} />
	</Tab.Navigator>
  );
}
