import React, { useContext } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import DashboardScreen from '../screens/DashboardScreen'; // ← replace with your actual file
import WellnessScreen from '../screens/WellnessScreen';     // ← e.g. fitness, mental health
import WorkToolsScreen from '../screens/WorkToolsScreen';   // ← e.g. HR tools, docs
import AssessmentsScreen from '../screens/AssessmentsScreen';
import SupportScreen from '../screens/SupportScreen';       // ← chatbot or contact/help
import ChatBotScreen from '../screens/ChatBotScreen'; // ← chatbot or contact/help
import HeaderMenu from '../components/HeaderMenu';
import { AuthContext } from '../context/AuthContext';
import HomeScreen from '../screens/HomeScreen';
import FitnessScreen from '../screens/FitnessScreen';

const Tab = createBottomTabNavigator();

export default function BottomTabNavigator() {
  const { signOut } = useContext(AuthContext);
  const navigation = useNavigation();

  const BrandTitle = () => (
    <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 18, marginLeft: 10 }}>
      SERENITY
    </Text>
  );

  const screenOptions = ({ route }) => ({
    tabBarIcon: ({ color, size }) => {
      const icons = {
        Dashboard: 'grid-outline',
        Health: 'heart-circle-outline',
        WorkTools: 'briefcase-outline',
        Assessments: 'clipboard-outline',
        Chatbot: 'chatbubbles-outline',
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
        onSettings={() => navigation.navigate('Profile')}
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
      <Tab.Screen name="Dashboard" component={AssessmentsScreen} />
      <Tab.Screen name="Health" component={FitnessScreen} />
      {/*<Tab.Screen name="WorkTools" component={WorkToolsScreen} />*/}
      <Tab.Screen name="Chatbot" component={ChatBotScreen} />
    </Tab.Navigator>
  );
}
