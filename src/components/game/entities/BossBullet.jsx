import React from 'react';
import { View } from 'react-native';

const BossBullet = ({ position, size }) => {
    const x = position.x - size.width / 2;
    const y = position.y - size.height / 2;

    return (
        <View style={{ position: 'absolute', left: x, top: y, width: size.width, height: size.height }}>
            <View
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    backgroundColor: 'rgba(255, 69, 0, 0.5)',
                    borderRadius: 10,
                }}
            />
            <View
                style={{
                    position: 'absolute',
                    top: 2,
                    left: 4,
                    width: size.width - 8,
                    height: size.height - 4,
                    backgroundColor: '#FFD700',
                    borderRadius: 10,
                }}
            />
        </View>
    );
};

export default (props) => {
    return {
        position: props.position,
        size: { width: 20, height: 50 }, 
        speed: 8, 
        type: 'bossBullet', 
        renderer: <BossBullet />,
    };
};