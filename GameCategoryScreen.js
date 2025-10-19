import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, ImageBackground, Pressable, StyleSheet, ActivityIndicator, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

export default function GameCategoryScreen({ navigation }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pressedButton, setPressedButton] = useState(null);

  useEffect(() => {
    fetch('http://10.145.56.178/ToeicGame/Vocab.php')
      .then(response => response.json())
      .then(data => {
        if (data.success) {
          setCategories(data.data);
        }
        setLoading(false);
      })
      .catch(error => {
        console.error('Error fetching categories:', error);
        setLoading(false);
      });
  }, []);

  const handleSelectCategory = (category) => {
    navigation.navigate('GameScreen', {
      category_id: category.id,
      category_name: category.name,
    });
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6a0dad" />
      </View>
    );
  }

  return (
    <ImageBackground
      source={require('./assets/bg03.gif')}
      style={styles.background}
    >
      {/* ✅ ปุ่มย้อนกลับแบบเดียวกับหน้า VocabScreen */}
      <Pressable
        onPress={() => navigation.goBack()}
        style={styles.backButton}
      >
        <Text style={styles.backButtonText}>⬅️</Text>
      </Pressable>

      <View style={styles.container}>
        <Text style={styles.title}>Select a Category</Text>
        <FlatList
          data={categories}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => handleSelectCategory(item)}
              onPressIn={() => setPressedButton(item.id)}
              onPressOut={() => setPressedButton(null)}
              style={({ pressed }) => [
                styles.button,
                (pressed || pressedButton === item.id) && styles.buttonPressed,
              ]}
            >
              <Text style={[styles.buttonText, pressedButton === item.id && styles.buttonTextPressed]}>
                {item.name}
              </Text>
            </Pressable>
          )}
        />
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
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
  container: { flex: 1, alignItems: 'center', paddingTop: 50 },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 30,
    color: '#fff',
    textShadowColor: 'rgba(0,0,0,0.7)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 2,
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
  buttonPressed: {
    backgroundColor: '#05316c',
    borderLeftColor: '#05316c',
    borderTopColor: '#05316c',
    borderRightColor: '#05316c',
    borderBottomColor: '#05316c',
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '900',
    color: 'black',
    fontFamily: 'Courier New',
  },
  buttonTextPressed: {
    color: 'white',
  },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
