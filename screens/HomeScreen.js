import React, { useContext, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { LineChart } from 'react-native-chart-kit';
import * as Progress from 'react-native-progress';
import AnalyticsScreen from './AnalyticsScreen';
import axios from 'axios';
import { getToken } from '../storage/secureStorage';
import { FitnessContext } from '../context/FitnessContext';
const screenWidth = Dimensions.get('window').width;
const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function HomeScreen({ navigation }) {
  const { user } = useContext(AuthContext);
   const { refreshCount } = useContext(FitnessContext); // 👈 Watch for refresh trigger

  const [steps, setSteps] = useState(Array(7).fill(0));
  const [waterIntake, setWaterIntake] = useState(Array(7).fill(0));

  const stepsGoal = 10000;
  const waterGoal = 2; // 2L per day

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const token = await getToken();

        // Get current week's Monday
        const startDate = new Date();
        const day = startDate.getDay();
        const diff = startDate.getDate() - day + (day === 0 ? -6 : 1); // Monday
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

        const data = res.data.metrics;

        const stepsArray = Array(7).fill(0);
        const waterArray = Array(7).fill(0);

        for (let i = 0; i < 7; i++) {
          const current = new Date(startDate);
          current.setDate(current.getDate() + i);
          const label = current.toISOString().split('T')[0];
          const record = data.find(item => item.date === label);

          if (record) {
            stepsArray[i] = record.steps || 0;
            waterArray[i] = record.waterIntake || 0;
          }
        }

        setSteps(stepsArray);
        setWaterIntake(waterArray);
      } catch (error) {
        console.error('Failed to load metrics from API:', error);
      }
    };

    fetchMetrics();
  }, [refreshCount]);

  const todayIndex = new Date().getDay() - 1; // 0 = Monday
  const stepsToday = steps[todayIndex >= 0 ? todayIndex : 6];
  const stepProgress = stepsToday / stepsGoal;

  const totalWater = waterIntake.reduce((a, b) => a + b, 0);
  const waterProgress = totalWater / (waterGoal * 7);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.sectionTitle}>Weekly Steps (Walking)</Text>
      <LineChart
        data={{
          labels: weekdays,
          datasets: [{ data: steps }],
        }}
        width={screenWidth - 40}
        height={220}
        chartConfig={{
          backgroundColor: '#121212',
          backgroundGradientFrom: '#1E1E1E',
          backgroundGradientTo: '#1E90FF',
          color: (opacity = 1) => `rgba(255,255,255, ${opacity})`,
          labelColor: () => '#fff',
        }}
        style={styles.chart}
      />

      <Text style={styles.sectionTitle}>Today's Progress</Text>
      <View style={styles.progressContainer}>
        <Text style={styles.label}>Steps: {stepsToday} / {stepsGoal}</Text>
        <Progress.Circle
          size={120}
          progress={stepProgress}
          showsText={true}
          color="#1E90FF"
          thickness={10}
          formatText={() => `${Math.round(stepProgress * 100)}%`}
        />
      </View>

      <Text style={styles.sectionTitle}>Water Intake This Week</Text>
      <Text style={styles.label}>{totalWater.toFixed(1)}L / {(waterGoal * 7)}L</Text>
      <Progress.Bar
        progress={waterProgress}
        width={screenWidth - 60}
        color="#00BFFF"
        height={15}
        style={{ alignSelf: 'center', marginBottom: 30 }}
      />

      <View style={styles.suggestionBox}>
        <Text style={styles.suggestionTitle}>Suggestions</Text>
        <Text style={styles.suggestionText}>
          {stepsToday < stepsGoal
            ? `You're ${stepsGoal - stepsToday} steps behind today. A ${Math.round((stepsGoal - stepsToday) / 100)}-minute walk can help.`
            : 'Great job on steps today!'}
        </Text>
        <Text style={styles.suggestionText}>
          {waterIntake[todayIndex] < waterGoal
            ? `Drink ${(waterGoal - waterIntake[todayIndex]).toFixed(1)}L more water today.`
            : 'Hydration goal met today!'}
        </Text>
      </View>

      <AnalyticsScreen />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E90FF',
    marginVertical: 10,
  },
  chart: {
    borderRadius: 16,
    marginBottom: 30,
  },
  progressContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  label: {
    color: '#ccc',
    marginBottom: 10,
    fontSize: 16,
  },
  suggestionBox: {
    backgroundColor: '#1e1e1e',
    padding: 15,
    borderRadius: 10,
    marginBottom: 30,
  },
  suggestionTitle: {
    color: '#1E90FF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  suggestionText: {
    color: '#ccc',
    fontSize: 14,
    marginBottom: 5,
  },
});
