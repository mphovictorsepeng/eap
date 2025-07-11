import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import WorkoutPlansScreen from './WorkoutPlansScreen';
import WorkoutDetailScreen from './WorkoutDetailScreen';

const Stack = createNativeStackNavigator();

export default function WorkoutStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#121212' },
        headerTintColor: '#fff',
      }}
    >
      <Stack.Screen
        name="WorkoutPlans"
        component={WorkoutPlansScreen}
        options={{ title: 'Workout Plans' }}
      />
      <Stack.Screen
        name="WorkoutDetail"
        component={WorkoutDetailScreen}
        options={({ route }) => ({ title: route.params.plan.title })}
      />
    </Stack.Navigator>
  );
}
