import React, { useEffect, useState,useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { fetchWorkoutHistory,deleteWorkoutHistoryItem } from '../api/auth';  // <-- new API call
import { FitnessContext } from '../context/FitnessContext';

const samplePlans = {
  1: { id: 1, title: 'Full Body Blast', icon: 'dumbbell' },
  2: { id: 2, title: 'HIIT Burn', icon: 'bolt' },
  3: { id: 3, title: 'Cardio Boost', icon: 'heartbeat' },
  4: { id: 4, title: 'Leg Power', icon: 'running' },
  5: { id: 5, title: 'Cycle Sweat', icon: 'bicycle' },
};

const WorkoutHistoryScreen = ({ navigation }) => {
  const [history, setHistory] = useState([]);
 const { refreshCount,setRefreshCount } = useContext(FitnessContext); // 👈 Watch for refresh trigger

const handleDelete = (id) => {
  Alert.alert(
    'Delete Workout',
    'Are you sure you want to delete this workout?',
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteWorkoutHistoryItem(id); // call to PHP backend
            const updatedHistory = await fetchWorkoutHistory(); // re-fetch after deletion
            setHistory(updatedHistory);
			setRefreshCount(refreshCount+1);
          } catch (error) {
            Alert.alert('Error', error.message || 'Failed to delete workout.');
          }
        },
      },
    ]
  );
};


  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await fetchWorkoutHistory();
        setHistory(data);
      } catch (error) {
        Alert.alert('Error', error.message);
      }
    };

    const unsubscribe = navigation.addListener('focus', fetchHistory);
    return unsubscribe;
  }, [navigation]);

  const renderItem = ({ item }) => {
    const plan = samplePlans[item.plan_id];  // Note: key name updated to match backend
    const planIcon = plan?.icon || 'question-circle';

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <TouchableOpacity
            style={{ flex: 1 }}
            onPress={() =>
              navigation.navigate('WorkoutDetail', {
                plan: {
                  icon: planIcon,
                  id: item.plan_id,
                  title: plan?.title || 'Unknown',
                },
                fromHistory: true,
                historyItem: item,
              })
            }
          >
            <View style={styles.titleRow}>
              <FontAwesome5
                name={planIcon}
                size={20}
                color="#1E90FF"
                style={styles.icon}
              />
              <Text style={styles.planTitle}>
                {plan?.title || 'Unknown Workout'}
              </Text>
            </View>
            <View style={styles.titleRow}>
              <FontAwesome5
                name={item.icon}
                size={16}
                color="#4caf50"
                style={styles.icon}
              />
              <Text style={styles.exerciseName}>{item.exercise_name}</Text>
            </View>
            <Text style={styles.date}>{item.date}</Text>
            <Text style={styles.duration}>{item.duration}</Text>
            <Text numberOfLines={1} style={styles.notes}>
              {item.notes || 'No notes'}
            </Text>
          </TouchableOpacity>

          {/* Delete Icon */}
          <TouchableOpacity onPress={() => handleDelete(item.id)}>
            <FontAwesome5 name="trash" size={18} color="#ccc" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Workout History</Text>
      {history.length === 0 ? (
        <Text style={styles.noHistoryText}>No workout history yet.</Text>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 40 }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', padding: 20 },
  header: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    marginTop: 30,
  },
  noHistoryText: { color: '#aaa', fontSize: 18, textAlign: 'center', marginTop: 50 },
  card: {
    backgroundColor: '#1e1e1e',
    padding: 16,
    borderRadius: 10,
    marginBottom: 15,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  titleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  icon: { marginRight: 8 },
  planTitle: { color: '#1E90FF', fontWeight: 'bold', fontSize: 18 },
  exerciseName: { color: '#4caf50', fontSize: 16, fontWeight: '600' },
  date: { color: '#aaa', fontSize: 14, marginBottom: 3 },
  duration: { color: '#ddd', fontSize: 14, marginBottom: 5 },
  notes: { color: '#ccc', fontSize: 14 },
});

export default WorkoutHistoryScreen;
