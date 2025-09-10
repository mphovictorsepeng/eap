import React, { useContext, useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, ActivityIndicator } from 'react-native';
import { AuthContext } from '../context/AuthContext';
import * as Progress from 'react-native-progress';
import axios from 'axios';
import { getToken } from '../storage/secureStorage';
import Icon from 'react-native-vector-icons/FontAwesome';
import { TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { TextInput } from 'react-native-gesture-handler';
import { Button, Alert } from 'react-native';

const CALORIES_PER_STEP = 0.04;
const stepsGoal = 70000;       // 10k/day × 7
const caloriesGoal = 17500;    // 2500/day × 7
const workoutGoal = 5;         // 5 workouts/week

export default function ProfileScreen() {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [name,setName]=useState(user?.name);
  const [email, setEmail] = useState(user?.email);

  const saveProfile = async () => {
  try {
    //onst token = await getToken();

    const res = await axios.post(
      'https://galatticacloud.co.za/fitness/save_profile.php',
      { name, email },
      {
        headers: {
          Authorization: `Bearer ${user?.token}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (res.data.status === 'success') {
      Alert.alert('Success', 'Profile updated!');
      // Optionally update user context or reload user data here
    } else {
      Alert.alert('Error', res.data.message || 'Failed to update profile.');
    }
  } catch (err) {
    console.error('Error saving profile:', err);
    Alert.alert('Error', 'Failed to save profile.');
  }
};


  const [stats, setStats] = useState({
    stepsTaken: 0,
    caloriesBurned: 0,
    workoutsDone: 0,
  });
  const navigation = useNavigation();
  useEffect(() => {
    const loadMetrics = async () => {
      try {
        const token = await getToken();

        // Get Monday to Sunday of current week
        const startDate = new Date();
        const day = startDate.getDay();
        const diff = startDate.getDate() - day + (day === 0 ? -6 : 1);
        startDate.setDate(diff);
        startDate.setHours(0, 0, 0, 0);
        
        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + 6);

        const res = await axios.get('https://galatticacloud.co.za/fitness/getMetrics.php', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            start: startDate.toISOString().split('T')[0],
            end: endDate.toISOString().split('T')[0],
          },
        });

        if (res.data.success && Array.isArray(res.data.metrics)) {
          const processedStats = getWeeklyStats(res.data.metrics);
          setStats(processedStats);
        } else {
          console.warn('Failed to load metrics:', res.data.message);
        }
      } catch (err) {
        console.error('Error fetching metrics:', err);
      } finally {
        setLoading(false);
      }
    };

    loadMetrics();
  }, []);

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#1E90FF" />
      </View>
    );
  }

  const stepsProgress = stats.stepsTaken / stepsGoal;
  const caloriesProgress = stats.caloriesBurned / caloriesGoal;
  const workoutProgress = stats.workoutsDone / workoutGoal;

  return (
    <View style={styles.container}>
      <View style={{ position: 'relative' }}>
          <TouchableOpacity 
          onPress={() => navigation.navigate('UpdateProfilePicture')}
          style={styles.editIcon}
        >
        <Image source={{ uri: user?.profile_picture }} style={styles.avatar} />
          <Icon name="pencil" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      <TextInput style={styles.name} onChangeText={setName} value={name} />
<TextInput style={styles.email} onChangeText={setEmail} value={email} keyboardType="email-address" />

<Button title="Save Profile" onPress={saveProfile} />

      <View style={styles.statSection}>
        <Text style={styles.statTitle}>Weekly Steps</Text>
        <Progress.Bar progress={stepsProgress} width={300} color="#1E90FF" />
        <Text style={styles.statValue}>
          {stats.stepsTaken} / {stepsGoal}
        </Text>
      </View>

      <View style={styles.statSection}>
        <Text style={styles.statTitle}>Weekly Calories (incl. from steps)</Text>
        <Progress.Bar progress={caloriesProgress} width={300} color="#FF6347" />
        <Text style={styles.statValue}>
          {stats.caloriesBurned} / {caloriesGoal} kcal
        </Text>
      </View>

      <View style={styles.statSection}>
        <Text style={styles.statTitle}>Workouts</Text>
        <Progress.Circle
          size={100}
          progress={workoutProgress}
          showsText={true}
          color="#32CD32"
        />
        <Text style={styles.statValue}>
          {stats.workoutsDone} / {workoutGoal}
        </Text>
      </View>
    </View>
  );
}

// 🔁 Shared logic to ensure consistency across screens
function getWeeklyStats(metrics) {
  const stepsTaken = metrics.reduce((sum, m) => sum + (m.steps || 0), 0);
  const baseCalories = metrics.reduce((sum, m) => sum + (m.calories || 0), 0);
  const caloriesFromSteps = stepsTaken * CALORIES_PER_STEP;
  const caloriesBurned = Math.round(baseCalories + caloriesFromSteps);
  const workoutsDone = metrics.reduce((sum, m) => sum + (m.workouts || 0), 0);

  return { stepsTaken, caloriesBurned, workoutsDone };
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    padding: 20,
    alignItems: 'center',
  },
  avatar: {
    width: 130,
    height: 130,
    borderRadius: 65,
    marginBottom: 20,
    marginTop: 30,
  },
  name: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1E90FF',
  },
  email: {
    fontSize: 16,
    color: '#ccc',
    marginBottom: 30,
  },
  statSection: {
    marginVertical: 15,
    alignItems: 'center',
  },
  statTitle: {
    fontSize: 20,
    color: '#fff',
    marginBottom: 8,
  },
  statValue: {
    marginTop: 6,
    fontSize: 16,
    color: '#bbb',
  },
});
