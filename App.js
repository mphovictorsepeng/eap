// App.js
import React, { useContext } from 'react';
import { StatusBar } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer, DarkTheme as NavigationDarkTheme } from '@react-navigation/native';
import { AuthProvider, AuthContext } from './context/AuthContext';
import AuthStack from './navigation/AuthStack';
import AppStack from './navigation/AppStack';
import { FitnessProvider } from './context/FitnessContext';

const MyDarkTheme = {
  ...NavigationDarkTheme,
  colors: {
    ...NavigationDarkTheme.colors,
    primary: '#1E90FF',
    background: '#121212',
    card: '#1e1e1e',
    text: '#ffffff',
    border: '#272727',
    notification: '#ff453a',
  },
};

function RootNavigator() {
  const { user, loading } = useContext(AuthContext);

  if (loading) return null; // or splash screen

  return user ? <AppStack /> : <AuthStack />;
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <FitnessProvider>
          <StatusBar barStyle="light-content" translucent={false} />
          <NavigationContainer theme={MyDarkTheme}>
            <RootNavigator />
          </NavigationContainer>
        </FitnessProvider>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}
