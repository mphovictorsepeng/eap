import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import {
  faDumbbell,
  faRunning,
  faBolt,
  faHeartbeat,
  faBicycle,
  faArrowRight,
} from '@fortawesome/free-solid-svg-icons';
import { useNavigation } from '@react-navigation/native';
import { getPlans } from '../api/auth'; // adjust the path if necessary

const iconMap = {
  dumbbell: faDumbbell,
  bolt: faBolt,
  heartbeat: faHeartbeat,
  running: faRunning,
  bicycle: faBicycle,
};

const WorkoutPlansScreen = () => {
  const navigation = useNavigation();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const data = await getPlans();
      setPlans(data);
      setLoading(false);
    })();
  }, []);

  return (
   <SafeAreaView style={styles.safeArea}>
  <ScrollView contentContainerStyle={styles.container}>
    
    {/* Back Button */}
    <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
      <FontAwesomeIcon icon={faArrowRight} size={20} color="#1E90FF" style={{ transform: [{ rotate: '180deg' }] }} />
      <Text style={styles.backButtonText}>Back</Text>
    </TouchableOpacity>
  
        <Text style={styles.header}>Workout Plans</Text>

        <TouchableOpacity
          style={styles.historyButton}
          onPress={() => navigation.navigate('WorkoutHistory')}
        >
          <Text style={styles.historyButtonText}>View Workout History</Text>
        </TouchableOpacity>

        {loading ? (
          <ActivityIndicator size="large" color="#1E90FF" />
        ) : (
          plans.map((plan) => (
            <TouchableOpacity
              key={plan.id}
              style={styles.card}
              onPress={() => navigation.navigate('WorkoutDetail', { plan })}
            >
              <View style={styles.cardLeft}>
                <FontAwesomeIcon
                  icon={iconMap[plan.icon] || faDumbbell}
                  size={28}
                  color="#1E90FF"
                />
                <View style={styles.textContainer}>
                  <Text style={styles.cardTitle}>{plan.title}</Text>
                  <Text style={styles.cardDesc}>{plan.description}</Text>
                </View>
              </View>
              <FontAwesomeIcon icon={faArrowRight} size={20} color="#888" />
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#121212',
  },
  container: {
    padding: 20,
    backgroundColor: '#121212',
    flexGrow: 1,
  },
  header: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  historyButton: {
    backgroundColor: '#1E90FF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    alignSelf: 'center',
  },
  historyButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: '#1e1e1e',
    padding: 16,
    borderRadius: 10,
    marginBottom: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textContainer: {
    marginLeft: 15,
    flexShrink: 1,
  },
  cardTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  cardDesc: {
    color: '#aaa',
    fontSize: 14,
    marginTop: 2,
  },
  backButton: {
  flexDirection: 'row',
  alignItems: 'center',
  marginBottom: 15,
},
backButtonText: {
  color: '#1E90FF',
  fontSize: 16,
  marginLeft: 8,
  fontWeight: '600',
},

});

export default WorkoutPlansScreen;
