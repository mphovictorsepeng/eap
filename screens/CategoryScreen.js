import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
  Image,
  Alert,
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';

export default function CategoryDetailsScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { category } = route.params || {};

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [previewPost, setPreviewPost] = useState(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetch('https://galatticacloud.co.za/gad7/get_questionnaires.php')
      .then((res) => res.json())
      .then((json) => {
        setData(json[category]);
      })
      .catch((err) => {
        console.error('Error fetching category data:', err);
      })
      .finally(() => {
        setLoading(false);
      });

    fetch(`https://galatticacloud.co.za/eapadmin/get_preview_post.php?category=${encodeURIComponent(category)}`)
      .then((res) => res.json())
      .then((json) => {
        setPreviewPost(json);
      })
      .catch((err) => {
        console.error('Error fetching preview post:', err);
      });
  }, [category]);

  const navigateToAssessment = (assessmentKey) => {
    navigation.navigate('UnifiedQuestionnaire', { questionnaire: assessmentKey });
  };

  const navigateToInfoFeed = () => {
    navigation.navigate('InfoFeed', { category });
  };

  const openSoftphoneInApp = () => {
    navigation.navigate('SoftphoneWebView');
  };

  const requestCall = async () => {
    try {
      setSending(true);
      const response = await fetch('https://galatticacloud.co.za/gad7/request_call.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `category=${encodeURIComponent(category)}`
      });

      setSending(false);
      if (response.ok) {
        Alert.alert('Success', 'Your request has been sent to a specialist.');
      } else {
        Alert.alert('Error', 'Failed to send request.');
      }
    } catch (err) {
      setSending(false);
      Alert.alert('Error', 'An error occurred while sending request.');
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ActivityIndicator size="large" color="#1E90FF" style={{ marginTop: 50 }} />
      </SafeAreaView>
    );
  }

  if (!data) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Text style={{ color: 'white', padding: 16 }}>No data found for this category.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Back Button */}
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <FontAwesome5 name="arrow-left" size={22} color="#ffffff" />
          <Text style={styles.heading}>{category.toUpperCase()}</Text>
        </TouchableOpacity>

        {/* Assessments */}
        <Text style={styles.sectionTitle}>Assessments</Text>
        {data.assessments?.map((a, index) => (
          <TouchableOpacity key={index} style={styles.option} onPress={() => navigateToAssessment(a)}>
            <FontAwesome5 name="clipboard-check" size={18} color="#1E90FF" />
            <Text style={styles.optionText}>{a}</Text>
          </TouchableOpacity>
        ))}

        {/* Info Center */}
        <Text style={styles.sectionTitle}>Info Center</Text>
        {previewPost && (
          <View style={styles.previewPostContainer}>
            {previewPost.image_url && (
              <Image source={{ uri: previewPost.image_url }} style={styles.previewImage} />
            )}
            <Text style={styles.previewPostTitle}>{previewPost.title}</Text>
            <Text style={styles.previewPostSnippet}>{previewPost.snippet}</Text>
            <TouchableOpacity onPress={navigateToInfoFeed} style={styles.readMoreBtn}>
              <Text style={styles.readMoreText}>Go to info centre</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Support Options */}
        <Text style={styles.sectionTitle}>Get Help</Text>

        <TouchableOpacity style={styles.option} onPress={() => navigation.navigate('Chat')}>
          <FontAwesome5 name="headset" size={18} color="#1E90FF" />
          <Text style={styles.optionText}>Chat with a Specialist</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.option} onPress={openSoftphoneInApp}>
          <FontAwesome5 name="phone-alt" size={18} color="#1E90FF" />
          <Text style={styles.optionText}>Call for help</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.option} onPress={requestCall} disabled={sending}>
          <FontAwesome5 name="envelope-open-text" size={18} color="#1E90FF" />
          <Text style={styles.optionText}>
            {sending ? 'Sending request...' : 'Request a call'}
          </Text>
        </TouchableOpacity>

        {/* === HERE: Add the Fitness Screen Link === */}
        <TouchableOpacity
          style={styles.option}
          onPress={() => navigation.navigate('FitnessScreen')}
        >
          <FontAwesome5 name="heartbeat" size={18} color="#1E90FF" />
          <Text style={styles.optionText}>View Fitness Data</Text>
        </TouchableOpacity>

        {/* Other conditional options */}
        {category.toLowerCase() === 'physical' && (
          <TouchableOpacity
            style={styles.option}
            onPress={() => navigation.navigate('WorkoutPlans')}
          >
            <FontAwesome5 name="dumbbell" size={18} color="#1E90FF" />
            <Text style={styles.optionText}>Workout Plans</Text>
          </TouchableOpacity>
        )}

        {category.toLowerCase() === 'financial' && (
          <>
            <TouchableOpacity
              style={styles.option}
              onPress={() => navigation.navigate('InvestmentCalculator')}
            >
              <FontAwesome5 name="calculator" size={18} color="#1E90FF" />
              <Text style={styles.optionText}>Investment Calculator</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.option}
              onPress={() => navigation.navigate('AdvancedInvestmentCalculator')}
            >
              <FontAwesome5 name="chart-line" size={18} color="#1E90FF" />
              <Text style={styles.optionText}>Advanced Investment Calculator</Text>
            </TouchableOpacity>
          </>
        )}

        {/* Feedback */}
        <Text style={styles.sectionTitle}>Survey</Text>
        <TouchableOpacity style={styles.option}>
          <FontAwesome5 name="poll" size={18} color="#1E90FF" />
          <Text style={styles.optionText}>Give Feedback</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#121212' },
  container: { padding: 16, backgroundColor: '#121212' },
  backButton: { flexDirection: 'row', alignItems: 'center', marginBottom: 30 },
  heading: { color: '#fff', marginLeft: 16, fontSize: 18, fontWeight: '600' },
  sectionTitle: {
    color: '#888',
    fontWeight: '700',
    fontSize: 16,
    marginTop: 10,
    marginBottom: 10,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  optionText: {
    color: '#1E90FF',
    marginLeft: 12,
    fontSize: 18,
  },
  previewPostContainer: {
    backgroundColor: '#1e1e1e',
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
  },
  previewImage: { width: '100%', height: 200, borderRadius: 8, marginBottom: 12 },
  previewPostTitle: { color: '#fff', fontSize: 18, fontWeight: '700', marginBottom: 6 },
  previewPostSnippet: { color: '#ddd', fontSize: 14, marginBottom: 12 },
  readMoreBtn: { alignSelf: 'flex-start' },
  readMoreText: { color: '#1E90FF', fontWeight: '600' },
});
