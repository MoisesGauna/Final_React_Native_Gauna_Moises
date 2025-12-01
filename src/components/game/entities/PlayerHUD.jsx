import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons'; 

export const PlayerHUD = ({ lives, shield }) => {
    const hearts = Array(Math.max(0, lives)).fill(0);
    
    return (
        <View style={styles.container}>
            <View style={styles.lifeContainer}>
                {hearts.map((_, index) => (
                    <Ionicons key={index} name="heart" size={24} color="#FF6347" style={styles.iconSpacing} />
                ))}
            </View>
            {shield > 0 && (
                <View style={styles.shieldContainer}>
                    <Ionicons name="shield-half-outline" size={24} color="#00BFFF" />
                    <Text style={styles.shieldText}>x{shield}</Text>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 30, 
        right: 10,
        zIndex: 20,
        flexDirection: 'row',
        alignItems: 'center',
        padding: 8,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        borderRadius: 5,
    },
    lifeContainer: {
        flexDirection: 'row',
    },
    iconSpacing: {
        marginHorizontal: 2,
    },
    shieldContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: 10,
        paddingLeft: 10,
        borderLeftWidth: 1,
        borderLeftColor: '#333',
    },
    shieldText: {
        color: '#00BFFF',
        fontSize: 18,
        fontWeight: 'bold',
        marginLeft: 5,
    },
});

export default (props) => {
    return {
        renderer: <PlayerHUD />,
        lives: props.lives ?? 0,
        shield: props.shield ?? 0,
    };
};