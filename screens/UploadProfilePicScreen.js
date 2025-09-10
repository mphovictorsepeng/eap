import React, { useState,useContext, useEffect } from 'react';
import { View, Image, Alert, StyleSheet, TouchableOpacity, Text } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { BASE_URL } from '../api/constants';
import { AuthContext } from '../context/AuthContext';
import { useNavigation } from '@react-navigation/native';

export default function UploadProfilePicScreen({ userId }) {
  const [image, setImage] = useState(null);
  const navigation=useNavigation();
  const {userToken,setUser,user}=useContext(AuthContext);
  const selectImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      return Alert.alert("Permission Denied", "We need access to your photos.");
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (!result.canceled) {
      const asset = result.assets[0];
      setImage(asset);
    }
  };
 
  const uploadImage = async () => {
    if (!image) return Alert.alert("No image selected");

    const data = new FormData();
    //data.append("token",userToken);
    data.append('profile_pic', {
      uri: image.uri,
      name: 'profile.jpg',
      type: 'image/jpeg',
    });
  
    try {
      const res = await axios.post(`${BASE_URL}/upload_profile_pic.php`, data, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization:`Bearer ${user?.token}`
        },
      });

      if (res.data.status === 'success') {
        setUser((prev)=>({
          ...prev,profile_picture:res.data.path
        }));
        navigation.navigate("Profile");
      } else {
        Alert.alert("Upload failed", res.data.message);
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Failed to upload profile picture.");
    }
  };

  return (
    <View style={styles.container}>
      {image ? (
        <Image source={{ uri: image.uri }} style={styles.avatar} />
      ) : (
        <Ionicons name="person-circle-outline" size={130} color="#aaa" />
      )}
      <TouchableOpacity style={styles.button} onPress={selectImage}>
        <Ionicons name="image-outline" size={20} color="#fff" />
        <Text style={styles.buttonText}>Select Profile Pic</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.button, { backgroundColor: '#28a745' }]} onPress={uploadImage}>
        <Ionicons name="cloud-upload-outline" size={20} color="#fff" />
        <Text style={styles.buttonText}>Upload</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  avatar: {
    width: 130,
    height: 130,
    borderRadius: 65,
    marginBottom: 20,
  },
  button: {
    flexDirection: 'row',
    backgroundColor: '#1E90FF',
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
    alignItems: 'center',
    gap: 8,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
