import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import BottomTabNavigator from './BottomTabNavigator';

import MentalQuestionnaireScreen from '../screens/MentalQuestionnaireScreen';
import PhysicalQuestionnaireScreen from '../screens/PhysicalQuestionnaireScreen';
import FinancialQuestionnaireScreen from '../screens/FinancialQuestionnaireScreen';
import ProfileScreen from '../screens/ProfileScreen';
import WorkoutDetail from '../screens/WorkoutDetail';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={BottomTabNavigator} />
      <Stack.Screen name="MentalQuestionnaire" component={MentalQuestionnaireScreen} />
      <Stack.Screen name="PhysicalQuestionnaire" component={PhysicalQuestionnaireScreen} />
      <Stack.Screen name="FinancialQuestionnaire" component={FinancialQuestionnaireScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
	  <Stack.Screen name="WorkoutDetail" component={WorkoutDetail} />
	</Stack.Navigator>
  );
}
