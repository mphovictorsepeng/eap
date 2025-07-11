import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'authToken';

export const saveToken = async (token) => {
  try {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
  } catch (e) {
    console.error('Error saving token:', e);
  }
};

export const getToken = async () => {
  try {
    const token = await SecureStore.getItemAsync(TOKEN_KEY); // ✅ FIXED HERE
    return token;
  } catch (e) {
    console.error('Error retrieving token:', e);
    return null;
  }
};

export const removeToken = async () => {
  try {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  } catch (e) {
    console.error('Error removing token:', e);
  }
};
