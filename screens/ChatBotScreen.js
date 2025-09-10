// OfflineChatBot.js
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

export default function ChatBotScreen() {
  const [messages, setMessages] = useState([
    { id: '0', from: 'bot', text: 'Hi! I am your offline assistant. What would you like help with?' },
  ]);
  const [input, setInput] = useState('');
  const [lastBotIntent, setLastBotIntent] = useState(null);

  const classifyIntent = (text) => {
    const lower = text.toLowerCase();

    const mentalKeywords = [
      'sad', 'anxious', 'cry', 'hopeless', 'mental', 'depressed', 'overwhelmed',
      'stress', 'panic', 'nervous', 'suicidal', 'trauma', 'traumatic', 'therapy',
      'ptsd', 'anger', 'irritable', 'lonely', 'panic attack', 'worry', 'fear', 'mood',
      'bipolar', 'addiction', 'substance abuse', 'obsessive', 'compulsive', 'schizophrenia',
      'dissociation', 'numb', 'fatigue', 'insomnia', 'sleep disorder', 'grief', 'loss',
      'self harm', 'self-harm', 'suicide', 'breakdown', 'helpless', 'hopelessness',
      'nervousness', 'panic disorder', 'anxiety attack', 'mental health', 'depression',
      'sadness', 'low mood', 'mental illness', 'psychological', 'emotional', 'psychosis',
      'stressful', 'worrying', 'confused', 'disoriented', 'overthinking', 'fatigued',
      'traumatized', 'psychological distress'
    ];

    const financialKeywords = [
      'money', 'debt', 'broke', 'salary', 'bills', 'financial', 'unemployed',
      'paycheck', 'bankrupt', 'loan', 'credit', 'debit', 'mortgage', 'rent',
      'budget', 'expense', 'income', 'savings', 'investment', 'financial crisis',
      'foreclosure', 'bankruptcy', 'poverty', 'payday', 'cash', 'economy', 'inflation',
      'tax', 'taxes', 'interest rate', 'fees', 'commission', 'bonus', 'compensation',
      'wages', 'unemployment', 'job loss', 'layoff', 'recession', 'financial aid',
      'credit score', 'debt collector', 'collection agency', 'bill payment', 'loan repayment',
      'credit card', 'overdraft', 'money problems', 'payday loan', 'budgeting',
      'cost of living', 'economic hardship', 'bank loan', 'emergency fund', 'retirement fund'
    ];

    const physicalKeywords = [
      'sick', 'pain', 'injury', 'fever', 'cough', 'physical', 'fatigue',
      'headache', 'nausea', 'dizziness', 'weakness', 'infection', 'flu', 'cold',
      'allergy', 'rash', 'swelling', 'bruise', 'fracture', 'cut', 'wound',
      'burn', 'sprain', 'strain', 'chronic', 'illness', 'disease', 'cancer',
      'diabetes', 'asthma', 'heart attack', 'stroke', 'shortness of breath',
      'cold symptoms', 'virus', 'bacterial', 'vomiting', 'diarrhea', 'constipation',
      'joint pain', 'muscle pain', 'back pain', 'neck pain', 'infection', 'inflammation',
      'sore throat', 'earache', 'eye pain', 'toothache', 'dental', 'surgery', 'injured',
      'fractured', 'hospital', 'doctor', 'medication', 'prescription', 'treatment',
      'emergency', 'ambulance', 'skin condition', 'itching', 'chills', 'sweating',
      'loss of appetite', 'numbness', 'paralysis', 'coldness', 'tingling',
      'burning sensation', 'physical therapy', 'rehabilitation'
    ];

    const matchAny = (keywords) => {
      return keywords.some(k => lower.includes(k));
    };

    if (matchAny(mentalKeywords)) return 'mental';
    if (matchAny(financialKeywords)) return 'financial';
    if (matchAny(physicalKeywords)) return 'physical';

    return 'unknown';
  };

  const generateResponse = (inputText) => {
    const lower = inputText.toLowerCase().trim();

    // Detect "I forgot" type messages
    const forgotPhrases = ['forgot', "don't remember", "do not remember", "can't recall", "cannot recall"];
    if (forgotPhrases.some(phrase => lower.includes(phrase))) {
      setLastBotIntent(null);
      return "No worries! Take your time. Whenever you're ready, just let me know how I can assist.";
    }

    // Expanded yes/no variants
    const yesVariants = ['yes', 'yep', 'yeah', 'yup', 'sure', 'ok', 'okay', 'yea', 'affirmative', 'correct', 'indeed'];
    const noVariants = ['no', 'nope', 'nah', 'not really', 'negative', 'never'];

    if (lastBotIntent) {
      if (yesVariants.includes(lower)) {
        switch (lastBotIntent) {
          case 'mental':
            setLastBotIntent(null);
            return "Great! Here's a simple breathing exercise you can try: Breathe in slowly for 4 seconds, hold for 7, and breathe out for 8. Would you like me to guide you through it?";
          case 'financial':
            setLastBotIntent(null);
            return "I recommend creating a budget to track your expenses. Would you like some tips on budgeting apps?";
          case 'physical':
            setLastBotIntent(null);
            return "Remember to rest and stay hydrated. If symptoms worsen, please see a doctor. Need advice on home remedies?";
          default:
            setLastBotIntent(null);
            return "Thanks for your response!";
        }
      } else if (noVariants.includes(lower)) {
        setLastBotIntent(null);
        return "No worries. If you want to talk about something else, just let me know!";
      }
      return "I didn't quite get that. Could you please reply with yes or no?";
    }

    // No context, classify fresh input
    const category = classifyIntent(inputText);

    if (category !== 'unknown') {
      setLastBotIntent(category);
    } else {
      setLastBotIntent(null);
    }

    switch (category) {
      case 'mental':
        return "It seems like you're going through something emotionally heavy. You're not alone. Would you like some coping tips or a mental health exercise? (Yes/No)";
      case 'financial':
        return "It sounds like you're under financial pressure. I can suggest budgeting strategies or connect you to support resources. Would you like some help? (Yes/No)";
      case 'physical':
        return "You're describing physical symptoms. Would you like home remedy advice or tips on when to seek medical help? (Yes/No)";
      default:
        return "Thanks for sharing. Could you tell me a bit more so I can better assist you?";
    }
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMsg = { id: Date.now().toString(), from: 'user', text: input };
    setMessages((prev) => [...prev, userMsg]);

    // Simulate bot typing
    const typingMsg = {
      id: (Date.now() + 1).toString(),
      from: 'bot',
      text: 'Typing...'
    };
    setMessages((prev) => [...prev, typingMsg]);
    const currentInput = input;
    setInput('');

    setTimeout(() => {
      const botResponse = generateResponse(currentInput);
      setMessages((prev) => prev.filter(m => m.text !== 'Typing...').concat({
        id: (Date.now() + 2).toString(),
        from: 'bot',
        text: botResponse
      }));
    }, 1000);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
    >
      <FlatList
        data={[...messages].reverse()}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View
            style={[styles.messageBubble, item.from === 'user' ? styles.userBubble : styles.botBubble]}
          >
            <Text style={styles.messageText}>{item.text}</Text>
          </View>
        )}
        contentContainerStyle={styles.chatContainer}
        inverted
      />

      <View style={styles.inputContainer}>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Type your message..."
          placeholderTextColor="#999"
          style={styles.input}
          onSubmitEditing={handleSend}
          returnKeyType="send"
          autoCorrect={false}
          autoCapitalize="none"
        />
        <TouchableOpacity onPress={handleSend} style={styles.sendButton}>
          <Text style={styles.sendText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  chatContainer: {
    padding: 10,
    flexGrow: 1,
    justifyContent: 'flex-end',
  },
  messageBubble: {
    padding: 12,
    marginVertical: 6,
    borderRadius: 12,
    maxWidth: '75%',
  },
  userBubble: {
    backgroundColor: '#1E90FF',
    alignSelf: 'flex-end',
  },
  botBubble: {
    backgroundColor: '#333',
    alignSelf: 'flex-start',
  },
  messageText: {
    color: '#fff',
    fontSize: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 10,
    borderTopColor: '#222',
    borderTopWidth: 1,
    backgroundColor: '#1e1e1e',
  },
  input: {
    flex: 1,
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: '#2a2a2a',
    color: '#fff',
    borderRadius: 25,
    fontSize: 16,
  },
  sendButton: {
    marginLeft: 10,
    backgroundColor: '#1E90FF',
    paddingHorizontal: 20,
    borderRadius: 25,
    justifyContent: 'center',
  },
  sendText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
