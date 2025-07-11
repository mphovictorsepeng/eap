import React, { useEffect, useState,useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  ActivityIndicator,
  useColorScheme,
} from 'react-native';
import Svg, { Polyline, Line, Text as SvgText } from 'react-native-svg';
import { getWorkoutHistory } from './storageHelpers';
import {fetchWorkoutHistory} from "../api/auth";
import { FitnessContext } from '../context/FitnessContext';

const SCREEN_WIDTH = Dimensions.get('window').width;
const CHART_HEIGHT = 150;

// Utility: Convert "30s15m" → 15.5 minutes
const parseDuration = (str) => {
  if (!str || typeof str !== 'string') return 0;

  const secondsMatch = str.match(/(\d+)s/);
  const minutesMatch = str.match(/(\d+)m/);

  const seconds = secondsMatch ? parseInt(secondsMatch[1]) : 0;
  const minutes = minutesMatch ? parseInt(minutesMatch[1]) : 0;

  return minutes + seconds / 60;
};

const AnalyticsScreen = () => {
  const [workoutData, setWorkoutData] = useState([]);
  const [loading, setLoading] = useState(true);
  //const scheme = useColorScheme();
   const { refreshCount } = useContext(FitnessContext); // 👈 Watch for refresh trigger

  const darkMode = 'dark';

  useEffect(() => {
    loadData();
  }, [refreshCount]);

const loadData = async () => {
  try {
    const data = await fetchWorkoutHistory();
    setWorkoutData(data);
  } catch (err) {
    console.error('Error loading workout data:', err);
  } finally {
    setLoading(false);
  }
};

  const totalWorkouts = workoutData.length;
  const totalTime = workoutData.reduce((sum, item) => sum + parseDuration(item.duration), 0);
  const estimatedCalories = Math.round(totalTime * 5);

  const durations = workoutData.map(item => parseDuration(item.duration));
  const maxDuration = Math.max(...durations, 30);
  const chartWidth = SCREEN_WIDTH - 30;
  const stepX = chartWidth / (durations.length - 1 || 1);
  const stepY = CHART_HEIGHT / maxDuration;

  const points = durations
    .map((value, index) => `${index * stepX},${CHART_HEIGHT - value * stepY}`)
    .join(' ');

  const yTicks = 5;
  const yLabels = Array.from({ length: yTicks + 1 }, (_, i) =>
    Math.round((maxDuration / yTicks) * i)
  ).reverse();

  return (
    <ScrollView style={[styles.container, { backgroundColor: darkMode ? '#121212' : '#fff' }]}>
      <Text style={[styles.title, { color: darkMode ? '#fff' : '#000' }]}>Workout Analytics</Text>

      {loading ? (
        <ActivityIndicator size="large" color={darkMode ? '#1E90FF' : '#007AFF'} />
      ) : (
        <>
          <View style={styles.statsContainer}>
            <View style={[styles.statBox, { backgroundColor: darkMode ? '#1e1e1e' : '#F0F4F8' }]}>
              <Text style={[styles.statLabel, { color: darkMode ? '#aaa' : '#555' }]}>Total Workouts</Text>
              <Text style={[styles.statValue, { color: darkMode ? '#fff' : '#000' }]}>{totalWorkouts}</Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: darkMode ? '#1e1e1e' : '#F0F4F8' }]}>
              <Text style={[styles.statLabel, { color: darkMode ? '#aaa' : '#555' }]}>Total Time</Text>
              <Text style={[styles.statValue, { color: darkMode ? '#fff' : '#000' }]}>{totalTime.toFixed(1)} mins</Text>
            </View>
          </View>

          <View style={[styles.statsContainer, { justifyContent: 'center' }]}>
            <View style={[styles.statBoxFull, { backgroundColor: darkMode ? '#1e1e1e' : '#F0F4F8' }]}>
              <Text style={[styles.statLabel, { color: darkMode ? '#aaa' : '#555' }]}>Estimated Calories</Text>
              <Text style={[styles.statValue, { color: darkMode ? '#fff' : '#000' }]}>{estimatedCalories} kcal</Text>
            </View>
          </View>

          <Text style={[styles.chartTitle, { color: darkMode ? '#fff' : '#000' }]}>Duration per Workout</Text>
          <View style={{ flexDirection: 'row' }}>
            {/* Y Axis labels */}
            <View style={{ width: 30 }}>
              {yLabels.map((val, i) => (
                <Text
                  key={i}
                  style={{
                    color: darkMode ? '#888' : '#555',
                    fontSize: 10,
                    height: CHART_HEIGHT / yTicks,
                    textAlign: 'right',
                  }}
                >
                  {val}
                </Text>
              ))}
            </View>

            {/* Chart */}
            <Svg height={CHART_HEIGHT + 20} width={chartWidth}>
              {/* Y Axis */}
              <Line
                x1="0"
                y1="0"
                x2="0"
                y2={CHART_HEIGHT}
                stroke={darkMode ? '#303030' : '#ccc'}
                strokeWidth="1"
              />

              {/* X Axis */}
              <Line
                x1="0"
                y1={CHART_HEIGHT}
                x2={chartWidth}
                y2={CHART_HEIGHT}
                stroke={darkMode ? '#303030' : '#ccc'}
                strokeWidth="1"
              />

              {/* Data Line */}
              <Polyline
                points={points}
                fill="none"
                stroke="#1E90FF"
                strokeWidth="2"
              />

              {/* X-axis workout # labels */}
              {durations.map((_, idx) => (
                <SvgText
                  key={idx}
                  x={idx * stepX}
                  y={CHART_HEIGHT + 12}
                  fontSize="10"
                  fill={darkMode ? '#aaa' : '#000'}
                  textAnchor="middle"
                >
                  {`#${idx + 1}`}
                </SvgText>
              ))}
            </Svg>
          </View>
        </>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 15,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statBox: {
    padding: 16,
    borderRadius: 10,
    width: '48%',
  },
  statBoxFull: {
    padding: 16,
    borderRadius: 10,
    width: '100%',
    maxWidth: 350,
  },
  statLabel: {
    fontSize: 14,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 4,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
    textAlign: 'center',
  },
});

export default AnalyticsScreen;
