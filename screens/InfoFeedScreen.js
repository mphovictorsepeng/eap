import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Image,
  TouchableOpacity,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { FontAwesome5 } from '@expo/vector-icons';

// Import JSON data (adjust path if needed)
import infoFeedData from './data/infoFeedData.json';

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toDateString();
}

export default function InfoFeedScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { category } = route.params;

  // Get posts for the selected category or empty array
  const posts = infoFeedData[category] || [];

  const renderPost = ({ item }) => (
    <View style={styles.postCard}>
      {item.image && (
        <Image source={{ uri: item.image }} style={styles.postImage} />
      )}
      <View style={styles.postContent}>
        <Text style={styles.postTitle}>{item.title}</Text>
        <Text style={styles.postAuthor}>{item.author}</Text>
        <Text style={styles.postDate}>{formatDate(item.date)}</Text>
        <Text style={styles.postSnippet}>{item.content}</Text>
        <TouchableOpacity
          style={styles.readMoreBtn}
          onPress={() => alert('Read More clicked for: ' + item.title)}
        >
          <Text style={styles.readMoreText}>Read More</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1,marginTop:50 }}>
      {/* Back button */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <FontAwesome5 name="arrow-left" size={22} color="#1E90FF" />
        <Text style={styles.backButtonText}>Back</Text>
      </TouchableOpacity>

      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={renderPost}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        style={{ marginTop: 10 }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              No posts available for "{category}"
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#121212',
    paddingBottom: 30,
  },
  postCard: {
    backgroundColor: '#1E1E1E',
    borderRadius: 10,
    marginBottom: 20,
    overflow: 'hidden',
    elevation: 3,
  },
  postImage: {
    width: '100%',
    height: 180,
  },
  postContent: {
    padding: 12,
  },
  postTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  postAuthor: {
    color: '#ccc',
    fontSize: 14,
    fontStyle: 'italic',
  },
  postDate: {
    color: '#666',
    fontSize: 12,
    marginBottom: 10,
  },
  postSnippet: {
    color: '#ddd',
    fontSize: 15,
    marginBottom: 12,
  },
  readMoreBtn: {
    alignSelf: 'flex-start',
    backgroundColor: '#1E90FF',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  readMoreText: {
    color: '#fff',
    fontWeight: '600',
  },
  emptyContainer: {
    marginTop: 50,
    alignItems: 'center',
  },
  emptyText: {
    color: '#888',
    fontSize: 16,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    
  },
  backButtonText: {
    color: '#1E90FF',
    fontSize: 18,
    marginLeft: 8,
  },
});
