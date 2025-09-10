import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  Text,
  TouchableOpacity,
  TextInput,
  View,
  ActivityIndicator,
  Alert,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';

export default function UnifiedQuestionnaire() {
  const navigation = useNavigation();
  const { questionnaire } = useRoute().params;

  const [schema, setSchema] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [fetchError, setFetchError] = useState(null);

  const [personalInfo, setPersonalInfo] = useState({
    name: '',
    surname: '',
    email: '',
    phone: '',
  });

  const [responses, setResponses] = useState([]);

  // Fetch questionnaire data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`https://galatticacloud.co.za/gad7/get_questions.php?code=${questionnaire}`);
        const json = await res.json();

        if (json && json[questionnaire]) {
          setSchema(json[questionnaire]);
          setResponses(Array(json[questionnaire].length).fill(null));
        } else {
          setFetchError('No questions found.');
        }
      } catch (error) {
        setFetchError('Failed to load questionnaire.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [questionnaire]);

  const handleSelect = (index, optionIndex) => {
    const selectedOption = schema[index].options[optionIndex];
    const newResponses = [...responses];
    newResponses[index] = {
      question: schema[index].question,
      answer: selectedOption.text,
      score: selectedOption.score,
    };
    setResponses(newResponses);
  };

  const validateUserInfo = () => {
    const { name, surname, email, phone } = personalInfo;
    if (!name.trim() || !surname.trim() || !email.trim() || !phone.trim()) {
      Alert.alert('Validation error', 'Please complete all personal information fields.');
      return false;
    }
    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRx.test(email)) {
      Alert.alert('Validation error', 'Please enter a valid email address.');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateUserInfo()) return;
    if (responses.some(r => r === null)) {
      Alert.alert('Incomplete', 'Please answer all the questions.');
      return;
    }

    setLoading(true);
    const totalScore = responses.reduce((sum, r) => sum + r.score, 0);

    const payload = {
      ...personalInfo,
      questionnaire,
      responses,
      total_score: totalScore,
    };

    try {
      const response = await fetch('https://galatticacloud.co.za/gad7/assessment_handler.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (data.success) {
        setSubmitted(true);
      } else {
        Alert.alert('Submission failed', data.error || 'Unknown error occurred');
      }
    } catch (error) {
      Alert.alert('Error', error.message || 'Submission error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (submitted) {
      navigation.navigate('SuccessScreen', {
        title: `${questionnaire} Submitted!`,
        subtitle: 'Thanks for your honesty and effort.',
        buttonText: 'Go to Dashboard',
        redirectTo: 'Dashboard',
      });
    }
  }, [submitted]);

  if (loading) {
    return (
      <SafeAreaView style={styles.safeContainer}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#4CAF50" />
          <Text style={{ color: '#fff', marginTop: 10 }}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (fetchError) {
    return (
      <SafeAreaView style={styles.safeContainer}>
        <View style={{ padding: 20 }}>
          <Text style={{ color: 'red' }}>{fetchError}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeContainer}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <FontAwesome5 name="arrow-left" color="#fff" size={20} />
          <Text style={styles.backButtonText}>{questionnaire}</Text>
        </TouchableOpacity>

        {/* Personal Info Inputs */}
        <View style={styles.infoSection}>
          {['name', 'surname', 'email', 'phone'].map((key, idx) => (
            <TextInput
              key={key}
              style={styles.input}
              placeholder={['First Name', 'Surname', 'Email', 'Phone'][idx]}
              placeholderTextColor="#888"
              value={personalInfo[key]}
              onChangeText={text => setPersonalInfo(prev => ({ ...prev, [key]: text }))}
              editable={!loading}
              keyboardType={
                key === 'email' ? 'email-address' : key === 'phone' ? 'phone-pad' : 'default'
              }
              autoCapitalize={key === 'email' ? 'none' : 'words'}
            />
          ))}
        </View>

        {/* Render Questions + Options */}
        {schema.map((q, index) => (
          <View key={index} style={styles.questionBlock}>
            <Text style={styles.questionText}>{q.question}</Text>
            <View style={styles.optionRow}>
              {q.options.map((opt, i) => (
                <TouchableOpacity
                  key={i}
                  style={[
                    styles.option,
                    responses[index]?.answer === opt.text && styles.selectedOption,
                  ]}
                  onPress={() => handleSelect(index, i)}
                  disabled={loading}
                >
                  <FontAwesome5
                    name="dot-circle"
                    size={16}
                    color={responses[index]?.answer === opt.text ? '#fff' : '#aaa'}
                  />
                  <Text
                    style={[
                      styles.optionLabel,
                      responses[index]?.answer === opt.text && { color: '#fff' },
                    ]}
                  >
                    {opt.text}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, loading && { backgroundColor: '#888' }]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitText}>Submit</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: '#121212',
  },
  container: {
    padding: 16,
    paddingBottom: 40,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 20,
    marginLeft: 10,
    fontWeight: '600',
  },
  infoSection: {
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#333',
    backgroundColor: '#222',
    color: '#fff',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  questionBlock: {
    marginBottom: 20,
  },
  questionText: {
    fontSize: 16,
    color: '#fff',
    marginBottom: 10,
  },
  optionRow: {
    flexDirection: 'column',
    gap: 10,
  },
  option: {
    backgroundColor: '#1e1e1e',
    padding: 12,
    marginBottom: 8,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectedOption: {
    backgroundColor: '#4CAF50',
  },
  optionLabel: {
    color: '#ccc',
    fontSize: 14,
    marginLeft: 10,
  },
  submitButton: {
    backgroundColor: '#4CAF50',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginVertical: 20,
  },
  submitText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
