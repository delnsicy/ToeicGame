import React, { useEffect, useState, useRef } from 'react';
import { 
  View, Text, TouchableOpacity, StyleSheet, 
  ImageBackground, Animated, Dimensions, KeyboardAvoidingView, Platform
} from 'react-native';
import * as Speech from 'expo-speech';
import { Audio } from 'expo-av';
import ConfettiCannon from 'react-native-confetti-cannon';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

export default function SpellingGame({ route, navigation }) {
  const categoryId = route?.params?.category_id || 1;
  const [words, setWords] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [inputText, setInputText] = useState('');
  const [shuffledLetters, setShuffledLetters] = useState([]);
  const [hint, setHint] = useState('');
  const [meaning, setMeaning] = useState('');
  const [selectedIndices, setSelectedIndices] = useState([]);
  const [showConfetti, setShowConfetti] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const rightSound = useRef(new Audio.Sound());
  const wrongSound = useRef(new Audio.Sound());
  const bgMusic = useRef(new Audio.Sound());
  const letterAnim = useRef([]);

  useEffect(() => {
    (async () => {
      await rightSound.current.loadAsync(require('./assets/right.mp3'));
      await wrongSound.current.loadAsync(require('./assets/wrong.mp3'));
      await bgMusic.current.loadAsync(require('./assets/gamemusic2.mp3'));
      await bgMusic.current.setIsLoopingAsync(true);
      await bgMusic.current.setVolumeAsync(0.1);
      await bgMusic.current.playAsync();
    })();

    return () => {
      rightSound.current.unloadAsync();
      wrongSound.current.unloadAsync();
      bgMusic.current.unloadAsync();
    };
  }, []);

  useEffect(() => {
    fetch(`http://10.145.56.178/ToeicGame/Words.php?category_id=${categoryId}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setWords(data.data);
          setMeaning(data.data[0].meaning);
          prepareLetters(data.data[0].word);
          setTimeout(() => speakWord(data.data[0].word), 500);
        }
      })
      .catch(err => console.log(err));
  }, [categoryId]);

  const speakWord = (word) => {
    Speech.speak(word, { language: 'en', pitch: 1, rate: 0.8 });
  };

  const prepareLetters = (word) => {
    const letters = word.split('');
    for (let i = letters.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [letters[i], letters[j]] = [letters[j], letters[i]];
    }
    setShuffledLetters(letters);
    letterAnim.current = letters.map(() => new Animated.Value(1));
    setInputText('');
    setSelectedIndices([]);
    setHint('_'.repeat(word.length));
  };

  const handleLetterPress = async (letter, index) => {
    if (selectedIndices.includes(index)) return;
    const correctWord = words[currentIndex].word.trim().toLowerCase();
    const expectedLetter = correctWord[inputText.length];

    Animated.sequence([
      Animated.timing(letterAnim.current[index], { toValue: 1.3, duration: 100, useNativeDriver: true }),
      Animated.timing(letterAnim.current[index], { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();

    if (letter.toLowerCase() === expectedLetter) {
      await rightSound.current.replayAsync();
      const newInput = inputText + letter;
      setInputText(newInput);
      setSelectedIndices([...selectedIndices, index]);

      let newHint = '';
      for (let i = 0; i < correctWord.length; i++) {
        newHint += i < newInput.length ? correctWord[i] : '_';
      }
      setHint(newHint);
    } else {
      await wrongSound.current.replayAsync();
      return;
    }

    if (inputText.length + 1 === correctWord.length) {
      setShowConfetti(true);
      Animated.sequence([
        Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 0, delay: 800, duration: 500, useNativeDriver: true }),
      ]).start();

      setTimeout(() => {
        setShowConfetti(false);
        nextWord();
      }, 1200);
    }
  };

  const nextWord = () => {
    if (currentIndex + 1 < words.length) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      setMeaning(words[nextIndex].meaning);
      prepareLetters(words[nextIndex].word);
      speakWord(words[nextIndex].word);
    } else {
      alert('🎉 เยี่ยมมาก! คุณทำครบทุกคำแล้ว 🎉');
      navigation.goBack();
    }
  };

  const handleReplaySound = () => speakWord(words[currentIndex].word);

  if (words.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>กำลังโหลดคำศัพท์...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ImageBackground source={require('./assets/bg07.gif')} style={styles.background}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>⬅️</Text>
        </TouchableOpacity>

        <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <Text style={styles.title}>🎧 Spelling Game</Text>
          <Text style={styles.instruction}>ฟังเสียง แล้วเลือกตัวอักษรให้ถูกต้อง</Text>

          <TouchableOpacity onPress={handleReplaySound} style={styles.soundButton}>
            <Text style={styles.soundText}>🔊 ฟังเสียงอีกครั้ง</Text>
          </TouchableOpacity>

          <Text style={styles.input}>{inputText}</Text>
          <Text style={styles.hintText}>{hint}</Text>
          <Text style={styles.meaningText}>คำแปล: {meaning}</Text>

          <View style={styles.lettersContainer}>
            {shuffledLetters.map((letter, index) => {
              if (selectedIndices.includes(index)) return null;
              return (
                <Animated.View key={index} style={{ transform: [{ scale: letterAnim.current[index] }] }}>
                  <TouchableOpacity onPress={() => handleLetterPress(letter, index)}>
                    <ImageBackground
                      source={require('./assets/bubble.png')}
                      style={{ width: 60, height: 60, justifyContent: 'center', alignItems: 'center', margin: 5 }}
                      imageStyle={{ resizeMode: 'contain' }}
                    >
                      <Text style={styles.letterText}>{letter}</Text>
                    </ImageBackground>
                  </TouchableOpacity>
                </Animated.View>
              );
            })}
          </View>

          {showConfetti && (
            <ConfettiCannon count={40} origin={{ x: width / 2, y: 0 }} fadeOut colors={['#4FC3F7','#81D4FA','#E1F5FE']} />
          )}
        </KeyboardAvoidingView>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  container: { flex: 1, padding: 20, width: '100%', alignItems: 'center' },
  backButton: { position: 'absolute', top: 40, left: 20, padding: 8, backgroundColor: 'transparent', zIndex: 10 },
  backButtonText: { fontSize: 20, color: '#fff', opacity: 0.7 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#01579B', marginTop: 30, marginBottom: 10 },
  instruction: { fontSize: 18, color: '#0277BD', marginBottom: 20, textAlign: 'center' },
  soundButton: { backgroundColor: '#4FC3F7', paddingVertical: 12, paddingHorizontal: 30, borderRadius: 25, marginBottom: 20, shadowColor: '#000', shadowOpacity: 0.25, shadowOffset: { width: 0, height: 3 }, shadowRadius: 4 },
  soundText: { color: '#fff', fontWeight: 'bold', fontSize: 18 },
  input: { width: '80%', minHeight: 60, backgroundColor: '#E1F5FE', borderRadius: 20, padding: 15, fontSize: 28, textAlign: 'center', marginBottom: 10, fontWeight: 'bold', color: '#01579B' },
  hintText: { fontSize: 24, color: '#0288D1', marginBottom: 10, letterSpacing: 4 },
  meaningText: { fontSize: 18, color: '#01579B', marginBottom: 20 },
  lettersContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  letterText: { fontSize: 22, fontWeight: 'bold', color: '#01579B' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#E0F7FA' },
  loadingText: { fontSize: 18, color: '#0277BD' },
});
