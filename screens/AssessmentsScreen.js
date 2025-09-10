import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

const windowWidth = Dimensions.get('window').width;

export default function AssessmentsScreen() {
  const navigation = useNavigation();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('https://galatticacloud.co.za/gad7/get_categories.php') // Replace with your actual URL
      .then((res) => res.json())
      .then((data) => {
        setCategories(data);
      })
      .catch((err) => console.error('Error fetching categories:', err))
      .finally(() => setLoading(false));
  }, []);

  const handleCardClick = (categoryType) => {
    navigation.navigate('CategoryDetails', { category: categoryType });
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#1E90FF" style={{ marginTop: 50 }} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.cardsContainer}>
        {categories.map((cat) => (
          <AssessmentCard
            key={cat.id}
            icon={cat.icon}
            title={cat.name}
            description={cat.description}
            image={{ uri: cat.image }}
            onPress={() => handleCardClick(cat.name.toLowerCase())}
          />
        ))}
      </ScrollView>

      <TouchableOpacity
        style={styles.floatingChatButton}
        onPress={() => navigation.navigate('Chatbot')}
      >
        <FontAwesome5 name="comments" size={24} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

function AssessmentCard({ icon, title, description, image, onPress }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Image source={image} style={styles.cardImage} />
      <View style={styles.cardContent}>
        <FontAwesome5 name={icon} size={20} color="#1E90FF" />
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardDescription}>{description}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  cardsContainer: {
    padding: 16,
    paddingBottom: 80,
  },
  card: {
    backgroundColor: '#1E1E1E',
    borderRadius: 10,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 3,
  },
  cardImage: {
    width: '100%',
    height: windowWidth * 0.5,
  },
  cardContent: {
    padding: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 8,
    color: '#fff',
  },
  cardDescription: {
    fontSize: 14,
    color: '#aaa',
    marginTop: 4,
  },
  floatingChatButton: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    backgroundColor: '#1E90FF',
    padding: 16,
    borderRadius: 32,
    elevation: 6,
    zIndex: 10,
  },
});
