import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@user_workout_history';

/**
 * Loads workout history from local storage.
 */
export const getWorkoutHistory = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error('Error reading workout history:', e);
    return [];
  }
};

/**
 * Saves workout history to local storage.
 * Accepts an array of objects with at least a 'date' field.
 */
export const saveWorkoutHistory = async (newEntries) => {
  try {
    const existing = await getWorkoutHistory();
    const merged = mergeEntriesByDate(existing, newEntries);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  } catch (e) {
    console.error('Error saving workout history:', e);
  }
};

/**
 * Deletes a specific workout history item by ID.
 */
export const deleteWorkoutHistoryItem = async (id) => {
  try {
    const data = await getWorkoutHistory();
    const filtered = data.filter(item => item.id !== id);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  } catch (e) {
    console.error('Error deleting workout history item:', e);
  }
};

/**
 * Merge new entries with existing ones by date, updating fields without duplication.
 */
const mergeEntriesByDate = (existing, updates) => {
  const map = {};

  for (const entry of existing) {
    map[entry.date] = { ...entry };
  }

  for (const entry of updates) {
    const existingEntry = map[entry.date] || { id: Date.now().toString(), date: entry.date };
    map[entry.date] = { ...existingEntry, ...entry };
  }

  return Object.values(map);
};
