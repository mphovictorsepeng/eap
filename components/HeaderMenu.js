import React, { useState } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

export default function HeaderMenu({ logout }) {
  const [visible, setVisible] = useState(false);
  const navigation = useNavigation();

  const openMenu = () => setVisible(true);
  const closeMenu = () => setVisible(false);

  const handleOption = (callback) => {
    closeMenu();
    callback();
  };

  return (
    <>
      <TouchableOpacity onPress={openMenu} style={{ paddingRight: 15 }}>
        <Ionicons name="ellipsis-vertical" size={24} color="white" />
      </TouchableOpacity>

      <Modal transparent visible={visible} animationType="fade">
        <TouchableWithoutFeedback onPress={closeMenu}>
          <View style={styles.overlay}>
            <TouchableWithoutFeedback>
              <View style={styles.menu}>
                <TouchableOpacity
                  onPress={() => handleOption(() => navigation.navigate('Profile'))}
                  style={styles.menuItemWrapper}
                >
                  <Text style={styles.menuItem}>Profile</Text>
                </TouchableOpacity>

                <View style={styles.separator} />

                <TouchableOpacity
                  onPress={() => handleOption(logout)}
                  style={styles.menuItemWrapper}
                >
                  <Text style={styles.menuItem}>Logout</Text>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 50,
    paddingRight: 15,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  menu: {
    backgroundColor: '#222',
    borderRadius: 8,
    paddingVertical: 8,
    width: 160,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 3 },
  },
  menuItemWrapper: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  menuItem: {
    fontSize: 16,
    color: 'white',
  },
  separator: {
    height: 1,
    backgroundColor: '#444',
    marginHorizontal: 12,
  },
});
