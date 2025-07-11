// navigation/AppStack.js
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import BottomTabNavigator from './BottomTabNavigator';

import MentalQuestionnaireScreen from '../screens/MentalQuestionnaireScreen';
import PhysicalQuestionnaireScreen from '../screens/PhysicalQuestionnaireScreen';
import FinancialQuestionnaireScreen from '../screens/FinancialQuestionnaireScreen';
import ProfileScreen from '../screens/ProfileScreen';
import WorkoutDetail from '../screens/WorkoutDetail';
import WorkoutPlansScreen from '../screens/WorkoutPlansScreen';
import LogWorkoutScreen from '../screens/LogWorkoutScreen';
import WorkoutHistoryScreen from '../screens/WorkoutHistoryScreen';
const Stack = createNativeStackNavigator();

export default function AppStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={BottomTabNavigator} />
      <Stack.Screen name="MentalQuestionnaire" component={MentalQuestionnaireScreen} />
      <Stack.Screen name="PhysicalQuestionnaire" component={PhysicalQuestionnaireScreen} />
      <Stack.Screen name="FinancialQuestionnaire" component={FinancialQuestionnaireScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
	
	<Stack.Screen
          name="WorkoutPlans"
          component={WorkoutPlansScreen}
          options={{ title: 'Workout Plans' }}
        />
        <Stack.Screen
          name="WorkoutDetail"
          component={WorkoutDetail}
          options={{ title: 'Workout Details' }}
        />
        <Stack.Screen
          name="LogWorkout"
          component={LogWorkoutScreen}
          options={{ title: 'Log Workout' }}
        />
        <Stack.Screen
          name="WorkoutHistory"
          component={WorkoutHistoryScreen}
          options={{ title: 'Workout History' }}
        />
	</Stack.Navigator>
  );
}
