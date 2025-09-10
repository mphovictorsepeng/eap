import axios from 'axios';
import { saveToken, deleteToken } from '../storage/secureStorage';
import { getToken } from '../storage/secureStorage'; // assuming you store token securely
import { BASE_URL } from './constants';



export const setAuthToken = (token) => {
  if (token) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete axios.defaults.headers.common['Authorization'];
  }
};

export const loginUser = async (email, password) => {
  try {
    const res = await axios.post(`${BASE_URL}/login.php`, { email, password });

    if (res.data.success) {
      const { user } = res.data;
      await saveToken(user.token);
      setAuthToken(user.token);
      const token=user.token;
      return { user, token };
    }

    return null;
  } catch (e) {
    console.error('Login error:', e);
    return null;
  }
};

export const registerUser = async (name,surname, email, password) => {
  try {
    const res = await axios.post(`${BASE_URL}/register.php`, { name,surname, email, password });
    return res.data;
  } catch (e) {
    console.error('Registration error:', e);
    return { success: false };
  }
}; 

export const getPlans = async () => {
  try {
    const token = await getToken();
    const res = await axios.get(`${BASE_URL}/getPlans.php`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data.plans || [];
  } catch (err) {
    console.error('Error fetching plans:', err);
    return [];
  }
};

export const deleteWorkoutHistoryItem = async (id) => {
  const token = await getToken();
  const response = await axios.post(`${BASE_URL}/deleteWorkoutHistory.php`, 
    { id }, 
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    }
  );
  return response.data;
};

export const fetchWorkoutHistory = async () => {
  const token = await getToken();

  const response = await axios.get(`${BASE_URL}/getWorkoutHistory.php`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (response.data.success) {
    return response.data.history; // Adjust based on your backend response structure
  } else {
    throw new Error(response.data.message || 'Failed to fetch workout history');
  }
};

export const saveWorkoutLog = async (log) => {
  const token = await getToken();
  const response = await axios.post(`${BASE_URL}/saveWorkoutLog.php`, log, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (response.data.success) {
    return true;
  } else {
    throw new Error(response.data.message || 'Failed to save workout log');
  }
};

export const getWorkoutDetail = async (planId) => {
  const token = await getToken();

  const response = await axios.get(`${BASE_URL}/getWorkoutDetail.php?plan_id=${planId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (response.status === 200) {
    return response.data; // Directly return the object with duration, exercises, etc.
  } else {
    throw new Error(response.data?.message || 'Failed to load workout details');
  }
};


const saveMetricsToAPI = async (metricsArray) => {
  try {
    const token = await getToken(); // secure token storage
    const response = await axios.post(
      `${BASE_URL}/saveMetrics.php`,
      { metrics: metricsArray },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data.success;
  } catch (err) {
    console.error('Error saving metrics:', err);
    return false;
  }
};



