import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View, Image, ImageBackground, Animated, Pressable, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

export default function StartScreen({ navigation }) {
  const floatAnim = useRef(new Animated.Value(0)).current;
  const [isPressed, setIsPressed] = useState(false);

  useEffect(() => {
    // โลโก้ลอยขึ้น-ลงแบบต่อเนื่อง
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 2000, // ขึ้น 2 วินาที
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2000, // ลง 2 วินาที
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const translateY = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -15], // ลอยขึ้น 15px
  });

  const scale = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.05], // ขยายเล็กน้อย
  });

  return (
    <ImageBackground 
      source={require('./assets/bg01.gif')} 
      style={styles.background}
    >
      <View style={styles.container}>
        <Animated.Image 
          source={require('./assets/logo01.png')} 
          style={[styles.logo, { transform: [{ translateY }, { scale }] }]} 
          resizeMode="contain"
        />

        <Pressable
          onPress={() => navigation.navigate('HomeScreen')}
          onPressIn={() => setIsPressed(true)}
          onPressOut={() => setIsPressed(false)}
          style={({ pressed }) => [
            styles.button,
            (pressed || isPressed) && styles.buttonPressed,
          ]}
        >
          <Text style={[styles.buttonText, isPressed && styles.buttonTextPressed]}>
            START
          </Text>
        </Pressable>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 100,
  },
  logo: {
    width: width * 0.8,
    height: width * 0.8,
    marginBottom: 0,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 40,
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
