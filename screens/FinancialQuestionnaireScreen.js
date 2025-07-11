import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,TextInput
} from 'react-native';
import axios from 'axios';
import Toast from 'react-native-toast-message';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import {
  faUser,
  faEnvelope,
  faPhone,
  faBirthdayCake,
  faVenusMars,
  faBullseye,
  faClock,
  faWallet,
  faMoneyBillWave,
  faPiggyBank,
  faChartLine,
  faTools,
  faLightbulb,
  faBook
} from '@fortawesome/free-solid-svg-icons';

const FinancialQuestionnaire = () => {
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    age: '',
    gender: '',
    financialGoals: '',
    goalsTimeline: '',
    useBudget: '',
    currentSituation: '',
    incomeSource: '',
    runOutOfMoney: '',
    existingDebts: '',
    emergencyFund: '',
    savingForRetirement: '',
    awareOfRetirementBenefits: '',
    comfortableWithDigitalTools: '',
    financialStressLevel: '',
    awareOfBenefits: '',
    wantBenefitsEducation: '',
    learningPreference: ''
  });

  const handleChange = (name, value) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async () => {
    setLoading(true);

    try {
      await axios.post(
        'https://galatticacloud.co.za/physicalfitness/financialhealth.php',
        formData
      );
      setLoading(false);
      Toast.show({
        type: 'success',
        text1: 'Submitted!',
        text2: 'Your form was submitted successfully 🎉'
      });
    } catch (error) {
      setLoading(false);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to submit the form 😢'
      });
    }
  };

  const ButtonRow = ({ icon, label, name, options }) => (
    <>
      <Text style={styles.label}>
        <FontAwesomeIcon icon={icon} color="#1E90FF" /> {label}
      </Text>
      <View style={styles.buttonGroup}>
        {options.map((option) => (
          <TouchableOpacity
            key={option}
            onPress={() => handleChange(name, option)}
            style={[
              styles.optionButton,
              formData[name] === option && styles.selectedOption
            ]}
          >
            <Text
              style={[
                styles.optionText,
                formData[name] === option && styles.selectedOptionText
              ]}
            >
              {option}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </>
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>🧾 Financial Health Questionnaire</Text>

            <Text style={styles.label}>
        <FontAwesomeIcon icon={faUser} color="#1E90FF" /> Full Name
      </Text>
      <View style={styles.inputWrap}>
        <TextInput
          style={styles.input}
          placeholder="Enter your name"
          placeholderTextColor="#888"
          value={formData.fullName}
          onChangeText={(text) => handleChange('fullName', text)}
        />
      </View>

      <Text style={styles.label}>
        <FontAwesomeIcon icon={faEnvelope} color="#1E90FF" /> Email
      </Text>
      <View style={styles.inputWrap}>
        <TextInput
          style={styles.input}
          placeholder="Enter your email"
          placeholderTextColor="#888"
          keyboardType="email-address"
          value={formData.email}
          onChangeText={(text) => handleChange('email', text)}
        />
      </View>

      <Text style={styles.label}>
        <FontAwesomeIcon icon={faPhone} color="#1E90FF" /> Phone Number
      </Text>
      <View style={styles.inputWrap}>
        <TextInput
          style={styles.input}
          placeholder="Enter your phone"
          placeholderTextColor="#888"
          keyboardType="phone-pad"
          value={formData.phoneNumber}
          onChangeText={(text) => handleChange('phoneNumber', text)}
        />
      </View>


      <ButtonRow
        icon={faBirthdayCake}
        label="Age"
        name="age"
        options={['18-25', '26-35', '36-50', '50+']}
      />

      <ButtonRow
        icon={faVenusMars}
        label="Gender"
        name="gender"
        options={['Male', 'Female', 'Other']}
      />

      <ButtonRow
        icon={faBullseye}
        label="Financial Goals"
        name="financialGoals"
        options={['Save', 'Invest', 'Pay off Debt']}
      />

      <ButtonRow
        icon={faClock}
        label="Goals Timeline"
        name="goalsTimeline"
        options={['6 months', '1 year', '5 years']}
      />

      <ButtonRow
        icon={faWallet}
        label="Do you use a budget?"
        name="useBudget"
        options={['Yes', 'No', 'Sometimes']}
      />

      <ButtonRow
        icon={faMoneyBillWave}
        label="Income Source"
        name="incomeSource"
        options={['Job', 'Business', 'Grants']}
      />

      <ButtonRow
        icon={faPiggyBank}
        label="Emergency Fund"
        name="emergencyFund"
        options={['None', '1 month', '3 months+']}
      />

      <ButtonRow
        icon={faChartLine}
        label="Saving for Retirement?"
        name="savingForRetirement"
        options={['Yes', 'No', 'Not Sure']}
      />

      <ButtonRow
        icon={faTools}
        label="Comfortable with Digital Tools?"
        name="comfortableWithDigitalTools"
        options={['Yes', 'No']}
      />

      <ButtonRow
        icon={faLightbulb}
        label="Financial Stress Level"
        name="financialStressLevel"
        options={['Low', 'Medium', 'High']}
      />

      <ButtonRow
        icon={faBook}
        label="Preferred Learning"
        name="learningPreference"
        options={['Video', 'Reading', 'In-person']}
      />

      <ButtonRow
        icon={faBook}
        label="Want to Learn About Benefits?"
        name="wantBenefitsEducation"
        options={['Yes', 'No']}
      />

      {loading ? (
        <ActivityIndicator size="large" color="#1E90FF" style={{ marginVertical: 20 }} />
      ) : (
        <TouchableOpacity onPress={handleSubmit} style={styles.submitBtn}>
          <Text style={styles.submitText}>🚀 Submit</Text>
        </TouchableOpacity>
      )}

      <Toast />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#121212',
    padding: 20,
    paddingBottom: 80,
    flexGrow: 1
  },
  header: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
    textAlign: 'center',
	marginTop:20
  },
  label: {
    color: '#fff',
    fontWeight: '600',
    marginTop: 20,
    marginBottom: 5
  },
  buttonGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10
  },
  optionButton: {
    backgroundColor: '#333',
    padding: 10,
    borderRadius: 8,
    marginRight: 10,
    marginTop: 5
  },
  selectedOption: {
    backgroundColor: '#1E90FF'
  },
  optionText: {
    color: '#fff'
  },
  selectedOptionText: {
    fontWeight: 'bold'
  },
  submitBtn: {
    backgroundColor: '#1E90FF',
    padding: 15,
    borderRadius: 10,
    marginTop: 30,
    alignItems: 'center'
  },
  submitText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  }
});

export default FinancialQuestionnaire;
