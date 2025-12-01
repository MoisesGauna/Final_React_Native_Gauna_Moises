import React from 'react';
import { View, Image, StyleSheet } from 'react-native';

const POWERUP_IMAGES = {
    SHIELD: require('../../../../assets/shield.png'),
    SHOOT_X2: require('../../../../assets/shoot.png'),
    SPEED_X2: require('../../../../assets/speed.png'),
};

const PowerUp = ({ position, size, powerUpType }) => { 
    const x = position.x - size / 2;
    const y = position.y - size / 2;

    const imageSource = POWERUP_IMAGES[powerUpType]; 

    return (
        <View style={{ 
            ...styles.powerUpContainer, 
            left: x, 
            top: y, 
            width: size, 
            height: size 
        }}>
            <Image
                source={imageSource}
                style={styles.powerUpImage}
                resizeMode="contain"
            />
        </View>
    );
};

export default (props) => {
    const types = ['SHIELD', 'SHOOT_X2', 'SPEED_X2'];
    const randomType = types[Math.floor(Math.random() * types.length)];

    return {
        position: props.position,
        size: 80,
        speed: 6,
        type: 'powerup', 
        powerUpType: randomType,
        renderer: <PowerUp type={props.type} powerUpType={randomType} />, 
    };
};

const styles = StyleSheet.create({
    powerUpContainer: {
        position: 'absolute',
        alignItems: 'center',
        justifyContent: 'center',
    },
    powerUpImage: {
        width: '100%',
        height: '100%',
    }
});