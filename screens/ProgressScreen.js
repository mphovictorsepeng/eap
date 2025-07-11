import React from 'react';
import { View, Text, Dimensions, ScrollView, StyleSheet } from 'react-native';
import { ProgressChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width;

export default function ProgressScreen() {
  const progressData = {
    labels: ['Steps', 'Calories', 'Exercise'], // optional labels
    data: [0.75, 0.5, 0.9], // progress from 0 to 1
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Your Fitness Progress</Text>

      <ProgressChart
        data={progressData}
        width={screenWidth - 30}
        height={220}
        strokeWidth={16}
        radius={32}
        chartConfig={{
          backgroundGradientFrom: '#1E90FF',
          backgroundGradientTo: '#1E90FF',
          color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
          labelColor: () => '#fff',
          strokeLinecap: 'round',
        }}
        style={styles.chart}
      />

      <View style={styles.summary}>
        <Text style={styles.summaryText}>Steps: 75%</Text>
        <Text style={styles.summaryText}>Calories: 50%</Text>
        <Text style={styles.summaryText}>Exercise: 90%</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    paddingHorizontal: 15,
    paddingTop: 15,
  },
  title: {
    color: '#1E90FF',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
	paddingTop:20
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  summary: {
    marginTop: 30,
    paddingHorizontal: 20,
  },
  summaryText: {
    color: '#ccc',
    fontSize: 18,
    marginBottom: 10,
    textAlign: 'center',
  },
});
