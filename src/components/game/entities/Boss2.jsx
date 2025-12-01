import React from 'react';
import { View, Image } from 'react-native';

const Boss2 = ({ position, size, health, maxHealth }) => {
    const x = position.x - size.width / 2;
    const y = position.y - size.height / 2;
    
    const healthPercentage = (health / maxHealth) * 100;

    return (
        <View style={{ 
            position: 'absolute', 
            left: x, 
            top: y, 
            width: size.width, 
            height: size.height, 
            alignItems: 'center',
            justifyContent: 'center'
        }}>
            <View style={{ 
                position: 'absolute',
                top: -20,
                width: size.width, 
                height: 15, 
                backgroundColor: 'red', 
                borderWidth: 2, 
                borderColor: 'white', 
                borderRadius: 5 
            }}>
                <View style={{ 
                    width: `${healthPercentage}%`, 
                    height: '100%', 
                    backgroundColor: '#FFD700', 
                    borderRadius: 3 
                }} />
            </View>
            
            <Image 
                source={require('../../../../assets/BossDos.png')} 
                style={{ width: '100%', height: '100%' }} 
                resizeMode="contain" 
            />
        </View>
    );
};

export default (props) => {
    return {
        position: { x: props.position?.x ?? 0, y: props.position?.y ?? 0 },
        size: { width: 220, height: 220 }, 
        health: 180,
        maxHealth: 180,
        speed: 3,
        direction: -1,
        type: 'boss2',
        renderer: <Boss2 />,
        fireRate: 800,
        lastShot: Date.now() + 1000 
    };
};
