import React, { useEffect, useState } from 'react';
import { View, Text, Animated } from 'react-native';

const LevelUpDisplay = ({ level }) => {
    const [fadeAnim] = useState(new Animated.Value(0));

    useEffect(() => {
        Animated.sequence([
            Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
            Animated.delay(1000),
            Animated.timing(fadeAnim, { toValue: 0, duration: 500, useNativeDriver: true })
        ]).start();
    }, []);

    return (
        <Animated.View
            style={{
                position: 'absolute',
                top: '40%',
                left: 0,
                right: 0,
                alignItems: 'center',
                opacity: fadeAnim,
                zIndex: 10
            }}
        >
            <Text style={{ fontSize: 40, fontWeight: 'bold', color: '#00FF7F', textShadowColor: 'black', textShadowRadius: 10 }}>
                ⚠️ NIVEL {level} ⚠️
            </Text>
        </Animated.View>
    );
};

export default (props) => {
    return {
        level: props.level,
        renderer: <LevelUpDisplay level={props.level} />,
        timeToLive: 2000,
        createdAt: Date.now()
    };
};