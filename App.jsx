import React, { useEffect } from 'react';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { store, initializeApp } from './src/redux/store';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import AuthStack from './src/navigations/AuthStack';
import AppNavigator from './src/navigations/AppNavigator';

const Bootstrap = () => {
  const dispatch = useDispatch();
  const dbInitialized = useSelector((s) => s.player.dbInitialized);

  useEffect(() => {
    dispatch(initializeApp());
  }, [dispatch]);

  const { user, isLoading: authLoading } = useAuth();

  if (authLoading || !dbInitialized) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#00ff00" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {user ? <AppNavigator /> : <AuthStack />}
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <Provider store={store}>
        <SafeAreaProvider>
          <Bootstrap />
          <StatusBar style="night" />
        </SafeAreaProvider>
      </Provider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'black',
  },
});
