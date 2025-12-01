import React from 'react';
import { View } from 'react-native';

const Bullet = ({ position, size }) => {
    const x = position.x - size.width / 2;
    const y = position.y - size.height / 2;

    return (
        <View
            style={{
                position: 'absolute',
                left: x,
                top: y,
                width: size.width,
                height: size.height,
                backgroundColor: 'red',
                borderRadius: 2,
            }}
        />
    );
};

export default (props) => {
    return {
        position: props.position,
        size: { width: 5, height: 15 },
        speed: -15,
        type: 'bullet',
        ownerId: props.ownerId,
        renderer: <Bullet />,
    };
};