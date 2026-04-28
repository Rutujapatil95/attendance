// SplashScreen.js
import React, { useEffect } from "react";
import { View, Text } from "react-native";

const SplashScreen = ({ navigation }) => {
  useEffect(() => {
    setTimeout(() => {
      navigation.replace("Login");
    }, 2000);
  }, []);

  return (
    <View style={{ flex:1, justifyContent:"center", alignItems:"center" }}>
      <Text style={{ fontSize:24 }}>GBN</Text>
    </View>
  );
};

export default SplashScreen;