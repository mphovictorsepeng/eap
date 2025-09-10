import React, { useEffect, useState, useContext } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Modal,
  Platform,
  Keyboard,
  ActivityIndicator,
} from 'react-native';
import AppleHealthKit from 'react-native-health';
import { LineChart } from 'react-native-chart-kit';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { FitnessContext } from '../context/FitnessContext';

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

const formatDateRange = (start, end) =>
  `${start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} – ${end.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })}`;

const FitnessScreen = () => {
  const navigation = useNavigation();
  const [history, setHistory] = useState([]);
  const [currentWeekOffset, setCurrentWeekOffset] = useState(0);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editType, setEditType] = useState('');
  const [form, setForm] = useState([]);
  const [loading, setLoading] = useState(false);
  const { setRefreshCount } = useContext(FitnessContext) || {};

  useEffect(() => {
    loadHistory();
  }, [currentWeekOffset]);

  const loadHistory = async () => {
    setLoading(true);

    const startDate = getStartOfWeek(currentWeekOffset);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 6);

    let weekly = weekdays.map((_, i) => {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);
      return { date: getDateLabel(date), steps: 0, waterIntake: 0 };
    });

    if (Platform.OS === 'ios') {
      const options = {
        permissions: {
          read: [AppleHealthKit.Constants.Permissions.Steps, AppleHealthKit.Constants.Permissions.DietaryWater],
        },
      };

      AppleHealthKit.initHealthKit(options, (err) => {
        if (err) {
          console.error('HealthKit init error:', err);
          setLoading(false);
          return;
        }

        AppleHealthKit.getDailyStepCountSamples(
          { startDate: startDate.toISOString(), endDate: endDate.toISOString() },
          (err, results) => {
            if (err) {
              console.error('Steps error:', err);
              setLoading(false);
              return;
            }

            weekly = weekly.map((entry) => {
              const match = results.find((r) => getDateLabel(new Date(r.startDate)) === entry.date);
              return { ...entry, steps: match?.value || 0 };
            });

            AppleHealthKit.getWaterIntake({ startDate: startDate.toISOString(), endDate: endDate.toISOString() }, (err, waterResults) => {
              if (!err && waterResults) {
                waterResults.forEach((entry) => {
                  const found = weekly.find((e) => e.date === getDateLabel(new Date(entry.startDate)));
                  if (found) found.waterIntake += entry.value;
                });
              }
              setHistory(weekly);
              setLoading(false);
            });
          }
        );
      });
    }
  };

  const weeklyData = weekdays.map((_, i) => history[i] || { steps: 0, waterIntake: 0, date: getDateLabel(new Date(getStartOfWeek(currentWeekOffset))) });

  const openEditModal = (type) => {
    setEditType(type);
    setForm(weeklyData.map((item) => ({ date: item.date, value: type === 'steps' ? String(item.steps) : String(item.waterIntake) })));
    setEditModalVisible(true);
  };

  const handleModalSave = () => {
    Keyboard.dismiss();
    const updatedHistory = history.map((item, i) => {
      const editedValue = parseFloat(form[i].value) || 0;
      return {
        ...item,
        steps: editType === 'steps' ? editedValue : item.steps,
        waterIntake: editType === 'waterIntake' ? editedValue : item.waterIntake,
      };
    });
    setHistory(updatedHistory);
    setEditModalVisible(false);
  };

  const totalSteps = weeklyData.reduce((sum, d) => sum + d.steps, 0);
  const totalWater = weeklyData.reduce((sum, d) => sum + d.waterIntake, 0);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#1E90FF" />
          </TouchableOpacity>
          <Text style={styles.title}>Health Data</Text>
          <Ionicons name="arrow-back" size={24} color="transparent" />
        </View>

        <View style={styles.navRow}>
          <TouchableOpacity onPress={() => setCurrentWeekOffset(currentWeekOffset - 1)}>
            <Ionicons name="chevron-back-circle-outline" size={28} color="#1E90FF" />
          </TouchableOpacity>
          <Text style={styles.weekLabel}>{formatDateRange(new Date(weeklyData[0]?.date), new Date(weeklyData[6]?.date))}</Text>
          <TouchableOpacity onPress={() => setCurrentWeekOffset(currentWeekOffset + 1)}>
            <Ionicons name="chevron-forward-circle-outline" size={28} color="#1E90FF" />
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator color="#1E90FF" size="large" />
        ) : (
          <>
            <View style={styles.chartHeader}>
              <Text style={styles.chartLabel}>Steps</Text>
              <TouchableOpacity onPress={() => openEditModal('steps')}>
                <Ionicons name="create-outline" size={22} color="#1E90FF" />
              </TouchableOpacity>
            </View>
            <Text style={styles.totalText}>Total: {totalSteps} steps</Text>
            <LineChart
              data={{ labels: weekdays, datasets: [{ data: weeklyData.map((d) => d.steps) }] }}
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
            <Text style={styles.totalText}>Total: {totalWater.toFixed(1)} L</Text>
            <LineChart
              data={{ labels: weekdays, datasets: [{ data: weeklyData.map((d) => d.waterIntake) }] }}
              width={screenWidth - 30}
              height={200}
              chartConfig={chartStyle}
              bezier
              style={styles.chart}
            />
          </>
        )}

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
                      updated[i].value = v.replace(/[^0-9.]/g, '');
                      setForm(updated);
                    }}
                    keyboardType="numeric"
                    autoFocus={i === 0}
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
    </SafeAreaView>
  );
};

const chartStyle = {
  backgroundGradientFrom: '#2a2a2a',
  backgroundGradientTo: '#2a2a2a',
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(30,144,255,${opacity})`,
  labelColor: () => '#ccc',
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#121212' },
  container: { backgroundColor: '#121212', flex: 1, paddingHorizontal: 15 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, paddingHorizontal: 5 },
  backBtn: { width: 30, alignItems: 'flex-start' },
  title: { color: '#fff', fontSize: 20, fontWeight: 'bold', textAlign: 'center', flex: 1 },
  navRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20, marginTop: 20, alignItems: 'center' },
  weekLabel: { color: '#fff', fontSize: 16 },
  chartLabel: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  chart: { marginBottom: 20, borderRadius: 12 },
  totalText: { color: '#ccc', textAlign: 'center', marginBottom: 5 },
  chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' },
  modalContainer: { backgroundColor: '#1e1e1e', padding: 20, borderRadius: 10, width: '90%' },
  modalTitle: { color: '#1E90FF', fontSize: 18, fontWeight: 'bold', marginBottom: 10, textAlign: 'center' },
  modalInputRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, justifyContent: 'space-between' },
  modalLabel: { color: '#fff', width: 60 },
  input: { backgroundColor: '#2a2a2a', color: '#fff', padding: 8, borderRadius: 6, flex: 1, marginLeft: 10 },
  saveBtn: { backgroundColor: '#1E90FF', padding: 10, borderRadius: 6, alignItems: 'center', marginTop: 10 },
  saveBtnText: { color: '#fff', fontWeight: 'bold' },
});

export default FitnessScreen;
