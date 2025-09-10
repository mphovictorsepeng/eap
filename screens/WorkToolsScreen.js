import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Linking } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';

export default function WorkToolsScreen() {
  const openLink = (url) => Linking.openURL(url);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Work Tools & Resources</Text>

      <ToolLink
        title="HR Policy Handbook"
        icon="book"
        onPress={() => openLink('https://yourcompany.com/policies')}
      />

      <ToolLink
        title="Apply for Leave"
        icon="calendar-alt"
        onPress={() => openLink('https://yourcompany.com/leave')}
      />

      <ToolLink
        title="Payslip Portal"
        icon="file-invoice-dollar"
        onPress={() => openLink('https://yourcompany.com/payslips')}
      />
    </ScrollView>
  );
}

function ToolLink({ title, icon, onPress }) {
  return (
    <TouchableOpacity style={styles.linkCard} onPress={onPress}>
      <FontAwesome5 name={icon} size={22} color="#1E90FF" />
      <Text style={styles.linkText}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#121212',
    padding: 16,
    flexGrow: 1,
  },
  heading: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  linkCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1E1E',
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
  },
  linkText: {
    color: '#fff',
    fontSize: 16,
    marginLeft: 16,
  },
});
