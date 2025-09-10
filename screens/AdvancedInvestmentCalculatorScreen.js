import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

/**
 * Safe expression evaluator:
 * - allows only digits, whitespace, parentheses and the operators + - * / and dot.
 * - after validating, uses Function to evaluate. This is reasonably safe because
 *   the input was restricted to numeric chars/operators only.
 *
 * Limitations: does not support functions (sin, etc.). Good for basic math.
 */
function evaluateExpression(expr) {
  if (!expr || expr.trim() === '') return 0;
  // allow digits, parentheses, spaces, + - * / and dot
  const safe = /^[0-9+\-*/().\s]+$/;
  if (!safe.test(expr)) {
    throw new Error('Invalid characters in expression');
  }
  try {
    // eslint-disable-next-line no-new-func
    const fn = new Function(`return (${expr});`);
    const val = fn();
    if (typeof val !== 'number' || !isFinite(val)) throw new Error('Invalid math result');
    return val;
  } catch (e) {
    throw new Error('Could not evaluate expression');
  }
}

const keypadLayout = [
  ['7', '8', '9', '/'],
  ['4', '5', '6', '*'],
  ['1', '2', '3', '-'],
  ['0', '.', '(', '+'],
];

export default function AdvancedInvestmentCalculatorScreen() {
  const navigation = useNavigation();

  // Fields stored as expressions + evaluated number
  const [activeField, setActiveField] = useState('monthly'); // 'initial'|'monthly'|'years'|'rates'|'calculator'
  const [initialExpr, setInitialExpr] = useState('');
  const [monthlyExpr, setMonthlyExpr] = useState('');
  const [yearsExpr, setYearsExpr] = useState('');
  const [ratesExpr, setRatesExpr] = useState(''); // comma separated expressions or numbers
  const [inflationExpr, setInflationExpr] = useState('');
  const [compounding, setCompounding] = useState('monthly'); // monthly | quarterly | annually

  // Calculator mode expression
  const [calcExpr, setCalcExpr] = useState('');

  const [results, setResults] = useState([]); // array of { rate, total, breakdown: [{year, balance, contributions, interest}] }
  const [showCalcMode, setShowCalcMode] = useState(false);

  const fieldToExpr = {
    initial: initialExpr,
    monthly: monthlyExpr,
    years: yearsExpr,
    rates: ratesExpr,
    inflation: inflationExpr,
    calculator: calcExpr,
  };

  const setFieldExpr = {
    initial: setInitialExpr,
    monthly: setMonthlyExpr,
    years: setYearsExpr,
    rates: setRatesExpr,
    inflation: setInflationExpr,
    calculator: setCalcExpr,
  };

  const appendToActive = (char) => {
    const cur = fieldToExpr[activeField] ?? '';
    setFieldExpr[activeField](cur + char);
  };

  const backspaceActive = () => {
    const cur = fieldToExpr[activeField] ?? '';
    setFieldExpr[activeField](cur.slice(0, -1));
  };

  const clearActive = () => {
    setFieldExpr[activeField]('');
  };

  const commitActive = () => {
    // If active field is rates, allow multiple comma-separated expressions — evaluate each
    try {
      if (activeField === 'rates') {
        // validate each
        const parts = ratesExpr.split(',').map(p => p.trim()).filter(Boolean);
        // attempt evaluate for each part
        parts.forEach(p => evaluateExpression(p));
        Alert.alert('Saved', 'Interest rates saved.');
      } else if (activeField === 'calculator') {
        const val = evaluateExpression(calcExpr);
        Alert.alert('Result', String(val));
      } else {
        const expr = fieldToExpr[activeField];
        const val = evaluateExpression(expr);
        // we keep the expression text but show numeric value in UI
        Alert.alert('Saved', `${val}`);
      }
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  // parse rates into numeric array
  const parsedRates = useMemo(() => {
    try {
      if (!ratesExpr) return [];
      return ratesExpr
        .split(',')
        .map(r => r.trim())
        .filter(Boolean)
        .map(r => {
          const v = evaluateExpression(r);
          return Number(v);
        })
        .filter(v => !isNaN(v));
    } catch {
      return [];
    }
  }, [ratesExpr]);

  const compoundingFactorPerYear = (freq) => {
    switch (freq) {
      case 'monthly':
        return 12;
      case 'quarterly':
        return 4;
      case 'annually':
        return 1;
      default:
        return 12;
    }
  };

  // advanced calculation - supports initial lump sum, periodic contribution, compounding freq, inflation adjustment
  const runCalculation = () => {
    // basic validation
    try {
      const monthlyAmount = evaluateExpression(monthlyExpr);
      const initialAmount = evaluateExpression(initialExpr) || 0;
      const years = Math.floor(evaluateExpression(yearsExpr));
      if (!(years > 0)) {
        Alert.alert('Error', 'Years must be a positive number.');
        return;
      }
      const inflationRate = inflationExpr ? evaluateExpression(inflationExpr) : 0;
      const freqPerYear = compoundingFactorPerYear(compounding);

      const resultsOut = parsedRates.map((rate) => {
        // convert annual nominal rate to periodic rate based on compounding
        const r = rate / 100;
        const periodicRate = r / freqPerYear;
        const totalPeriods = years * freqPerYear;

        // We'll handle contributions as monthly if compounding is monthly,
        // otherwise evenly distributed per compounding period.
        // To keep it correct: convert monthly contribution to contribution per compounding period:
        const contributionPerPeriod = (() => {
          if (freqPerYear === 12) return monthlyAmount;
          // monthlyAmount is per month, so per period = monthlyAmount * (12 / freqPerYear)
          return monthlyAmount * (12 / freqPerYear);
        })();

        // Start with initialAmount
        let balance = initialAmount;
        const breakdown = [];

        for (let period = 1; period <= totalPeriods; period++) {
          // add contribution for this period (assume contribution at period start)
          balance += contributionPerPeriod;
          const interest = balance * periodicRate;
          balance += interest;

          // record end-of-year snapshots (every freqPerYear periods)
          if (period % freqPerYear === 0) {
            const yearIndex = period / freqPerYear;
            // compute cumulative contributions up to this year
            const contributionsSoFar = initialAmount + contributionPerPeriod * period;
            // adjust displayed amounts for inflation if requested (real terms)
            const inflationAdjFactor = inflationRate ? Math.pow(1 + inflationRate / 100, yearIndex) : 1;
            const realBalance = inflationAdjFactor ? (balance / inflationAdjFactor) : balance;

            breakdown.push({
              year: yearIndex,
              balance: Number(balance.toFixed(2)),
              contributions: Number(contributionsSoFar.toFixed(2)),
              interest: Number((balance - contributionsSoFar).toFixed(2)),
              realBalance: Number(realBalance.toFixed(2)),
            });
          }
        } // end periods loop

        return {
          rate,
          total: Number(balance.toFixed(2)),
          breakdown,
        };
      });

      setResults(resultsOut);
    } catch (e) {
      Alert.alert('Error', e.message || 'Invalid inputs');
    }
  };

  const renderKey = (k) => {
    return (
      <TouchableOpacity
        key={k}
        style={styles.key}
        onPress={() => appendToActive(k)}
      >
        <Text style={styles.keyText}>{k}</Text>
      </TouchableOpacity>
    );
  };

  const quickSetField = (field, example) => {
    setActiveField(field);
    setFieldExpr[field](String(example));
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Advanced Investment Calculator</Text>

        <TouchableOpacity
          onPress={() => {
            setShowCalcMode(!showCalcMode);
            setActiveField(showCalcMode ? 'monthly' : 'calculator');
          }}
          style={styles.headerAction}
        >
          <Text style={styles.headerActionText}>{showCalcMode ? 'Field Mode' : 'Calc Mode'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Fields */}
        <View style={styles.card}>
          <Text style={styles.label}>Tap a field to edit with keypad</Text>

          <TouchableOpacity
            style={[styles.fieldRow, activeField === 'initial' && styles.fieldActive]}
            onPress={() => { setActiveField('initial'); setShowCalcMode(false); }}
          >
            <Text style={styles.fieldLabel}>Initial Investment</Text>
            <Text style={styles.fieldValue}>
              {initialExpr ? `${initialExpr} = ${(() => { try { return evaluateExpression(initialExpr).toFixed(2); } catch { return '?'; } })()}` : '0.00'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.fieldRow, activeField === 'monthly' && styles.fieldActive]}
            onPress={() => { setActiveField('monthly'); setShowCalcMode(false); }}
          >
            <Text style={styles.fieldLabel}>Monthly Contribution</Text>
            <Text style={styles.fieldValue}>
              {monthlyExpr ? `${monthlyExpr} = ${(() => { try { return evaluateExpression(monthlyExpr).toFixed(2); } catch { return '?'; } })()}` : '0.00'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.fieldRow, activeField === 'years' && styles.fieldActive]}
            onPress={() => { setActiveField('years'); setShowCalcMode(false); }}
          >
            <Text style={styles.fieldLabel}>Years</Text>
            <Text style={styles.fieldValue}>
              {yearsExpr ? `${yearsExpr} = ${(() => { try { return evaluateExpression(yearsExpr); } catch { return '?'; } })()}` : '0'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.fieldRow, activeField === 'rates' && styles.fieldActive]}
            onPress={() => { setActiveField('rates'); setShowCalcMode(false); }}
          >
            <Text style={styles.fieldLabel}>Interest Rates (comma separated)</Text>
            <Text style={styles.fieldValueSmall}>
              {ratesExpr || 'e.g. 3, 5, 7'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.fieldRow, activeField === 'inflation' && styles.fieldActive]}
            onPress={() => { setActiveField('inflation'); setShowCalcMode(false); }}
          >
            <Text style={styles.fieldLabel}>Inflation (%) (optional)</Text>
            <Text style={styles.fieldValue}>
              {inflationExpr ? `${inflationExpr} = ${(() => { try { return evaluateExpression(inflationExpr).toFixed(2); } catch { return '?'; } })()}` : '0.00'}
            </Text>
          </TouchableOpacity>

          {/* compounding frequency */}
          <View style={{ marginTop: 12 }}>
            <Text style={styles.smallLabel}>Compounding</Text>
            <View style={styles.freqRow}>
              {['monthly', 'quarterly', 'annually'].map(f => (
                <TouchableOpacity
                  key={f}
                  onPress={() => setCompounding(f)}
                  style={[styles.freqBtn, compounding === f && styles.freqBtnActive]}
                >
                  <Text style={[styles.freqText, compounding === f && styles.freqTextActive]}>
                    {f[0].toUpperCase() + f.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Keypad or Calculator area */}
        <View style={styles.keypadCard}>
          <View style={styles.keypadHeader}>
            <Text style={styles.keypadTitle}>
              {showCalcMode ? 'Calculator' : `Editing: ${activeField}`}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <TouchableOpacity onPress={() => { commitActive(); }} style={styles.smallAction}>
                <Text style={styles.smallActionText}>Enter</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => { clearActive(); }} style={styles.smallAction}>
                <Text style={styles.smallActionText}>Clear</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => { backspaceActive(); }} style={styles.smallAction}>
                <Ionicons name="backspace" size={18} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Display current expression and evaluated preview */}
          <View style={styles.exprDisplay}>
            <Text style={styles.exprText}>{fieldToExpr[activeField] || ''}</Text>
            <Text style={styles.exprEval}>
              {(() => {
                try {
                  const expr = fieldToExpr[activeField] || '';
                  if (!expr) return '';
                  const v = evaluateExpression(expr);
                  return `= ${v}`;
                } catch {
                  return ' = ?';
                }
              })()}
            </Text>
          </View>

          {/* keypad */}
          <View style={styles.keypad}>
            {keypadLayout.map((row, idx) => (
              <View key={idx} style={styles.keyRow}>
                {row.map(k => renderKey(k))}
              </View>
            ))}

            {/* bottom row: parentheses close, percent, 0, plus/minus handled above */}
            <View style={styles.keyRow}>
              <TouchableOpacity style={[styles.key, { flex: 1 }]} onPress={() => appendToActive(')')}>
                <Text style={styles.keyText}>)</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.key, { flex: 1 }]} onPress={() => appendToActive('%')}>
                <Text style={styles.keyText}>%</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.key, { flex: 1 }]} onPress={() => appendToActive('0')}>
                <Text style={styles.keyText}>0</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.key, { flex: 1 }]} onPress={() => appendToActive('+')}>
                <Text style={styles.keyText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.quickRow}>
            <TouchableOpacity style={styles.quickBtn} onPress={() => quickSetField('monthly', '1000')}>
              <Text style={styles.quickBtnText}>Quick: Monthly 1,000</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickBtn} onPress={() => quickSetField('years', '10')}>
              <Text style={styles.quickBtnText}>Quick: Years 10</Text>
            </TouchableOpacity>
          </View>

          {/* Run calculation */}
          <TouchableOpacity style={styles.runBtn} onPress={runCalculation}>
            <Text style={styles.runBtnText}>Run Projection</Text>
          </TouchableOpacity>
        </View>

        {/* Results */}
        {results.length > 0 && (
          <View style={styles.resultsCard}>
            <Text style={styles.resultsHeading}>Projection Results</Text>
            <FlatList
              data={results}
              keyExtractor={(i) => String(i.rate)}
              renderItem={({ item }) => (
                <View style={styles.resultCard}>
                  <Text style={styles.resultHeader}>Rate: {item.rate}% — Final: R {item.total.toLocaleString()}</Text>
                  {item.breakdown.map((b) => (
                    <View key={b.year} style={styles.breakRow}>
                      <Text style={styles.breakYear}>Year {b.year}</Text>
                      <Text style={styles.breakText}>Balance: R {b.balance.toLocaleString()}</Text>
                      <Text style={styles.breakText}>Contribs: R {b.contributions.toLocaleString()}</Text>
                      <Text style={styles.breakText}>Interest: R {b.interest.toLocaleString()}</Text>
                      {inflationExpr ? <Text style={styles.breakText}>Real: R {b.realBalance.toLocaleString()}</Text> : null}
                    </View>
                  ))}
                </View>
              )}
            />
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0f1220' },
  header: {
    height: 56,
    backgroundColor: '#12131a',
    borderBottomWidth: 1,
    borderBottomColor: '#1f2430',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  backBtn: { marginRight: 12 },
  headerTitle: { color: '#fff', fontSize: 16, fontWeight: '700', flex: 1 },
  headerAction: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6, backgroundColor: '#1e90ff' },
  headerActionText: { color: '#fff', fontWeight: '700' },

  content: { padding: 12, paddingBottom: 36 },

  card: {
    backgroundColor: '#101217',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1f2430',
    marginBottom: 12,
  },
  label: { color: '#8b91a3', fontSize: 13, marginBottom: 8 },
  fieldRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#161823' },
  fieldActive: { backgroundColor: '#0f1720' },
  fieldLabel: { color: '#cbd5e1', fontSize: 14 },
  fieldValue: { color: '#fff', fontWeight: '700' },
  fieldValueSmall: { color: '#9aa3b2' },
  smallLabel: { color: '#9aa3b2', marginBottom: 8 },

  freqRow: { flexDirection: 'row' },
  freqBtn: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 6, borderWidth: 1, borderColor: '#25303f', marginRight: 8 },
  freqBtnActive: { backgroundColor: '#1e90ff', borderColor: '#1e90ff' },
  freqText: { color: '#9aa3b2' },
  freqTextActive: { color: '#fff', fontWeight: '700' },

  keypadCard: {
    backgroundColor: '#0f1420',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1f2430',
    marginBottom: 12,
  },
  keypadHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  keypadTitle: { color: '#cfe6ff', fontWeight: '700' },
  smallAction: { marginLeft: 8, padding: 6, borderRadius: 6, backgroundColor: '#1e90ff' },
  smallActionText: { color: '#fff', fontWeight: '700' },

  exprDisplay: { backgroundColor: '#0b0e14', padding: 10, borderRadius: 8, marginBottom: 10 },
  exprText: { color: '#dbeafe', fontSize: 16 },
  exprEval: { color: '#9aa3b2', marginTop: 4 },

  keypad: { marginTop: 8 },
  keyRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  key: { flex: 1, marginHorizontal: 4, paddingVertical: 14, borderRadius: 8, backgroundColor: '#141826', alignItems: 'center', justifyContent: 'center' },
  keyText: { color: '#dbeafe', fontSize: 18, fontWeight: '700' },

  quickRow: { flexDirection: 'row', marginTop: 8 },
  quickBtn: { flex: 1, marginRight: 8, padding: 10, backgroundColor: '#1b2330', borderRadius: 8, alignItems: 'center' },
  quickBtnText: { color: '#9aa3b2' },

  runBtn: { marginTop: 12, backgroundColor: '#2dd4bf', padding: 12, borderRadius: 8, alignItems: 'center' },
  runBtnText: { fontWeight: '700', color: '#001219' },

  resultsCard: { marginTop: 12, backgroundColor: '#0f1720', borderRadius: 10, padding: 12, borderWidth: 1, borderColor: '#1f2430' },
  resultsHeading: { color: '#7ee787', fontWeight: '700', marginBottom: 8 },

  resultCard: { marginBottom: 12, padding: 10, backgroundColor: '#0b1220', borderRadius: 8 },
  resultHeader: { color: '#fff', fontWeight: '700', marginBottom: 8 },
  breakRow: { borderTopWidth: 1, borderTopColor: '#0f1924', paddingTop: 8, marginTop: 8 },
  breakYear: { color: '#9aa3b2', fontWeight: '700' },
  breakText: { color: '#cbd5e1' },
});
