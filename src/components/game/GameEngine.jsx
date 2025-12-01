import React from 'react';
import { GameEngine } from 'react-native-game-engine';
import { Dimensions, StatusBar } from 'react-native';
import ShipFactory from './entities/Ship';
import MovementSystem from './systems/MovementSystem';
import PhysicsSystem from './systems/PhysicsSystem'; 
import SpawningSystem from './systems/SpawningSystem';
import { default as Asteroid } from './entities/Asteroid';
import { useSelector } from 'react-redux';

import PlayerHUDFactory, { PlayerHUD } from './entities/PlayerHUD'; 
import HUDSyncSystem from './systems/HUDSyncSystem'; 

const { width, height } = Dimensions.get('window');

const MyGameEngine = () => {
    const selectedShip = useSelector((state) => state.player.selectedShip ?? 0);
    const ship = initialEntities.ship;

    const initialEntities = ShipFactory(selectedShip);

    initialEntities.hud = PlayerHUDFactory({ 
        lives: ship.lives || 0, 
        shield: ship.shield || 0,
    });
    
    initialEntities.asteroid1 = {
        position: { x: width / 2, y: 0 },
        size: 40,
        renderer: <Asteroid position={{ x: width / 2, y: 0 }} size={40} />,
        type: 'asteroid',
        speed: 4, 
    };

    return (
        <GameEngine
            style={{ flex: 1, backgroundColor: 'black' }}
            systems={[MovementSystem, PhysicsSystem, SpawningSystem, HUDSyncSystem]}
            entities={initialEntities}
        >
            <StatusBar hidden={true} />
        </GameEngine>
    );
};

export default MyGameEngine;