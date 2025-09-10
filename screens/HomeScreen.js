import React, { useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  Alert,
  Platform,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView as RNScrollView,
} from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { LineChart, BarChart } from 'react-native-chart-kit';
import * as Progress from 'react-native-progress';
import AnalyticsScreen from './AnalyticsScreen';
import axios from 'axios';
import { getToken } from '../storage/secureStorage';
import { FitnessContext } from '../context/FitnessContext';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import Ionicons from 'react-native-vector-icons/Ionicons';

const screenWidth = Dimensions.get('window').width;
const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const months = Array.from({ length: 30 }, (_, i) => `Day ${i + 1}`);

export default function HomeScreen() {
  const { user } = useContext(AuthContext);
  const { refreshCount } = useContext(FitnessContext);

  const [steps, setSteps] = useState([]);
  const [waterIntake, setWaterIntake] = useState([]);
  const [caloriesRaw, setCaloriesRaw] = useState([]); // calories from API only

  const [viewMode, setViewMode] = useState('weekly'); // 'weekly' or 'monthly'
  const [chartType, setChartType] = useState('line'); // 'line' or 'bar'

  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [exportFormat, setExportFormat] = useState('csv'); // 'csv' or 'json'
  const [exportMethod, setExportMethod] = useState('share'); // 'share' or 'save'

  // Goals
  const STEPS_GOAL = 10000;
  const WATER_GOAL = 2; // liters per day
  const CALORIES_GOAL = 2500; // kcal per day

  // Calories burn per step (approximate)
  const CALORIES_PER_STEP = 0.045;

  useEffect(() => {
    fetchMetrics();
  }, [refreshCount, viewMode]);

  function sanitizeData(arr) {
    if (!Array.isArray(arr)) return [];
    return arr.map((v) => (typeof v === 'number' && isFinite(v) ? v : 0));
  }

  async function fetchMetrics() {
    try {
      const token = await getToken();

      const now = new Date();
      let startDate;
      let daysCount;

      if (viewMode === 'weekly') {
        const day = now.getDay();
        const diff = now.getDate() - day + (day === 0 ? -6 : 1);
        startDate = new Date(now.setDate(diff));
        daysCount = 7;
      } else {
        startDate = new Date(now);
        startDate.setDate(startDate.getDate() - 29);
        daysCount = 30;
      }

      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + daysCount - 1);

      const res = await axios.get('https://galatticacloud.co.za/fitness/getMetrics.php', {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          start: startDate.toISOString().split('T')[0],
          end: endDate.toISOString().split('T')[0],
        },
      });

      const data = res.data.metrics || [];

      const stepsArray = Array(daysCount).fill(0);
      const waterArray = Array(daysCount).fill(0);
      const caloriesArrayRaw = Array(daysCount).fill(0);

      for (let i = 0; i < daysCount; i++) {
        const current = new Date(startDate);
        current.setDate(current.getDate() + i);
        const label = current.toISOString().split('T')[0];
        const record = data.find((item) => item.date === label);

        if (record) {
          stepsArray[i] = Number(record.steps) || 0;
          waterArray[i] = Number(record.waterIntake) || 0;
          caloriesArrayRaw[i] = Number(record.calories) || 0;
        }
      }

      setSteps(sanitizeData(stepsArray));
      setWaterIntake(sanitizeData(waterArray));
      setCaloriesRaw(sanitizeData(caloriesArrayRaw));
    } catch (error) {
      console.error('Failed to load metrics from API:', error);
      Alert.alert('Error', 'Failed to load fitness metrics.');
      setSteps([]);
      setWaterIntake([]);
      setCaloriesRaw([]);
    }
  }

  // Combine calories with steps * calories per step
  const calories = caloriesRaw.map((cal, i) => cal + (steps[i] || 0) * CALORIES_PER_STEP);

  const todayIndex =
    viewMode === 'weekly'
      ? new Date().getDay() - 1 >= 0
        ? new Date().getDay() - 1
        : 6
      : steps.length - 1;

  const stepsToday = steps[todayIndex] || 0;
  const caloriesToday = calories[todayIndex] || 0;
  const waterToday = waterIntake[todayIndex] || 0;

  const daysCount = viewMode === 'weekly' ? 7 : 30;
  const totalSteps = steps.reduce((a, b) => a + b, 0);
  const totalWater = waterIntake.reduce((a, b) => a + b, 0);
  const totalCalories = calories.reduce((a, b) => a + b, 0);

  const clamp = (num) => Math.min(Math.max(num, 0), 1);
  const stepProgress = clamp(stepsToday / STEPS_GOAL);
  const waterProgress = clamp(totalWater / (WATER_GOAL * daysCount));
  const caloriesProgress = clamp(totalCalories / (CALORIES_GOAL * daysCount));

  const monthlyLabelsFiltered = months.filter((_, i) => i % 5 === 0);
  const stepsMonthlyFiltered = steps.filter((_, i) => i % 5 === 0);
  const caloriesMonthlyFiltered = calories.filter((_, i) => i % 5 === 0);

  // Export helpers
  function generateCSV() {
    let csv = 'Date,Steps,Water Intake (L),Calories\n';

    const now = new Date();
    let startDate;
    if (viewMode === 'weekly') {
      const day = now.getDay();
      const diff = now.getDate() - day + (day === 0 ? -6 : 1);
      startDate = new Date(now.setDate(diff));
    } else {
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 29);
    }
    startDate.setHours(0, 0, 0, 0);

    for (let i = 0; i < daysCount; i++) {
      const d = new Date(startDate);
      d.setDate(d.getDate() + i);
      const dateLabel = d.toISOString().split('T')[0];
      csv += `${dateLabel},${steps[i] || 0},${waterIntake[i] || 0},${calories[i].toFixed(2) || 0}\n`;
    }
    return csv;
  }

  function generateJSON() {
    const now = new Date();
    let startDate;
    if (viewMode === 'weekly') {
      const day = now.getDay();
      const diff = now.getDate() - day + (day === 0 ? -6 : 1);
      startDate = new Date(now.setDate(diff));
    } else {
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 29);
    }
    startDate.setHours(0, 0, 0, 0);

    const arr = [];
    for (let i = 0; i < daysCount; i++) {
      const d = new Date(startDate);
      d.setDate(d.getDate() + i);
      const dateLabel = d.toISOString().split('T')[0];
      arr.push({
        date: dateLabel,
        steps: steps[i] || 0,
        waterIntake: waterIntake[i] || 0,
        calories: Number(calories[i].toFixed(2)) || 0,
      });
    }
    return JSON.stringify(arr, null, 2);
  }

  async function handleExport() {
    let content = '';
    let fileExt = '';
    if (exportFormat === 'csv') {
      content = generateCSV();
      fileExt = 'csv';
    } else {
      content = generateJSON();
      fileExt = 'json';
    }

    const filename = `fitness_data_${viewMode}.${fileExt}`;
    const fileUri = `${FileSystem.cacheDirectory}${filename}`;

    try {
      await FileSystem.writeAsStringAsync(fileUri, content, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      if (exportMethod === 'share') {
        if (Platform.OS === 'web') {
          Alert.alert('Export not supported on web');
          return;
        }
        const available = await Sharing.isAvailableAsync();
        if (!available) {
          Alert.alert('Sharing is not available on this device');
          return;
        }
        await Sharing.shareAsync(fileUri);
      } else {
        Alert.alert('File saved', `File saved to cache:\n${fileUri}`);
      }
    } catch (err) {
      console.error('Export failed', err);
      Alert.alert('Export failed', err.message);
    }
    setExportModalVisible(false);
  }

  const toolbarButtons = [
    {
      key: 'weekly',
      label: 'Weekly',
      icon: 'calendar-outline',
      active: viewMode === 'weekly',
      onPress: () => setViewMode('weekly'),
    },
    {
      key: 'monthly',
      label: 'Monthly',
      icon: 'calendar-number-outline',
      active: viewMode === 'monthly',
      onPress: () => setViewMode('monthly'),
    },
    {
      key: 'line',
      label: 'Line Chart',
      icon: 'trending-up',
      active: chartType === 'line',
      onPress: () => setChartType('line'),
    },
    {
      key: 'bar',
      label: 'Bar Chart',
      icon: 'bar-chart',
      active: chartType === 'bar',
      onPress: () => setChartType('bar'),
    },
    {
      key: 'export',
      label: 'Export',
      icon: 'download-outline',
      active: false,
      onPress: () => setExportModalVisible(true),
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        {/* Toolbar */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.toolbarContainer}
        >
          {toolbarButtons.map((btn) => (
            <TouchableOpacity
              key={btn.key}
              style={[styles.toolbarButton, btn.active && styles.toolbarButtonActive]}
              onPress={btn.onPress}
              activeOpacity={0.7}
            >
              <Ionicons
                name={btn.icon}
                size={20}
                color={btn.active ? '#fff' : '#aaa'}
                style={{ marginBottom: 4 }}
              />
              <Text style={[styles.toolbarButtonText, btn.active && styles.toolbarButtonTextActive]}>
                {btn.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Steps Chart */}
        <Text style={styles.sectionTitle}>{viewMode.charAt(0).toUpperCase() + viewMode.slice(1)} Steps</Text>
        {viewMode === 'monthly' ? (
          <RNScrollView horizontal showsHorizontalScrollIndicator={false}>
            {chartType === 'line' ? (
              <LineChart
                data={{ labels: months.filter((_, i) => i % 5 === 0), datasets: [{ data: steps.filter((_, i) => i % 5 === 0) }] }}
                width={screenWidth * 2}
                height={220}
                chartConfig={chartConfig}
                style={styles.chart}
                withInnerLines={false}
              />
            ) : (
              <BarChart
                data={{ labels: months.filter((_, i) => i % 5 === 0), datasets: [{ data: steps.filter((_, i) => i % 5 === 0) }] }}
                width={screenWidth * 2}
                height={220}
                chartConfig={chartConfig}
                style={styles.chart}
                fromZero
                showValuesOnTopOfBars
              />
            )}
          </RNScrollView>
        ) : chartType === 'line' ? (
          <LineChart
            data={{ labels: weekdays, datasets: [{ data: steps }] }}
            width={screenWidth - 40}
            height={220}
            chartConfig={chartConfig}
            style={styles.chart}
            withInnerLines={false}
          />
        ) : (
          <BarChart
            data={{ labels: weekdays, datasets: [{ data: steps }] }}
            width={screenWidth - 40}
            height={220}
            chartConfig={chartConfig}
            style={styles.chart}
            fromZero
            showValuesOnTopOfBars
          />
        )}

        {/* Calories Chart */}
        <Text style={styles.sectionTitle}>{viewMode.charAt(0).toUpperCase() + viewMode.slice(1)} Calories</Text>
        {viewMode === 'monthly' ? (
          <RNScrollView horizontal showsHorizontalScrollIndicator={false}>
            {chartType === 'line' ? (
              <LineChart
                data={{ labels: months.filter((_, i) => i % 5 === 0), datasets: [{ data: calories.filter((_, i) => i % 5 === 0) }] }}
                width={screenWidth * 2}
                height={220}
                chartConfig={{ ...chartConfig, backgroundGradientTo: '#FF6347' }}
                style={styles.chart}
                withInnerLines={false}
              />
            ) : (
              <BarChart
                data={{ labels: months.filter((_, i) => i % 5 === 0), datasets: [{ data: calories.filter((_, i) => i % 5 === 0) }] }}
                width={screenWidth * 2}
                height={220}
                chartConfig={{ ...chartConfig, backgroundGradientTo: '#FF6347' }}
                style={styles.chart}
                fromZero
                showValuesOnTopOfBars
              />
            )}
          </RNScrollView>
        ) : chartType === 'line' ? (
          <LineChart
            data={{ labels: weekdays, datasets: [{ data: calories }] }}
            width={screenWidth - 40}
            height={220}
            chartConfig={{ ...chartConfig, backgroundGradientTo: '#FF6347' }}
            style={styles.chart}
            withInnerLines={false}
          />
        ) : (
          <BarChart
            data={{ labels: weekdays, datasets: [{ data: calories }] }}
            width={screenWidth - 40}
            height={220}
            chartConfig={{ ...chartConfig, backgroundGradientTo: '#FF6347' }}
            style={styles.chart}
            fromZero
            showValuesOnTopOfBars
          />
        )}

        {/* Progress Sections */}
        <Text style={styles.sectionTitle}>Today's Steps Progress</Text>
        <View style={styles.progressContainer}>
          <Text style={styles.label}>
            Steps: {stepsToday} / {STEPS_GOAL}
          </Text>
          <Progress.Circle
            size={120}
            progress={stepProgress}
            showsText={true}
            color="#1E90FF"
            thickness={10}
            formatText={() => `${Math.round(stepProgress * 100)}%`}
          />
        </View>

        <Text style={styles.sectionTitle}>Water Intake This {viewMode === 'weekly' ? 'Week' : 'Month'}</Text>
        <Text style={styles.label}>
          {totalWater.toFixed(1)}L / {WATER_GOAL * daysCount}L
        </Text>
        <Progress.Bar
          progress={waterProgress}
          width={screenWidth - 60}
          color="#00BFFF"
          height={15}
          style={{ alignSelf: 'center', marginBottom: 30 }}
        />

        <Text style={styles.sectionTitle}>Calories Burned This {viewMode === 'weekly' ? 'Week' : 'Month'}</Text>
        <Text style={styles.label}>
          {totalCalories.toFixed(2)} / {CALORIES_GOAL * daysCount} kcal
        </Text>
        <Progress.Bar
          progress={caloriesProgress}
          width={screenWidth - 60}
          color="#FF6347"
          height={15}
          style={{ alignSelf: 'center', marginBottom: 30 }}
        />

        <View style={styles.suggestionBox}>
          <Text style={styles.suggestionTitle}>Suggestions</Text>
          <Text style={styles.suggestionText}>
            {stepsToday < STEPS_GOAL
              ? `You're ${STEPS_GOAL - stepsToday} steps behind today. Try a walk!`
              : 'Awesome job with your steps today!'}
          </Text>
          <Text style={styles.suggestionText}>
            {waterToday < WATER_GOAL
              ? `Drink ${(WATER_GOAL - waterToday).toFixed(1)}L more water today.`
              : 'Hydration goal met today!'}
          </Text>
          <Text style={styles.suggestionText}>
            {caloriesToday < CALORIES_GOAL
              ? `You've burned ${caloriesToday.toFixed(2)} kcal. Try to hit ${CALORIES_GOAL} kcal.`
              : 'You’ve hit your calorie goal for today!'}
          </Text>
        </View>

        <AnalyticsScreen />
      </ScrollView>

      {/* Export Options Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={exportModalVisible}
        onRequestClose={() => setExportModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalView}>
            <Text style={styles.modalTitle}>Choose Export Format</Text>
            <View style={styles.toggleContainer}>
              <TouchableOpacity
                style={[styles.toggleButton, exportFormat === 'csv' && styles.toggleButtonActive]}
                onPress={() => setExportFormat('csv')}
              >
                <Text style={[styles.toggleText, exportFormat === 'csv' && styles.toggleTextActive]}>CSV</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleButton, exportFormat === 'json' && styles.toggleButtonActive]}
                onPress={() => setExportFormat('json')}
              >
                <Text style={[styles.toggleText, exportFormat === 'json' && styles.toggleTextActive]}>JSON</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.modalTitle}>Choose Export Method</Text>
            <View style={styles.toggleContainer}>
              <TouchableOpacity
                style={[styles.toggleButton, exportMethod === 'share' && styles.toggleButtonActive]}
                onPress={() => setExportMethod('share')}
              >
                <Text style={[styles.toggleText, exportMethod === 'share' && styles.toggleTextActive]}>Share</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleButton, exportMethod === 'save' && styles.toggleButtonActive]}
                onPress={() => setExportMethod('save')}
              >
                <Text style={[styles.toggleText, exportMethod === 'save' && styles.toggleTextActive]}>Save to Device</Text>
              </TouchableOpacity>
            </View>

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 }}>
              <Pressable
                style={[styles.modalButton, { backgroundColor: '#999' }]}
                onPress={() => setExportModalVisible(false)}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.modalButton} onPress={handleExport}>
                <Text style={styles.modalButtonText}>Export</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const chartConfig = {
  backgroundColor: '#121212',
  backgroundGradientFrom: '#1E1E1E',
  backgroundGradientTo: '#1E90FF',
  color: (opacity = 1) => `rgba(255,255,255, ${opacity})`,
  labelColor: () => '#fff',
  decimalPlaces: 0,
  propsForDots: {
    r: '4',
    strokeWidth: '2',
    stroke: '#1E90FF',
  },
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  toolbarContainer: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 10,
    backgroundColor: '#1E1E1E',
  },
  toolbarButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginRight: 10,
    borderRadius: 8,
  },
  toolbarButtonActive: {
    backgroundColor: '#1E90FF',
  },
  toolbarButtonText: {
    color: '#aaa',
    fontSize: 12,
  },
  toolbarButtonTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 20,
    marginTop: 20,
  },
  chart: {
    marginVertical: 10,
    borderRadius: 16,
    alignSelf: 'center',
  },
  progressContainer: {
    alignItems: 'center',
    marginVertical: 15,
  },
  label: {
    color: '#ccc',
    fontSize: 16,
    marginBottom: 8,
    alignSelf: 'center',
  },
  suggestionBox: {
    marginHorizontal: 20,
    backgroundColor: '#333',
    borderRadius: 10,
    padding: 15,
    marginBottom: 30,
  },
  suggestionTitle: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 8,
    color: '#fff',
  },
  suggestionText: {
    fontSize: 14,
    marginBottom: 6,
    color: '#ccc',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(18,18,18,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalView: {
    backgroundColor: '#222',
    borderRadius: 10,
    padding: 20,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
  },
  toggleContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 10,
    marginHorizontal: 5,
    borderRadius: 8,
    backgroundColor: '#444',
    alignItems: 'center',
  },
  toggleButtonActive: {
    backgroundColor: '#1E90FF',
  },
  toggleText: {
    color: '#ccc',
    fontWeight: '600',
  },
  toggleTextActive: {
    color: '#fff',
  },
  modalButton: {
    flex: 1,
    backgroundColor: '#1E90FF',
    borderRadius: 8,
    paddingVertical: 12,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  modalButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
});
