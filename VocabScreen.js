import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet, Pressable, ImageBackground, SafeAreaView, Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

const VocabScreen = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pressedButton, setPressedButton] = useState(null);
  const navigation = useNavigation();

  const fetchCategories = async () => {
    try {
      const response = await fetch('http://10.145.56.178/ToeicGame/Vocab.php'); 
      const json = await response.json();
      if (json.success) {
        setCategories(json.data);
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
    fetchCategories();
  }, []);

  const handlePress = (item) => {
    navigation.navigate('WordsScreen', {
      categoryId: item.id,
      categoryName: item.name,
    });
  };

  const renderItem = ({ item }) => (
    <Pressable
      onPress={() => handlePress(item)}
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
  );

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#00ffcc" />
      </View>
    );
  }

  return (
    <ImageBackground source={require('./assets/bg03.gif')} style={styles.background}>
      
      {/* ปุ่มย้อนกลับ */}
      <Pressable
        onPress={() => navigation.goBack()}
        style={styles.backButton}
      >
        <Text style={styles.backButtonText}>⬅️</Text>
      </Pressable>

      <SafeAreaView style={styles.overlay}>
        <Text style={styles.title}>Vocabulary Categories</Text>
        <FlatList
          data={categories}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.row}
        />
      </SafeAreaView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: { flex: 1, resizeMode: 'cover' },
  overlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.5)', 
    paddingHorizontal: 16, 
    paddingTop: 40, 
    alignItems: 'center' 
  },
  loader: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    backgroundColor: '#000' 
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#00ffcc',
    textAlign: 'center',
    marginBottom: 30,
    textShadowColor: 'rgba(0,0,0,0.7)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 2,
  },
  listContent: {
    paddingBottom: 20,
    alignItems: 'center',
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
    textAlign: 'center',
  },
  buttonTextPressed: {
    color: 'white',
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
});

export default VocabScreen;
