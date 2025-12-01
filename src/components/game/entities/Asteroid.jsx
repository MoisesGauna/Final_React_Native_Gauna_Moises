import React from 'react';
import { View, Image } from 'react-native';

const Asteroid = ({ position, size }) => {
    const x = position.x - size / 2;
    const y = position.y - size / 2;

    return (
        <View
            style={{
                position: 'absolute',
                left: x,
                top: y,
                width: size,
                height: size,
            }}
        >
            <Image
                source={require('../../../../assets/asteroid.png')}
                style={{ width: '100%', height: '100%' }}
                resizeMode="contain"
            />
        </View>
    );
};

export default (props) => {
    const randomSize = props.size || Math.floor(Math.random() * 50) + 30;
    return {
        position: props.position,
        size: randomSize, 
        speed: props.speed || 3,
        type: 'asteroid',
        renderer: <Asteroid />,
    };
};