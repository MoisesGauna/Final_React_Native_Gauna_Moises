import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import TabNavigator from './TabNavigator';
import GameScreen from '../screens/Main/GameScreen';

const Stack = createStackNavigator();

const AppNavigator = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="MainTabs" component={TabNavigator} /> 
        <Stack.Screen name="Game" component={GameScreen} /> 
    </Stack.Navigator>
);

export default AppNavigator;