import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import StartScreen from './StartScreen';
import HomeScreen from './HomeScreen';
import VocabScreen from './VocabScreen';
import GameCategoryScreen from './GameCategoryScreen';
import GameScreen from './GameScreen'; 
import MatchingGame from './MatchingGame';
import SpellingGame from './SpellingGame';
import WordsScreen from './WordsScreen';


const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="StartScreen" component={StartScreen} />
        <Stack.Screen name="HomeScreen" component={HomeScreen} />
        <Stack.Screen name="VocabScreen" component={VocabScreen} />
        <Stack.Screen name="WordsScreen" component={WordsScreen} />
        <Stack.Screen name="GameCategoryScreen" component={GameCategoryScreen} />
        <Stack.Screen name="GameScreen" component={GameScreen} />
        <Stack.Screen name="MatchingGame" component={MatchingGame} />
        <Stack.Screen name="SpellingGame" component={SpellingGame} />
        
      </Stack.Navigator>
    </NavigationContainer>
  );
}
