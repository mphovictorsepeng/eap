import React, { useContext, useState } from 'react';
import {
  View,
  TextInput,
  Button,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Image,
  StatusBar,
} from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { registerUser } from '../api/auth'; // You need to create this function
import Healthy from './images/healthy.jpg'; // Same image for consistency

export default function RegisterScreen({ navigation }) {
  const { signUp } = useContext(AuthContext);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [surname, setSurname] = useState('');
  
  const handleRegister = async () => {
  const success = await signUp(name,surname, email, password);
  if (success) {
    alert('Registration successful. Please log in.');
    navigation.replace('Login'); // or navigation.navigate('Login');
  } else {
    alert('Registration failed');
  }
};


  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <StatusBar hidden={true} />

      <Image source={Healthy} style={styles.image} resizeMode="cover" />

      <Text style={styles.title}>WHEALTH</Text>
      <Text style={styles.subtitle}>Create an account to get started</Text>

      <TextInput
        placeholder="Name"
        placeholderTextColor="#aaa"
        onChangeText={setName}
        value={name}
        style={styles.input}
      />
	  <TextInput
        placeholder="Surname"
        placeholderTextColor="#aaa"
        onChangeText={setSurname}
        value={surname}
        style={styles.input}
      />
      <TextInput
        placeholder="Email"
        placeholderTextColor="#aaa"
        keyboardType="email-address"
        autoCapitalize="none"
        onChangeText={setEmail}
        value={email}
        style={styles.input}
      />
      <TextInput
        placeholder="Password"
        placeholderTextColor="#aaa"
        secureTextEntry
        onChangeText={setPassword}
        value={password}
        style={styles.input}
      />

      <View style={styles.buttonContainer}>
        <Button title="Register" color="#1E90FF" onPress={handleRegister} />
      </View>

      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={styles.loginText}>
          Already have an account? <Text style={styles.loginLink}>Log in</Text>
        </Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  image: {
    width: '100%',
    height: 180,
    borderRadius: 15,
    marginBottom: 25,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#1E90FF',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    color: '#ccc',
    fontSize: 16,
    marginBottom: 30,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#222',
    color: 'white',
    height: 50,
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 20,
    fontSize: 16,
  },
  buttonContainer: {
    marginBottom: 20,
    borderRadius: 8,
    overflow: 'hidden',
  },
  loginText: {
    color: '#bbb',
    fontSize: 14,
    textAlign: 'center',
  },
  loginLink: {
    color: '#1E90FF',
    fontWeight: 'bold',
  },
});
