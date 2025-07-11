// FitnessWeeklyScreen.js
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Modal,
} from 'react-native';
import { useContext } from 'react';
import { FitnessContext } from '../context/FitnessContext';
import { LineChart } from 'react-native-chart-kit';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { getToken } from '../storage/secureStorage';

const screenWidth = Dimensions.get('window').width;
const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const getStartOfWeek = (offset = 0) => {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1) + offset * 7;
  const monday = new Date(now.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday;
};

const getDateLabel = (date) => date.toISOString().split('T')[0];

const saveMetricsToAPI = async (metricsArray) => {
  try {
    const token = await getToken();
    const response = await axios.post(
      'https://galatticacloud.co.za/fitness/saveMetrics.php',
      { metrics: metricsArray },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data.success;
  } catch (error) {
    console.error('Failed to save metrics to API:', error);
    return false;
  }
};

const FitnessScreen = () => {
  const [history, setHistory] = useState([]);

  const [currentWeekOffset, setCurrentWeekOffset] = useState(0);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editType, setEditType] = useState('');
  const [form, setForm] = useState([]);
  const { setRefreshCount } = useContext(FitnessContext);

  useEffect(() => {
    loadHistory();
  }, [currentWeekOffset]);

  const loadHistory = async () => {
    try {
      const token = await getToken();
      const startDate = getDateLabel(getStartOfWeek(currentWeekOffset));
      const endDate = getDateLabel(new Date(new Date(startDate).getTime() + 6 * 24 * 60 * 60 * 1000));

      const response = await axios.get('https://galatticacloud.co.za/fitness/getMetrics.php', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          start: startDate,
          end: endDate,
        },
      });

      if (response.data.success) {
        setHistory(response.data.metrics);
      } else {
        console.warn('Failed to load data:', response.data.message);
      }
    } catch (error) {
      console.error('Error fetching metrics:', error);
    }
  };

  const startOfWeek = getStartOfWeek(currentWeekOffset);

  const weekDates = Array(7).fill(0).map((_, i) => {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    return d;
  });

  const weeklyData = weekDates.map((date) => {
    const entry = history.find(item => getDateLabel(new Date(item.date)) === getDateLabel(date));
    return {
      date: getDateLabel(date),
      steps: entry?.steps || 0,
      waterIntake: entry?.waterIntake || 0,
    };
  });

  const openEditModal = (type) => {
    setEditType(type);
    setForm(weeklyData.map((item) => ({
      date: item.date,
      value: type === 'steps' ? String(item.steps) : String(item.waterIntake),
    })));
    setEditModalVisible(true);
  };

  const handleModalSave = async () => {
    const weekMetrics = form.map((entry) => {
      const value = Number(entry.value);
      const existing = history.find(item => getDateLabel(new Date(item.date)) === entry.date);

      return {
        date: entry.date,
        steps: editType === 'steps' ? value : (existing?.steps || 0),
        waterIntake: editType === 'waterIntake' ? value : (existing?.waterIntake || 0),
      };
    });

    const saved = await saveMetricsToAPI(weekMetrics);
    if (saved) {
		setRefreshCount(prev => prev + 1);
      await loadHistory(); // refresh server data
      setEditModalVisible(false);
    } else {
      alert('Warning: Could not sync with the server.');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Health Data</Text>

      <View style={styles.navRow}>
  <TouchableOpacity onPress={() => setCurrentWeekOffset(currentWeekOffset - 1)}>
    <Ionicons name="chevron-back-circle-outline" size={28} color="#1E90FF" />
  </TouchableOpacity>

  <Text style={styles.weekLabel}>Week of {getDateLabel(weekDates[0])}</Text>

  <TouchableOpacity onPress={() => setCurrentWeekOffset(currentWeekOffset + 1)}>
    <Ionicons name="chevron-forward-circle-outline" size={28} color="#1E90FF" />
  </TouchableOpacity>
</View>


      <View style={styles.chartHeader}>
        <Text style={styles.chartLabel}>Steps</Text>
        <TouchableOpacity onPress={() => openEditModal('steps')}>
          <Ionicons name="create-outline" size={22} color="#1E90FF" />
        </TouchableOpacity>
      </View>
      <LineChart
        data={{ labels: weekdays, datasets: [{ data: weeklyData.map(d => d.steps) }] }}
        width={screenWidth - 30}
        height={200}
        chartConfig={chartStyle}
        bezier
        style={styles.chart}
      />

      <View style={styles.chartHeader}>
        <Text style={styles.chartLabel}>Water Intake (L)</Text>
        <TouchableOpacity onPress={() => openEditModal('waterIntake')}>
          <Ionicons name="create-outline" size={22} color="#1E90FF" />
        </TouchableOpacity>
      </View>
      <LineChart
        data={{ labels: weekdays, datasets: [{ data: weeklyData.map(d => d.waterIntake) }] }}
        width={screenWidth - 30}
        height={200}
        chartConfig={chartStyle}
        bezier
        style={styles.chart}
      />

      <Modal visible={editModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Edit {editType === 'steps' ? 'Steps' : 'Water Intake'}</Text>
            {form.map((entry, i) => (
              <View key={entry.date} style={styles.modalInputRow}>
                <Text style={styles.modalLabel}>{weekdays[i]}:</Text>
                <TextInput
                  value={entry.value}
                  onChangeText={(v) => {
                    const updated = [...form];
                    updated[i].value = v;
                    setForm(updated);
                  }}
                  keyboardType="numeric"
                  style={styles.input}
                />
              </View>
            ))}
            <TouchableOpacity onPress={handleModalSave} style={styles.saveBtn}>
              <Text style={styles.saveBtnText}>Save</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setEditModalVisible(false)}>
              <Text style={{ color: '#888', marginTop: 10, textAlign: 'center' }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const chartStyle = {
  backgroundGradientFrom: '#1E90FF',
  backgroundGradientTo: '#1E90FF',
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(255,255,255,${opacity})`,
  labelColor: () => '#fff',
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#121212',
    flex: 1,
    padding: 15,
  },
  title: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  navRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
	marginTop:20
  },
  navBtn: {
    color: '#1E90FF',
  },
  weekLabel: {
    color: '#fff',
  },
  chartLabel: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  chart: {
    marginBottom: 20,
    borderRadius: 12,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#1e1e1e',
    padding: 20,
    borderRadius: 10,
    width: '90%',
  },
  modalTitle: {
    color: '#1E90FF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  modalInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    justifyContent: 'space-between',
  },
  modalLabel: {
    color: '#fff',
    width: 60,
  },
  input: {
    backgroundColor: '#2a2a2a',
    color: '#fff',
    padding: 8,
    borderRadius: 6,
    flex: 1,
    marginLeft: 10,
  },
  saveBtn: {
    backgroundColor: '#1E90FF',
    padding: 10,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 10,
  },
  saveBtnText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default FitnessScreen;
