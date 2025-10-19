import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, ImageBackground, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const [pressedButton, setPressedButton] = useState(null); // เก็บปุ่มที่ถูกกด

  return (
    <ImageBackground
      source={require('./assets/bg02.gif')} // ปรับ path ตามไฟล์ของคุณ
      style={styles.background}
    >
      {/* ปุ่มย้อนกลับ */}
      <Pressable
        onPress={() => navigation.goBack()}
        style={styles.backButton}
      >
        <Text style={styles.backButtonText}>⬅️</Text>
      </Pressable>

      <ScrollView contentContainerStyle={styles.container}>
        
        {/* Categories Button */}
        <Pressable
          onPress={() => navigation.navigate('VocabScreen')}
          onPressIn={() => setPressedButton('categories')}
          onPressOut={() => setPressedButton(null)}
          style={({ pressed }) => [
            styles.button,
            (pressed || pressedButton === 'categories') && styles.buttonPressed,
          ]}
        >
          <Text style={[styles.buttonText, pressedButton === 'categories' && styles.buttonTextPressed]}>
            Lesson
          </Text>
        </Pressable>

        {/* Games Button */}
        <Pressable
          onPress={() => navigation.navigate('GameCategoryScreen')}
          onPressIn={() => setPressedButton('games')}
          onPressOut={() => setPressedButton(null)}
          style={({ pressed }) => [
            styles.button,
            (pressed || pressedButton === 'games') && styles.buttonPressed,
          ]}
        >
          <Text style={[styles.buttonText, pressedButton === 'games' && styles.buttonTextPressed]}>
            Games
          </Text>
        </Pressable>

      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    resizeMode: 'cover',
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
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
    width: '80%',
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
});
