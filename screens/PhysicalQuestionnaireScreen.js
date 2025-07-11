import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Switch,
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';

const genders = ['King', 'Queen', 'Non-Binary Royalty', 'Prefer not to say'];
const fitnessLevels = [
  'Couch Potato Supreme',
  'I Walk the Dog',
  'Gym Curious',
  'I Own These Streets',
  'Built Different',
];
const healthCheckups = ['This year', 'A few years ago', "What's a check-up?"];
const mentalStates = [
  'Chill and in control',
  'Meh',
  'High key stressed',
  'Tired, anxious, or just over it',
  "Let's not even go there",
];
const sleepOptions = ['What is sleep?', '4–5 hours', '6–7', '8+'];
const goals = ['Lose the weight', 'Gain muscle', 'Run first 5K / 10K / marathon'];
const aiOptionsList = ['I’m cool with AI analysing', 'Show me stories from real people'];

export default function PhysicalFitnessQuestionnaireScreen() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    dateOfBirth: '',
    gender: '',
    location: '',
    occupation: '',
    fitnessLevel: '',
    lastHealthCheckup: '',
    mentalState: '',
    sleep: '',
    goals: [],
    aiOptions: [],
  });

  const handleChange = (name, value) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleCheckboxToggle = (name, value) => {
    setFormData((prev) => {
      const list = prev[name];
      return {
        ...prev,
        [name]: list.includes(value)
          ? list.filter((item) => item !== value)
          : [...list, value],
      };
    });
  };

  const handleSubmit = () => {
    console.log('Form submitted:', formData);
    // Handle actual submission logic here
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.hero}>
        <FontAwesome5 name="dumbbell" size={40} color="white" />
        {'\n'}Physical Fitness
      </Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          <FontAwesome5 name="user" size={16} color="#aaa" /> 1. Let's Start With The Basics
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Full Name"
          placeholderTextColor="#999"
          value={formData.fullName}
          onChangeText={(text) => handleChange('fullName', text)}
        />

        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#999"
          keyboardType="email-address"
          value={formData.email}
          onChangeText={(text) => handleChange('email', text)}
        />

        <TextInput
          style={styles.input}
          placeholder="Phone Number"
          placeholderTextColor="#999"
          keyboardType="phone-pad"
          value={formData.phoneNumber}
          onChangeText={(text) => handleChange('phoneNumber', text)}
        />

        <TextInput
          style={styles.input}
          placeholder="Date of Birth (YYYY-MM-DD)"
          placeholderTextColor="#999"
          value={formData.dateOfBirth}
          onChangeText={(text) => handleChange('dateOfBirth', text)}
        />

        <Text style={styles.label}>Gender</Text>
        {genders.map((gender) => (
          <TouchableOpacity
            key={gender}
            style={styles.radioOption}
            onPress={() => handleChange('gender', gender)}
          >
            <View style={styles.radioCircle}>
              {formData.gender === gender && <View style={styles.radioInnerCircle} />}
            </View>
            <Text style={styles.radioLabel}>{gender}</Text>
          </TouchableOpacity>
        ))}

        <TextInput
          style={styles.input}
          placeholder="Location"
          placeholderTextColor="#999"
          value={formData.location}
          onChangeText={(text) => handleChange('location', text)}
        />

        <TextInput
          style={styles.input}
          placeholder="Occupation"
          placeholderTextColor="#999"
          value={formData.occupation}
          onChangeText={(text) => handleChange('occupation', text)}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          <FontAwesome5 name="dumbbell" size={16} color="#aaa" /> 2. Fitness Vibes Check
        </Text>

        <Text style={styles.label}>Fitness Level</Text>
        {fitnessLevels.map((level) => (
          <TouchableOpacity
            key={level}
            onPress={() => handleChange('fitnessLevel', level)}
            style={styles.option}
          >
            <Text style={formData.fitnessLevel === level ? styles.optionSelected : styles.optionText}>
              {level}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          <FontAwesome5 name="heartbeat" size={16} color="#aaa" /> 3. Health, But Make It Honest
        </Text>

        <Text style={styles.label}>Last Health Checkup</Text>
        {healthCheckups.map((item) => (
          <TouchableOpacity
            key={item}
            onPress={() => handleChange('lastHealthCheckup', item)}
            style={styles.option}
          >
            <Text style={formData.lastHealthCheckup === item ? styles.optionSelected : styles.optionText}>
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          <FontAwesome5 name="brain" size={16} color="#aaa" /> 4. Mental Game Check-In
        </Text>

        <Text style={styles.label}>Mental State</Text>
        {mentalStates.map((state) => (
          <TouchableOpacity
            key={state}
            onPress={() => handleChange('mentalState', state)}
            style={styles.option}
          >
            <Text style={formData.mentalState === state ? styles.optionSelected : styles.optionText}>
              {state}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          <FontAwesome5 name="bed" size={16} color="#aaa" /> 5. Lifestyle Snapshot
        </Text>

        <Text style={styles.label}>Sleep</Text>
        {sleepOptions.map((opt) => (
          <TouchableOpacity
            key={opt}
            onPress={() => handleChange('sleep', opt)}
            style={styles.option}
          >
            <Text style={formData.sleep === opt ? styles.optionSelected : styles.optionText}>
              {opt}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          <FontAwesome5 name="bullseye" size={16} color="#aaa" /> 6. What's The Mission?
        </Text>
        {goals.map((goal) => (
          <View key={goal} style={styles.checkboxOption}>
            <Switch
              value={formData.goals.includes(goal)}
              onValueChange={() => handleCheckboxToggle('goals', goal)}
            />
            <Text style={styles.radioLabel}>{goal}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          <FontAwesome5 name="robot" size={16} color="#aaa" /> 7. AI, Tell Me What To Do
        </Text>
        {aiOptionsList.map((opt) => (
          <View key={opt} style={styles.checkboxOption}>
            <Switch
              value={formData.aiOptions.includes(opt)}
              onValueChange={() => handleCheckboxToggle('aiOptions', opt)}
            />
            <Text style={styles.radioLabel}>{opt}</Text>
          </View>
        ))}
      </View>

      <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
        <FontAwesome5 name="envelope" size={16} color="#fff" />
        <Text style={styles.submitText}> Submit Form</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    padding: 20,
  },
  hero: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 30,
	marginTop:30
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    color: '#aaa',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  label: {
    color: '#ccc',
    marginBottom: 5,
  },
  input: {
    backgroundColor: '#1e1e1e',
    color: '#fff',
    padding: 10,
    borderRadius: 6,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#333',
  },
  option: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  optionText: {
    color: '#888',
  },
  optionSelected: {
    color: '#fff',
    fontWeight: 'bold',
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  radioCircle: {
    height: 20,
    width: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#888',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  radioInnerCircle: {
    height: 10,
    width: 10,
    borderRadius: 5,
    backgroundColor: '#603be2',
  },
  radioLabel: {
    color: '#ccc',
  },
  checkboxOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  submitButton: {
    backgroundColor: '#1E90FF',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 50,
  },
  submitText: {
    color: '#fff',
    marginLeft: 10,
    fontWeight: 'bold',
  },
});
