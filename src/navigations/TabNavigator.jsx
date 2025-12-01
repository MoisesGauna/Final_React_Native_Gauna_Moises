import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import HomeScreen from '../screens/Main/HomeScreen';
import ProfileScreen from '../screens/Main/ProfileScreen';
import RankingScreen from '../screens/Main/RankingScreen';
import MapScreen from '../screens/Main/MapScreen';

const Tab = createBottomTabNavigator();

const TabNavigator = () => {
    const insets = useSafeAreaInsets();

    return (
        <Tab.Navigator
            initialRouteName="HomeTab"
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarActiveTintColor: '#00FF7F',
                tabBarInactiveTintColor: '#999',
                tabBarStyle: {
                    backgroundColor: '#1A1A3A',
                    borderTopColor: '#00FF7F44',
                    height: 60 + insets.bottom,
                    paddingBottom: insets.bottom,
                    paddingTop: 10,
                },
                tabBarIcon: ({ color, size }) => {
                    let iconName;
                    if (route.name === 'HomeTab') iconName = 'home-outline';
                    else if (route.name === 'RankingTab') iconName = 'trophy-outline';
                    else if (route.name === 'MapTab') iconName = 'map-outline';
                    else if (route.name === 'ProfileTab') iconName = 'person-circle-outline';
                    
                    return <Ionicons name={iconName} size={size} color={color} />;
                },
            })}
        >
            <Tab.Screen name="HomeTab" component={HomeScreen} options={{ title: 'Home' }} />
            <Tab.Screen name="RankingTab" component={RankingScreen} options={{ title: 'Ranking' }} />
            <Tab.Screen name="MapTab" component={MapScreen} options={{ title: 'Mapa' }} />
            <Tab.Screen name="ProfileTab" component={ProfileScreen} options={{ title: 'Perfil' }} />
        </Tab.Navigator>
    );
};

export default TabNavigator;