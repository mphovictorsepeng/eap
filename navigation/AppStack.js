// navigation/AppStack.js
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import BottomTabNavigator from './BottomTabNavigator';
import ProfileScreen from '../screens/ProfileScreen';
import WorkoutDetail from '../screens/WorkoutDetail';
import WorkoutPlansScreen from '../screens/WorkoutPlansScreen';
import LogWorkoutScreen from '../screens/LogWorkoutScreen';
import WorkoutHistoryScreen from '../screens/WorkoutHistoryScreen';
import SuccessScreen from '../screens/SuccessScreen';
import UploadProfilePicScreen from '../screens/UploadProfilePicScreen';
import CategoryDetailsScreen from '../screens/CategoryScreen';
import SoftphoneWebViewScreen from '../screens/SoftphoneWebViceScreen';
import UnifiedQuestionnaire from '../screens/UnifiedQuestionnaire';
import InfoCenterDetails from '../screens/InfoCenterDetails';
import InvestmentCalculatorScreen from '../screens/InvestmentCalculator';
import AdvancedInvestmentCalculatorScreen from '../screens/AdvancedInvestmentCalculatorScreen';
import FitnessScreen from '../screens/FitnessScreen';
const Stack = createNativeStackNavigator();

export default function AppStack() {
  return (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Tabs" component={BottomTabNavigator} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
	      <Stack.Screen name="SuccessScreen" component={SuccessScreen} />
        <Stack.Screen name="CategoryDetails" component={CategoryDetailsScreen} />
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
          name="UpdateProfilePicture" 
          component={UploadProfilePicScreen}
          options={{title:"Upload Profile Picture"}}
          />
        <Stack.Screen
          name="WorkoutHistory"
          component={WorkoutHistoryScreen}
          options={{ title: 'Workout History' }}
        />
          <Stack.Screen
          name="InfoFeed"
          component={InfoCenterDetails}
          options={{ title: 'Info Center Feed' }}
        />
        <Stack.Screen 
         name='SoftphoneWebView'
         component={SoftphoneWebViewScreen}
         options={{title:"contact Support"}}
         />
        <Stack.Screen
        name="UnifiedQuestionnaire"  
        component={UnifiedQuestionnaire}
        options={{ title: 'Questionnaire' }}
        />
        <Stack.Screen
        name="InvestmentCalculator"  
        component={InvestmentCalculatorScreen}
        options={{ title: 'Investment Calculator' }}
        />
        <Stack.Screen
        name="AdvancedInvestmentCalculator"  
        component={AdvancedInvestmentCalculatorScreen}
        options={{ title: 'Advanced Investment Calculator' }}
        />
           <Stack.Screen
        name="FitnessScreen"
        component={FitnessScreen}
        options={{ title: 'Fitness Data' }}
      />
	</Stack.Navigator>
  );
}
