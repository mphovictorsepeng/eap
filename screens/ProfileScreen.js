import React, { useContext } from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { AuthContext } from '../context/AuthContext';
import * as Progress from 'react-native-progress';

export default function ProfileScreen() {
  const { user } = useContext(AuthContext);

  // Sample fitness stats
  const fitnessStats = {
    stepsGoal: 10000,
    stepsTaken: 7500,
    caloriesGoal: 2500,
    caloriesBurned: 1800,
    workoutGoal: 5,
    workoutsDone: 3,
  };

  const stepsProgress = fitnessStats.stepsTaken / fitnessStats.stepsGoal;
  const caloriesProgress = fitnessStats.caloriesBurned / fitnessStats.caloriesGoal;
  const workoutProgress = fitnessStats.workoutsDone / fitnessStats.workoutGoal;

  return (
    <View style={styles.container}>
      <Image
        source={{ uri: user?.profile_picture}}
        style={styles.avatar}
      />
      <Text style={styles.name}>{user?.name || 'User Name'}</Text>
      <Text style={styles.email}>{user?.email || 'user@example.com'}</Text>

      <View style={styles.statSection}>
        <Text style={styles.statTitle}>Steps</Text>
        <Progress.Bar progress={stepsProgress} width={300} color="#1E90FF" />
        <Text style={styles.statValue}>
          {fitnessStats.stepsTaken} / {fitnessStats.stepsGoal}
        </Text>
      </View>

      <View style={styles.statSection}>
        <Text style={styles.statTitle}>Calories</Text>
        <Progress.Bar progress={caloriesProgress} width={300} color="#FF6347" />
        <Text style={styles.statValue}>
          {fitnessStats.caloriesBurned} / {fitnessStats.caloriesGoal} kcal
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
          {fitnessStats.workoutsDone} / {fitnessStats.workoutGoal}
        </Text>
      </View>
    </View>
  );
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
	marginTop:30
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
