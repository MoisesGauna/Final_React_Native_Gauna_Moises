import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { initializeApp } from '../../redux/store';


const HomeScreen = ({ navigation }) => {
    const { userProfile } = useAuth();
    useEffect(() => {
        try {
            initializeApp();
        } catch (error) {
            console.log("Error al inicializar la base de datos")
        }
    }, []);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>🌌 Bienvenido, Piloto {userProfile?.alias || 'Estelar'}</Text>
            <TouchableOpacity style={styles.navButton} onPress={() => navigation.navigate('Game')}>
                <Text style={styles.buttonText}>🕹️ Empezar Partida</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 25,
        backgroundColor: '#0A0A1F'
    },
    title: {
        fontSize: 22,
        color: '#00FF7F',
        fontWeight: 'bold',
        marginBottom: 40,
        textAlign: 'center'
    },
    navButton: {
        backgroundColor: '#1A1A3A',
        padding: 15,
        borderRadius: 8,
        width: '90%',
        marginVertical: 8,
        borderWidth: 1,
        borderColor: '#00FF7F'
    },
    buttonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'center'
    },
    logoutButton: {
        marginTop: 50,
        padding: 10,
        textAlign: 'center'
    },
});

export default HomeScreen;