import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@user_workout_history';

export const getWorkoutHistory = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error('Error reading workout history:', e);
    return [];
  }
};

export const saveWorkoutHistory = async (history) => {
  try {
    const jsonValue = JSON.stringify(history);
    await AsyncStorage.setItem(STORAGE_KEY, jsonValue);
  } catch (e) {
    console.error('Error saving workout history:', e);
  }
};

export const deleteWorkoutHistoryItem = async (id) => {
  try {
    const data = await getWorkoutHistory();
    const filtered = data.filter(item => item.id !== id);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  } catch (e) {
    console.error('Error deleting workout history item:', e);
  }
};
