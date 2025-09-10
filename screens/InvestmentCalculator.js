import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
  Switch
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

export default function InvestmentCalculatorScreen() {
  const navigation = useNavigation();

  const [simpleMode, setSimpleMode] = useState(true);
  const [inputField, setInputField] = useState('initial'); // tracks which field is active
  const [initial, setInitial] = useState('');
  const [monthly, setMonthly] = useState('');
  const [years, setYears] = useState('');
  const [rates, setRates] = useState('');
  const [results, setResults] = useState([]);
  const [mathDisplay, setMathDisplay] = useState(''); // for basic math

  const handleKeyPress = (val) => {
    if (['+', '-', '*', '/'].includes(val)) {
      setMathDisplay(prev => prev + ' ' + val + ' ');
    } else if (val === 'DEL') {
      setMathDisplay(prev => prev.slice(0, -1));
    } else if (val === '=') {
      try {
        // eslint-disable-next-line no-eval
        const evalResult = eval(mathDisplay);
        setMathDisplay(evalResult.toString());
      } catch {
        Alert.alert('Error', 'Invalid calculation.');
      }
    } else {
      setMathDisplay(prev => prev + val);
      // Also update the active investment input
      if (inputField === 'initial') setInitial(prev => prev + val);
      if (inputField === 'monthly') setMonthly(prev => prev + val);
      if (inputField === 'years') setYears(prev => prev + val);
      if (inputField === 'rates') setRates(prev => prev + val);
    }
  };

  const calculate = () => {
    if (!monthly || !years || (!rates && !simpleMode)) {
      Alert.alert('Error', 'Please enter all required fields.');
      return;
    }

    const yearlyMonths = 12;
    const monthsTotal = parseInt(years) * yearlyMonths;

    const ratesArray = simpleMode
      ? [parseFloat(rates || '5')] // default 5% if empty
      : rates.split(',').map(r => parseFloat(r.trim())).filter(r => !isNaN(r));

    if (ratesArray.length === 0) {
      Alert.alert('Error', 'Please enter valid interest rates.');
      return;
    }

    const initialAmount = parseFloat(initial) || 0;
    const monthlyAmount = parseFloat(monthly);

    const resultsData = ratesArray.map(rate => {
      let total = initialAmount;
      const monthlyRate = rate / 100 / yearlyMonths;
      for (let i = 0; i < monthsTotal; i++) {
        total = (total + monthlyAmount) * (1 + monthlyRate);
      }
      return { rate, total: total.toFixed(2) };
    });

    setResults(resultsData);
  };

  const keypadButtons = [
    ['7', '8', '9', '+'],
    ['4', '5', '6', '-'],
    ['1', '2', '3', '*'],
    ['0', '.', 'DEL', '/'],
    ['=', 'C']
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <FontAwesome5 name="arrow-left" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Investment Calculator</Text>
      </View>

      {/* Toggle */}
      <View style={styles.toggleRow}>
        <Text style={styles.toggleText}>No Interest</Text>
        <Switch
          value={!simpleMode}
          onValueChange={() => setSimpleMode(prev => !prev)}
        />
        <Text style={styles.toggleText}>Interest Mode</Text>
      </View>

      {/* Input Fields */}
      <ScrollView style={{ flex: 1 }}>
        <TouchableOpacity onPress={() => setInputField('initial')}>
          <Text style={styles.inputLabel}>Initial Investment</Text>
          <Text style={styles.inputBox}>{initial || '0'}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setInputField('monthly')}>
          <Text style={styles.inputLabel}>Monthly Contribution</Text>
          <Text style={styles.inputBox}>{monthly || '0'}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setInputField('years')}>
          <Text style={styles.inputLabel}>Years</Text>
          <Text style={styles.inputBox}>{years || '0'}</Text>
        </TouchableOpacity>

        {!simpleMode && (
          <TouchableOpacity onPress={() => setInputField('rates')}>
            <Text style={styles.inputLabel}>Interest Rates (comma-separated)</Text>
            <Text style={styles.inputBox}>{rates || 'e.g., 5,7,10'}</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.calcBtn} onPress={calculate}>
          <Text style={styles.calcBtnText}>Calculate</Text>
        </TouchableOpacity>

        {results.length > 0 && (
          <View style={styles.resultsContainer}>
            <Text style={styles.resultsTitle}>Projection Results</Text>
            {results.map((r, idx) => (
              <Text key={idx} style={styles.resultText}>
                At {r.rate}%: R {r.total}
              </Text>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Custom Keypad */}
      <View style={styles.keypad}>
        {keypadButtons.map((row, idx) => (
          <View key={idx} style={styles.keypadRow}>
            {row.map((btn) => (
              <TouchableOpacity
                key={btn}
                style={styles.keyBtn}
                onPress={() => {
                  if (btn === 'C') {
                    setMathDisplay('');
                    setInitial('');
                    setMonthly('');
                    setYears('');
                    setRates('');
                  } else {
                    handleKeyPress(btn);
                  }
                }}
              >
                <Text style={styles.keyBtnText}>{btn}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#121212' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#1E1E1E'
  },
  headerTitle: {
    color: '#fff',
    fontSize: 18,
    marginLeft: 16,
    fontWeight: '600'
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10
  },
  toggleText: { color: '#fff', marginHorizontal: 10 },
  inputLabel: { color: '#1E90FF', marginTop: 16 },
  inputBox: {
    backgroundColor: '#1E1E1E',
    color: '#fff',
    padding: 12,
    borderRadius: 6,
    marginTop: 4
  },
  calcBtn: {
    backgroundColor: '#1E90FF',
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 20
  },
  calcBtnText: { color: '#fff', fontWeight: '600' },
  resultsContainer: { marginTop: 20 },
  resultsTitle: {
    color: '#1E90FF',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10
  },
  resultText: { color: '#fff', fontSize: 16, marginBottom: 6 },
  keypad: { padding: 10, backgroundColor: '#1E1E1E' },
  keypadRow: { flexDirection: 'row', justifyContent: 'space-around' },
  keyBtn: {
    backgroundColor: '#2A2A2A',
    padding: 16,
    margin: 4,
    borderRadius: 8,
    flex: 1,
    alignItems: 'center'
  },
  keyBtnText: { color: '#fff', fontSize: 18 }
});
