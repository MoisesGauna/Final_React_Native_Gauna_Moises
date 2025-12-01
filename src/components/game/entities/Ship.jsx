import React from 'react';
import { View, Image, Dimensions } from 'react-native';
const { width } = Dimensions.get('window');

const shipAssets = {
  0: require('../../../../assets/naves/ship0.png'),
  1: require('../../../../assets/naves/ship1.png'),
  2: require('../../../../assets/naves/ship2.png'),
  3: require('../../../../assets/naves/ship3.png'),
  4: require('../../../../assets/naves/ship4.png'),
  5: require('../../../../assets/naves/ship5.png'),
};

const Ship = ({ position, size, shield, shipId }) => {
    const x = position.x - size / 2;
    const y = position.y - size / 2;
    
    const shieldSize = size * 1.5; 
    const shieldOffset = (shieldSize - size) / 2; 

    return (
        <View style={{ position: 'absolute', left: x, top: y, width: size, height: size }}>
            {shield > 0 && (
                <View
                    style={{
                        position: 'absolute',
                        left: -shieldOffset, 
                        top: -shieldOffset,
                        width: shieldSize,
                        height: shieldSize,
                        borderRadius: shieldSize / 2,
                        backgroundColor: 'rgba(0, 191, 255, 0.3)', 
                        borderWidth: 3,
                        borderColor: '#00BFFF', 
                        opacity: 0.8 + (shield / 2) * 0.2 
                    }}
                />
            )}
            
            <Image source={shipAssets[shipId] ?? shipAssets[0]} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
        </View>
    );
};

export default (selectedShip) => {
    const id = Number(selectedShip ?? 0);
    const baseBulletLevel = id === 1 ? 2 : 1; 
    
    let bulletLevel = 1; 
    if (selectedShip === 1) {
        bulletLevel = 2; 
    }
    
    return {
        ship: {
            position: { x: width / 2, y: 650 },
            size: 80,
            renderer: <Ship />,
            type: 'ship',
            lives: 3,
            fireRate: 500,
            lastShot: 0,
            baseBulletLevel,            
            bulletLevel: baseBulletLevel,
            shield: 0,
            maxShieldHits: 2,
            shootX2Active: false,
            speedX2Active: false,
            buffEndTime: 0,
            baseFireRate: 500,
            shipId: id,                 
        }
    };
};
