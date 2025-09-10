import React from 'react';
import { View, Text, Modal, TouchableOpacity, TextInput } from 'react-native';

const EditModal = ({ visible, type, form, setForm, onSave, onClose, styles, weekdays }) => (
  <Modal visible={visible} animationType="slide" transparent>
    <View style={styles.modalOverlay}>
      <View style={styles.modalContainer}>
        <Text style={styles.modalTitle}>Edit {type === 'steps' ? 'Steps' : 'Water Intake'}</Text>
        {form.map((entry, i) => (
          <View key={entry.date} style={styles.modalInputRow}>
            <Text style={styles.modalLabel}>{weekdays[i]}:</Text>
            <TextInput
              value={entry.value}
              onChangeText={(v) => {
                const updated = [...form];
                updated[i].value = v;
                setForm(updated);
              }}
              keyboardType="numeric"
              style={styles.input}
            />
          </View>
        ))}
        <TouchableOpacity onPress={onSave} style={styles.saveBtn}>
          <Text style={styles.saveBtnText}>Save</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onClose}>
          <Text style={{ color: '#888', marginTop: 10, textAlign: 'center' }}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

export default EditModal;
