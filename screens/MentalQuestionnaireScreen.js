import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';

const questions = [
  "Feeling nervous, anxious, or on edge",
  "Not being able to stop or control worrying",
  "Worrying too much about different things",
  "Trouble relaxing",
  "Being so restless that it is hard to sit still",
  "Becoming easily annoyed or irritable",
  "Feeling afraid, as if something awful might happen",
];

const options = [
  { label: "Not at all", value: 0, icon: "smile" },
  { label: "Several days", value: 1, icon: "meh" },
  { label: "More than half the days", value: 2, icon: "frown" },
  { label: "Nearly every day", value: 3, icon: "dizzy" },
];

const getSeverity = (score) => {
  if (score <= 4)
    return {
      level: "Minimal Anxiety",
      color: '#22c55e', // green
      description: "No significant anxiety symptoms.",
    };
  if (score <= 9)
    return {
      level: "Mild Anxiety",
      color: '#eab308', // yellow
      description: "Monitor symptoms and use stress-management techniques.",
    };
  if (score <= 14)
    return {
      level: "Moderate Anxiety",
      color: '#f97316', // orange
      description: "Consider seeking professional support.",
    };
  return {
    level: "Severe Anxiety",
    color: '#ef4444', // red
    description: "Professional help is strongly recommended.",
  };
};

export default function MentalQuestionnaireScreen() {
  const [responses, setResponses] = useState(Array(questions.length).fill(null));

  const handleSelect = (questionIndex, optionValue) => {
    const updated = [...responses];
    updated[questionIndex] = optionValue;
    setResponses(updated);
  };

  const isComplete = responses.every((r) => r !== null);
  const totalScore = responses.reduce((acc, val) => acc + (val || 0), 0);
  const severity = getSeverity(totalScore);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mental Health Questionnaire</Text>
      <ScrollView contentContainerStyle={styles.scroll}>
        {questions.map((question, index) => (
          <View key={index} style={styles.questionBlock}>
            <Text style={styles.questionText}>{question}</Text>
            <View style={styles.optionRow}>
              {options.map((opt) => (
                <TouchableOpacity
                  key={opt.value}
                  style={[
                    styles.option,
                    responses[index] === opt.value && styles.selectedOption
                  ]}
                  onPress={() => handleSelect(index, opt.value)}
                >
                  <FontAwesome5
                    name={opt.icon}
                    size={18}
                    color={responses[index] === opt.value ? '#fff' : '#ccc'}
                    style={{ marginBottom: 4 }}
                  />
                  <Text
                    style={[
                      styles.optionLabel,
                      responses[index] === opt.value && { color: '#fff' }
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {isComplete && (
          <View style={[styles.resultCard, { borderColor: severity.color }]}>
            <Text style={[styles.resultTitle, { color: severity.color }]}>
              {severity.level}
            </Text>
            <Text style={styles.resultDescription}>{severity.description}</Text>
            <Text style={styles.scoreText}>Your Score: {totalScore}</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    paddingTop: 50,
    paddingHorizontal: 15,
  },
  title: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  scroll: {
    paddingBottom: 30,
  },
  questionBlock: {
    backgroundColor: '#1E1E1E',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
  },
  questionText: {
    color: '#fff',
    fontSize: 16,
    marginBottom: 12,
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  option: {
    backgroundColor: '#2E2E2E',
    padding: 10,
    borderRadius: 10,
    alignItems: 'center',
    width: '48%',
    marginVertical: 5,
  },
  selectedOption: {
    backgroundColor: '#1E90FF',
  },
  optionLabel: {
    color: '#ccc',
    fontSize: 13,
    textAlign: 'center',
  },
  resultCard: {
    backgroundColor: '#1e1e1e',
    borderWidth: 1.5,
    padding: 16,
    borderRadius: 10,
    marginTop: 20,
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  resultDescription: {
    fontSize: 14,
    color: '#ccc',
    textAlign: 'center',
    marginBottom: 10,
  },
  scoreText: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  },
});
