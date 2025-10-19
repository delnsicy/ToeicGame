import React, { useEffect, useState, useRef } from 'react';
import { 
  View, Text, TouchableOpacity, StyleSheet, Animated, Modal, Dimensions, 
  ImageBackground, Image 
} from 'react-native';
import { Audio } from 'expo-av';
import ConfettiCannon from 'react-native-confetti-cannon';

const { width, height } = Dimensions.get('window');

export default function WaterQuiz({ route, navigation }) {
  const categoryId = route?.params?.category_id || 1;
  const [words, setWords] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [options, setOptions] = useState([]);
  const [timer, setTimer] = useState(12);
  const [showConfetti, setShowConfetti] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [showLetsGo, setShowLetsGo] = useState(true);
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [awaitingChoice, setAwaitingChoice] = useState(false);
  const [life, setLife] = useState(1);

  const timerRef = useRef(null);
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const btnAnim = useRef(new Animated.Value(1)).current;

  const correctSound = useRef(new Audio.Sound());
  const wrongSound = useRef(new Audio.Sound());
  const letGoSound = useRef(new Audio.Sound());
  const bgMusic = useRef(new Audio.Sound());

  const maxTime = 10;
  const waterHeight = useRef(new Animated.Value(height)).current;
  const fishHeight = 80;
  const fishX = useRef(new Animated.Value(0)).current;

  // โหลดเสียง
  useEffect(() => {
    (async () => {
      await correctSound.current.loadAsync(require('./assets/correct.mp3'));
      await wrongSound.current.loadAsync(require('./assets/gameover.mp3'));
      await letGoSound.current.loadAsync(require('./assets/letgo.mp3'));
      await bgMusic.current.loadAsync(require('./assets/gamemusic.mp3'));
      bgMusic.current.setIsLoopingAsync(true);

      await letGoSound.current.replayAsync();
      Animated.spring(scaleAnim, { toValue: 1, friction: 4, useNativeDriver: true }).start();

      letGoSound.current.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish) {
          setTimeout(() => {
            setGameStarted(true);
            setShowLetsGo(false);
            bgMusic.current.replayAsync();
          }, 800);
          letGoSound.current.setOnPlaybackStatusUpdate(null);
        }
      });
    })();

    return () => {
      bgMusic.current.stopAsync();
      bgMusic.current.unloadAsync();
    };
  }, []);

  // ดึงคำศัพท์
  useEffect(() => {
    fetch(`http://10.145.56.178/ToeicGame/Words.php?category_id=${categoryId}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) setWords(shuffleArray(data.data));
      })
      .catch(err => console.log(err));
  }, [categoryId]);

  // ว่ายน้ำซ้ายขวา
  useEffect(() => {
    if (!gameStarted) return;
    const loopSwim = () => {
      Animated.sequence([
        Animated.timing(fishX, {
          toValue: width - fishHeight - 30,
          duration: 5000,
          useNativeDriver: false,
        }),
        Animated.timing(fishX, {
          toValue: 0,
          duration: 5000,
          useNativeDriver: false,
        }),
      ]).start(() => loopSwim());
    };
    loopSwim();
  }, [gameStarted]);

  // จัดการคำถามและน้ำลด
  useEffect(() => {
    if (!gameStarted || words.length === 0 || awaitingChoice) return;

    setTimer(maxTime);
    setLife(1);
    waterHeight.setValue(height);

    Animated.timing(waterHeight, {
      toValue: 0,
      duration: maxTime * 1000,
      useNativeDriver: false,
    }).start(async ({ finished }) => {
      if (finished) {
        setLife(0);
        await wrongSound.current.replayAsync();
        showAlert('หมดเวลา 😢', false);
        setAwaitingChoice(true);
      }
    });

    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    generateOptions();

    return () => clearInterval(timerRef.current);
  }, [currentIndex, words, gameStarted, awaitingChoice]);

  const shuffleArray = (array) => {
    let arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  const generateOptions = () => {
    if (currentIndex >= words.length) return;
    const correct = words[currentIndex];
    const others = words.filter((_, i) => i !== currentIndex);
    const wrong = others[Math.floor(Math.random() * others.length)];
    setOptions(shuffleArray([correct, wrong]));
  };

  const animateButton = () => {
    btnAnim.setValue(1);
    Animated.sequence([
      Animated.timing(btnAnim, { toValue: 1.1, duration: 100, useNativeDriver: true }),
      Animated.timing(btnAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();
  };

  const showAnswer = async (isCorrect) => {
    clearInterval(timerRef.current);
    const correctWord = words[currentIndex].word;

    if (isCorrect) {
      await correctSound.current.replayAsync();
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 2000);
      setTimeout(() => nextQuestion(), 800);
    } else {
      await wrongSound.current.replayAsync();
      showAlert(`ผิด! คำตอบที่ถูกคือ: ${correctWord}`, false);
      setAwaitingChoice(true);
    }
  };

  const nextQuestion = () => {
    if (currentIndex + 1 < words.length) setCurrentIndex(currentIndex + 1);
    else {
      showAlert('🎉 จบเกมแล้ว! คุณทำครบทุกคำแล้ว 🎉', false);
      setAwaitingChoice(true);
    }
  };

  const handleSelect = (option) => {
    animateButton();
    const correctWord = words[currentIndex].word;
    if (option.word === correctWord) showAnswer(true);
    else showAnswer(false);
  };

  const showAlert = (message) => {
    setAlertMessage(message);
    setAlertVisible(true);
  };

  const handlePlayAgain = () => {
    setCurrentIndex(0);
    setAlertVisible(false);
    setAwaitingChoice(false);
    setLife(1);
    waterHeight.setValue(height);
  };

  const handleEndGame = () => navigation.goBack();

  if (words.length === 0)
    return (
      <View style={[styles.container, { backgroundColor: '#e0f7fa' }]}>
        <Text style={{ fontSize:18, color:'#01579B' }}>กำลังโหลดคำศัพท์...</Text>
      </View>
    );

  if (showLetsGo)
    return (
      <View style={[styles.container, { backgroundColor: '#e0f7fa' }]}>
        <Animated.Text style={[styles.countdownText, { transform: [{ scale: scaleAnim }] }]}>
          Let's Go 🌊
        </Animated.Text>
      </View>
    );

  return (
    <View style={{ flex: 1 }}>
      {/* น้ำอยู่ใต้พื้นหลัง */}
      <Animated.View style={[styles.water, { height: waterHeight }]} />

      <ImageBackground source={require('./assets/BG.png')} style={styles.container}>
        {/* ชื่อเกม */}
        <Text style={styles.title}>🎯 Matching Game</Text>
        <Text style={styles.instruction}>จับคู่คำศัพท์ให้ตรงกับคำแปล</Text>

        {/* ตัวละครและคำถาม */}
        <Text style={styles.timer}>⏰ {timer} วิ</Text>
        <Text style={styles.meaning}>💧 {words[currentIndex].meaning}</Text>

        {life > 0 && (
          <Animated.Image
            source={require('./assets/pinkfish.gif')}
            style={{
              width: fishHeight,
              height: fishHeight,
              position: 'absolute',
              bottom: Animated.divide(waterHeight, 2),
              left: fishX,
              opacity: life,
            }}
          />
        )}

        {options.map((option, idx) => (
          <Animated.View key={idx} style={{ transform: [{ scale: btnAnim }] }}>
            <TouchableOpacity style={styles.option} onPress={() => handleSelect(option)}>
              <Text style={styles.optionText}>{['🐠', '🐬'][idx % 2]} {option.word}</Text>
            </TouchableOpacity>
          </Animated.View>
        ))}

        {/* Confetti */}
        {showConfetti && (
          <ConfettiCannon
            count={40}
            origin={{ x: width / 2, y: 0 }}
            fadeOut
            colors={['#4FC3F7','#81D4FA','#E1F5FE']}
          />
        )}

        {/* ปุ่มย้อนกลับ */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>🔙 กลับ</Text>
        </TouchableOpacity>

        {/* Alert Modal */}
        <Modal transparent visible={alertVisible} animationType="fade">
          <View style={styles.modalBackground}>
            <View style={styles.alertBox}>
              <Text style={styles.alertText}>{alertMessage}</Text>
              <View style={{ flexDirection:'row', justifyContent:'space-between', width:'100%' }}>
                <TouchableOpacity onPress={handlePlayAgain} style={[styles.alertButton, { backgroundColor:'#00BCD4' }]}>
                  <Text style={styles.alertButtonText}>เล่นใหม่</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleEndGame} style={[styles.alertButton, { backgroundColor:'#0288D1' }]}>
                  <Text style={styles.alertButtonText}>ออก</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, justifyContent:'center', alignItems:'center' },
  timer: { fontSize:20, fontWeight:'bold', marginBottom:10, color:'#0277BD' },
  meaning: { fontSize:22, fontWeight:'600', marginBottom:25, textAlign:'center', color:'#01579B' },
  option: {
    width:250, padding:15, backgroundColor:'#00BCD4',
    marginVertical:8, borderRadius:15,
    shadowColor:'#000', shadowOpacity:0.3, shadowOffset:{width:0,height:3}, shadowRadius:4,
  },
  optionText: { color:'#fff', fontSize:18, fontWeight:'bold', textAlign:'center' },
  countdownText: { fontSize:70, fontWeight:'bold', color:'#0288D1' },
  water: { position:'absolute', bottom:0, width:'100%', backgroundColor:'#80deea' },
  backButton: {
    position: 'absolute',
    top: 40,
    left: 20,
    padding: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 10,
    zIndex: 20,
  },
  backButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  modalBackground: { flex:1, justifyContent:'center', alignItems:'center', backgroundColor:'rgba(0,105,148,0.5)' },
  alertBox: { width:300, padding:20, backgroundColor:'#E1F5FE', borderRadius:20, alignItems:'center' },
  alertText: { fontSize:18, fontWeight:'bold', color:'#0277BD', marginBottom:15, textAlign:'center' },
  alertButton: { padding:10, borderRadius:10, width:120, alignItems:'center', marginHorizontal:5 },
  alertButtonText: { color:'#fff', textAlign:'center', fontWeight:'bold', fontSize:16 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#01579B', marginTop: 50, marginBottom: 10, textAlign:'center' },
  instruction: { fontSize: 18, color: '#0277BD', marginBottom: 20, textAlign: 'center' },
});
