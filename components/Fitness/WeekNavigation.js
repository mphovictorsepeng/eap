import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const WeekNavigation = ({ weekStartDate, onPrev, onNext, styles }) => (
  <View style={styles.navRow}>
    <TouchableOpacity onPress={onPrev}>
      <Ionicons name="chevron-back-circle-outline" size={28} color="#1E90FF" />
    </TouchableOpacity>
    <Text style={styles.weekLabel}>Week of {weekStartDate}</Text>
    <TouchableOpacity onPress={onNext}>
      <Ionicons name="chevron-forward-circle-outline" size={28} color="#1E90FF" />
    </TouchableOpacity>
  </View>
);

export default WeekNavigation;
