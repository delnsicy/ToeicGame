import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Pressable, ImageBackground, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

export default function GameScreen({ route, navigation }) {
  const { category_id, category_name } = route.params;
  const [words, setWords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`http://10.145.56.178/ToeicGame/Words.php?category_id=${category_id}`)
      .then(response => response.json())
      .then(data => {
        const wordsData = data.data || [];
        setWords(wordsData.sort(() => Math.random() - 0.5));
        setLoading(false);
      })
      .catch(error => {
        console.error(error);
        setWords([]);
        setLoading(false);
      });
  }, [category_id]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6a0dad" />
      </View>
    );
  }

  const renderButton = (title, screenName) => (
    <Pressable
      onPress={() =>
        navigation.navigate(screenName, {
          category_id: category_id,
          category_name: category_name,
        })
      }
      style={styles.button}
    >
      <Text style={styles.buttonText}>{title}</Text>
    </Pressable>
  );

  return (
    <ImageBackground source={require('./assets/bg02.gif')} style={styles.background}>
      {/* ปุ่มย้อนกลับไม่เด่น */}
      <Pressable
        onPress={() => navigation.goBack()}
        style={styles.backButton}
      >
        <Text style={styles.backButtonText}>⬅️</Text>
      </Pressable>

      <View style={styles.container}>
        <Text style={styles.title}>Category: {category_name}</Text>
        <Text style={styles.subtitle}>Choose your game</Text>
        {renderButton('✏️ Spelling Game', 'SpellingGame')}
        {renderButton('🧩 Matching Game', 'MatchingGame')}
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  backButton: {
    position: 'absolute',
    top: 40,
    left: 20,
    padding: 8,
    backgroundColor: 'transparent', // ไม่มีพื้นหลัง
    zIndex: 10,
  },
  backButtonText: {
    fontSize: 20,
    color: '#fff', // ตัวอักษรขาว
    opacity: 0.7, // โปร่ง ๆ ไม่เด่น
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#fff',
    textShadowColor: 'rgba(0,0,0,0.7)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 2,
  },
  subtitle: {
    fontSize: 18,
    marginBottom: 30,
    color: '#fff',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
  },
  button: {
    paddingVertical: 14,
    paddingHorizontal: 50,
    backgroundColor: 'rgb(223, 223, 223)',
    borderLeftWidth: 3,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderBottomWidth: 3,
    borderLeftColor: 'white',
    borderTopColor: 'white',
    borderRightColor: 'gray',
    borderBottomColor: 'gray',
    borderRadius: 0,
    fontFamily: 'Courier New',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
    width: width * 0.8,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 0,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '900',
    color: 'black',
    fontFamily: 'Courier New',
    textAlign: 'center',
  },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
