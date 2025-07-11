import React, { useState, useEffect, useRef,useContext } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Keyboard,
  TouchableWithoutFeedback,
} from 'react-native';
import { Video } from 'expo-av';
import { FontAwesome5 } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';
import { saveWorkoutLog } from '../api/auth';
import { FitnessContext } from '../context/FitnessContext';

const convertToEmbedUrl = (url) => {
  if (url.includes('youtube.com')) {
    const videoId = url.split('v=')[1]?.split('&')[0];
    return `https://www.youtube.com/embed/${videoId}`;
  } else if (url.includes('youtu.be')) {
    const videoId = url.split('youtu.be/')[1];
    return `https://www.youtube.com/embed/${videoId}`;
  }
  return url;
};

const LogWorkoutScreen = ({ route, navigation }) => {
  const { plan, exercise, videoUrl } = route.params;
  const [date, setDate] = useState('');
  const [duration, setDuration] = useState('');
  const [notes, setNotes] = useState('');
  const { refreshCount,setRefreshCount } = useContext(FitnessContext); // 👈 Watch for refresh trigger

  const [isRunning, setIsRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    setDate(today);
  }, []);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning]);

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}m ${s}s`;
  };

  const handleStop = () => {
    setIsRunning(false);
    setDuration(formatTime(seconds));
  };

  const handleReset = () => {
    setIsRunning(false);
    setSeconds(0);
    setDuration('');
  };

  const onSave = async () => {
    if (!date || !duration) {
      Alert.alert('Please track your workout using the stopwatch');
      return;
    }

    const log = {
      plan_id: plan.id,
      exercise_name: exercise.name,
      icon: exercise.icon,
      date,
      duration,
      notes,
    };

    try {
      await saveWorkoutLog(log);
	  setRefreshCount(refreshCount+1);
      Alert.alert('Workout saved!');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.titleRow}>
            <FontAwesome5 name={plan.icon} size={20} color="#1E90FF" style={styles.icon} />
            <Text style={styles.title}>{plan.title}</Text>
          </View>

          <View style={styles.titleRow}>
            <FontAwesome5 name={exercise.icon} size={18} color="#4caf50" style={styles.icon} />
            <Text style={styles.exerciseTitle}>{exercise.name}</Text>
          </View>

          {videoUrl ? (
            videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be') ? (
              <WebView
                style={styles.video}
                javaScriptEnabled={true}
                domStorageEnabled={true}
                source={{ uri: convertToEmbedUrl(videoUrl) }}
              />
            ) : (
              <Video
                source={{ uri: videoUrl }}
                rate={1.0}
                volume={1.0}
                isMuted={false}
                resizeMode="cover"
                useNativeControls
                style={styles.video}
              />
            )
          ) : (
            <Text style={{ color: '#ccc', marginBottom: 20 }}>
              No video available for this exercise.
            </Text>
          )}

          <View style={styles.sectionHeader}>
            <FontAwesome5 name="stopwatch" size={20} color="#1E90FF" />
            <Text style={styles.label}>Stopwatch</Text>
          </View>

          <Text style={styles.timeDisplay}>{formatTime(seconds)}</Text>
          <View style={styles.timerButtons}>
            {!isRunning ? (
              <TouchableOpacity
                style={[styles.timerBtn, { backgroundColor: '#1E90FF' }]}
                onPress={() => setIsRunning(true)}
              >
                <FontAwesome5 name="play" size={20} color="#fff" />
                <Text style={styles.timerText}>Start</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.timerBtn, { backgroundColor: '#f39c12' }]}
                onPress={handleStop}
              >
                <FontAwesome5 name="pause" size={20} color="#fff" />
                <Text style={styles.timerText}>Stop</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.timerBtn, { backgroundColor: '#c0392b' }]}
              onPress={handleReset}
            >
              <FontAwesome5 name="stop" size={20} color="#fff" />
              <Text style={styles.timerText}>Reset</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.sectionHeader}>
            <FontAwesome5 name="sticky-note" size={20} color="#1E90FF" />
            <Text style={styles.label}>Notes</Text>
          </View>

          <TextInput
            style={[styles.input, { height: 80 }]}
            value={notes}
            onChangeText={setNotes}
            placeholder="How did it go?"
            multiline
            placeholderTextColor="#888"
          />

          <TouchableOpacity style={styles.saveButton} onPress={onSave}>
            <FontAwesome5 name="save" size={20} color="#fff" />
            <Text style={styles.saveButtonText}> Save Workout</Text>
          </TouchableOpacity>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#121212',
    flexGrow: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    gap: 8,
    marginTop: 25,
  },
  icon: {
    marginRight: 8,
  },
  title: {
    fontSize: 22,
    color: '#1E90FF',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  exerciseTitle: {
    fontSize: 20,
    color: '#4caf50',
    fontWeight: '600',
    textAlign: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    gap: 8,
  },
  label: {
    color: '#ccc',
    fontSize: 16,
    fontWeight: '600',
  },
  video: {
    width: '100%',
    height: 200,
    marginBottom: 20,
    borderRadius: 10,
  },
  timeDisplay: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
    marginVertical: 10,
    textAlign: 'center',
    letterSpacing: 1.5,
  },
  timerButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  timerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 22,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 5,
  },
  timerText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  input: {
    backgroundColor: '#1e1e1e',
    borderRadius: 8,
    color: '#fff',
    padding: 12,
    marginBottom: 30,
    textAlignVertical: 'top',
    fontSize: 16,
  },
  saveButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    backgroundColor: '#1E90FF',
    paddingVertical: 14,
    borderRadius: 10,
    shadowColor: '#1E90FF',
    shadowOpacity: 0.7,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 12,
    elevation: 10,
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 18,
  },
});

export default LogWorkoutScreen;
