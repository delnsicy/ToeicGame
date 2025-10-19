import React, { useEffect, useState } from 'react';
import { 
  View, Text, FlatList, ActivityIndicator, StyleSheet, 
  SafeAreaView, ImageBackground, TouchableOpacity, Pressable 
} from 'react-native';
import * as Speech from 'expo-speech';
import { Ionicons } from '@expo/vector-icons';

const WordsScreen = ({ route, navigation }) => {
  const { categoryId, categoryName } = route.params;
  const [words, setWords] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWords = async () => {
    try {
      const response = await fetch(`http://10.145.56.178/ToeicGame/Words.php?category_id=${categoryId}`);
      const json = await response.json();
      if (json.success) {
        setWords(json.data);
      } else {
        alert('Error: ' + json.error);
      }
    } catch (error) {
      console.error(error);
      alert('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWords();
  }, []);

  const speakWord = (word) => {
    Speech.speak(word, {
      language: 'en',
      pitch: 1.0,
      rate: 0.9,
    });
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.wordRow}>
        <Text style={styles.word}>{item.word}</Text>
        <TouchableOpacity onPress={() => speakWord(item.word)}>
          <Ionicons name="volume-high" size={24} color="#00ffcc" />
        </TouchableOpacity>
      </View>
      <Text style={styles.pronounce}>{item.pronunciation}</Text>
      <Text style={styles.meaning}>{item.meaning}</Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#00ffcc" />
      </View>
    );
  }

  return (
    <ImageBackground source={require('./assets/bg04.jpg')} style={styles.background}>
      {/* ปุ่มย้อนกลับ */}
      <Pressable onPress={() => navigation.goBack()} style={styles.backButton}>
        <Text style={styles.backButtonText}>⬅️</Text>
      </Pressable>

      <SafeAreaView style={styles.overlay}>
        <Text style={styles.title}>{categoryName}</Text>
        <FlatList
          data={words}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      </SafeAreaView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: { 
    flex: 1, 
    resizeMode: 'cover' 
  },
  overlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.3)', // เข้มขึ้นเพื่อให้ข้อความอ่านง่าย
    paddingHorizontal: 16, 
    paddingTop: 60 
  },
  loader: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    backgroundColor: '#000' 
  },
  backButton: {
    position: 'absolute',
    top: 40,
    left: 20,
    padding: 8,
    backgroundColor: 'transparent',
    zIndex: 10,
  },
  backButtonText: {
    fontSize: 20,
    color: '#fff',
    opacity: 0.7,
  },
  title: { 
    fontSize: 28, 
    fontWeight: 'bold', 
    color: '#00ffcc', 
    textAlign: 'center', 
    marginBottom: 20 
  },
  card: { 
    backgroundColor: 'rgba(20, 45, 95, 0.75)', // สีทึบขึ้นเพื่อให้อ่านง่าย
    padding: 20, 
    marginBottom: 12, 
    borderRadius: 15, 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.2)', 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.5, 
    shadowRadius: 6, 
    elevation: 6 
  },
  wordRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center' 
  },
  word: { 
    fontSize: 22, 
    color: '#fff', 
    fontWeight: '800' 
  },
  pronounce: { 
    fontSize: 16, 
    color: '#a8e6ff', 
    marginTop: 4 
  },
  meaning: { 
    fontSize: 18, 
    color: '#ffffff', 
    marginTop: 6 
  },
});

export default WordsScreen;
