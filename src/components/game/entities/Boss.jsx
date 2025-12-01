import React from 'react';
import { View, Image } from 'react-native';

const Boss = ({ position, size, health, maxHealth }) => {
    const x = position.x - size.width / 2;
    const y = position.y - size.height / 2;
    
    const healthPercentage = (health / maxHealth) * 100;

    return (
        <View style={{ position: 'absolute', left: x, top: y, width: size.width, height: size.height, alignItems: 'center' }}>
            <View style={{ width: '80%', height: 15, backgroundColor: 'red', marginBottom: 5, borderWidth: 2, borderColor: 'white', borderRadius: 5 }}>
                <View style={{ width: `${healthPercentage}%`, height: '100%', backgroundColor: '#00FF7F', borderRadius: 3 }} />
            </View>
            <Image 
                source={require('../../../../assets/bossUno.png')} 
                style={{ width: '100%', height: '100%' }} 
                resizeMode="contain" 
            />
        </View>
    );
};

export default (props) => {
    return {
        position: props.position,
        size: { width: 200, height: 200 }, 
        health: 100, 
        maxHealth: 100,
        speed: 2,
        direction: 1,
        type: 'boss',
        renderer: <Boss />,
        fireRate: 1200,
        lastShot: Date.now() + 2000
    };
};