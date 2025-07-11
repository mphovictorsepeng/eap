import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import {
  faDumbbell, faBolt, faHeartbeat, faRunning, faBicycle,
  faClock, faSignal, faTools
} from '@fortawesome/free-solid-svg-icons';
import { getWorkoutDetail } from '../api/auth'; // Adjust path if needed

const iconMap = {
  dumbbell: faDumbbell,
  bolt: faBolt,
  heartbeat: faHeartbeat,
  running: faRunning,
  bicycle: faBicycle,
};

const WorkoutDetail = ({ route, navigation }) => {
  const { plan, fromHistory, historyItem } = route.params;
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  const fetchDetails = async () => {
    try {
      const data = await getWorkoutDetail(plan.id);
      //alert(JSON.stringify(data));
	  setDetails(data);
	  setLoading(false);
    } catch (err) {
      console.error('Failed to fetch workout details:', err.message);
    }
  };

  fetchDetails();
}, [plan.id]);


  return (
    <ScrollView contentContainerStyle={styles.container}>
      <FontAwesomeIcon
        icon={iconMap[plan.icon]}
        size={100}
        color="#1E90FF"
        style={styles.icon}
      />
      <Text style={styles.title}>{plan.title}</Text>
      {plan.description && <Text style={styles.description}>{plan.description}</Text>}

      {fromHistory && historyItem && (
        <View style={styles.historySection}>
          <Text style={styles.historyTitle}>Workout Date</Text>
          <Text style={styles.historyText}>{historyItem.date}</Text>
          <Text style={styles.historyTitle}>Notes</Text>
          <Text style={styles.historyText}>
            {historyItem.notes || 'No notes'}
          </Text>
        </View>
      )}

      {loading ? (
        <ActivityIndicator size="large" color="#1E90FF" />
      ) : (
        <>
          {/* Info Section */}
          <View style={styles.infoSection}>
            <View style={styles.infoRow}>
              <FontAwesomeIcon icon={faClock} size={24} color="#1E90FF" style={styles.infoIcon} />
              <View style={styles.infoTextWrapper}>
                <Text style={styles.infoTitle}>Duration</Text>
                <Text style={styles.infoText}>{details?.duration || 'N/A'}</Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <FontAwesomeIcon icon={faSignal} size={24} color="#1E90FF" style={styles.infoIcon} />
              <View style={styles.infoTextWrapper}>
                <Text style={styles.infoTitle}>Difficulty</Text>
                <Text style={styles.infoText}>{details?.difficulty || 'N/A'}</Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <FontAwesomeIcon icon={faTools} size={24} color="#1E90FF" style={styles.infoIcon} />
              <View style={styles.infoTextWrapper}>
                <Text style={styles.infoTitle}>Equipment</Text>
                <Text style={styles.infoText}>
                  {Array.isArray(details?.equipment)
                    ? details.equipment.join(', ')
                    : details?.equipment || 'N/A'}
                </Text>
              </View>
            </View>
          </View>

          {/* Exercises list */}
          <View style={styles.exercisesSection}>
            <Text style={styles.sectionTitle}>Exercises</Text>
            {details?.exercises?.length > 0 ? (
              details.exercises.map((ex, idx) => (
                <View key={idx} style={styles.exerciseCard}>
                  <Text style={styles.exerciseName}>{ex.name}</Text>
                  <Text style={styles.exerciseReps}>{ex.reps}</Text>
                  <TouchableOpacity
                    style={styles.startExerciseButton}
                    onPress={() =>
                      navigation.navigate('LogWorkout', {
                        plan,
                        exercise: ex,
                        videoUrl: ex.video_url || null,
                      })
                    }
                  >
                    <Text style={styles.startExerciseButtonText}>Start Exercise</Text>
                  </TouchableOpacity>
                </View>
              ))
            ) : (
              <Text style={styles.infoText}>No exercises available.</Text>
            )}
          </View>
        </>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: '#121212',
    flexGrow: 1,
    alignItems: 'center',
  },
  icon: {
    marginBottom: 18,
    marginTop: 25,
  },
  title: {
    color: '#fff',
    fontSize: 30,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  description: {
    color: '#aaa',
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
    maxWidth: 360,
  },
  historySection: {
    backgroundColor: '#222',
    padding: 20,
    borderRadius: 12,
    width: '100%',
    marginBottom: 24,
  },
  historyTitle: {
    color: '#1E90FF',
    fontWeight: '700',
    fontSize: 20,
    marginBottom: 6,
  },
  historyText: {
    color: '#ddd',
    fontSize: 16,
    marginBottom: 12,
  },
  infoSection: {
    width: '100%',
    marginBottom: 24,
  },
  infoRow: {
    flexDirection: 'row',
    backgroundColor: '#1e1e1e',
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: 'center',
  },
  infoIcon: {
    marginRight: 16,
  },
  infoTextWrapper: {
    flex: 1,
  },
  infoTitle: {
    color: '#1E90FF',
    fontWeight: '700',
    fontSize: 18,
    marginBottom: 4,
  },
  infoText: {
    color: '#ddd',
    fontSize: 16,
  },
  exercisesSection: {
    width: '100%',
  },
  sectionTitle: {
    color: '#1E90FF',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 14,
    textAlign: 'left',
  },
  exerciseCard: {
    backgroundColor: '#1e1e1e',
    borderRadius: 12,
    padding: 18,
    marginBottom: 16,
  },
  exerciseName: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 6,
  },
  exerciseReps: {
    color: '#bbb',
    fontSize: 16,
    marginBottom: 12,
  },
  startExerciseButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#1E90FF',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 10,
  },
  startExerciseButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default WorkoutDetail;
