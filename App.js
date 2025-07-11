// App.js
import React, { useContext } from 'react';
import { NavigationContainer, DarkTheme as NavigationDarkTheme } from '@react-navigation/native';
import { AuthProvider, AuthContext } from './context/AuthContext';
import AuthStack from './navigation/AuthStack';
import AppStack from './navigation/AppStack';
import { StatusBar } from 'react-native';
import { FitnessProvider } from './context/FitnessContext';
// Optional: Extend NavigationDarkTheme with your own colors
const MyDarkTheme = {
  ...NavigationDarkTheme,
  colors: {
    ...NavigationDarkTheme.colors,
    primary: '#1E90FF',       // your primary blue accent
    background: '#121212',    // dark background
    card: '#1e1e1e',          // header, tab bar background
    text: '#ffffff',          // white text
    border: '#272727',        // border color for cards etc
    notification: '#ff453a',  // notification badge color
  },
};

function RootNavigator() {
  const { user, loading } = useContext(AuthContext);

  if (loading) return null; // or splash screen

  return user ? <AppStack /> : <AuthStack />;
}

export default function App() {
  return (
    <AuthProvider>
	<FitnessProvider>
      <StatusBar barStyle="light-content" translucent={false} />
      <NavigationContainer theme={MyDarkTheme}>
        <RootNavigator />
      </NavigationContainer>
	  </FitnessProvider>
    </AuthProvider>
  );
}
