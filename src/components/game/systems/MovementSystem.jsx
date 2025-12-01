import { Dimensions } from 'react-native';
import BossBulletFactory from '../entities/BossBullet'; 

const { width } = Dimensions.get('window');
const SHIP_ID = 'ship';

const MovementSystem = (entities, { touches, dispatch }) => { 
    const ship = entities[SHIP_ID];
    if (ship) {
        const shouldShoot = touches.some(t => t.type === 'start' || t.type === 'move');
        const currentTime = Date.now();
        const fireRate = ship.fireRate || 1000; 
        if (shouldShoot && (currentTime - ship.lastShot > fireRate)) {
            dispatch({ type: 'shoot' });
            ship.lastShot = currentTime;
        }

        touches.filter(t => t.type === 'move').forEach(t => {
            const px = ship.position?.x ?? 0;
            const py = ship.position?.y ?? 0;
            const newX = px + t.delta.pageX;
            const halfSize = ship.size / 2;
            
            if (newX > halfSize && newX < width - halfSize) {
                ship.position = { x: newX, y: py };
            }
        });
    }

    Object.keys(entities).forEach(key => {
        const entity = entities[key];
        if (!entity) return;

        if (entity.type === 'asteroid' || entity.type === 'powerup' || entity.type === 'bossBullet') {
            const px = entity.position?.x ?? 0;
            const py = entity.position?.y ?? 0;
            entity.position = { x: px, y: py + (entity.speed ?? 0) }; 
        }

        if (entity.type === 'boss' || entity.type === 'boss2') {
            const px = entity.position?.x ?? 0;
            const py = entity.position?.y ?? 0;

            if (py < 200) { 
                entity.position = { x: px, y: py + 2 };
            } else {
                const nextX = px + (entity.speed ?? 0) * (entity.direction ?? 1);
                entity.position = { x: nextX, y: py };
                
                if (entity.position.x > width - 100 || entity.position.x < 100) {
                    entity.direction = (entity.direction ?? 1) * -1;
                }
            }

            const currentTime = Date.now();
            if (currentTime - entity.lastShot > entity.fireRate) {
                const offsets = entity.type === 'boss' 
                    ? [0, -60, 60]           
                    : [-40, 0, 40]; 
                offsets.forEach((offset, index) => {
                    const bulletId = `boss_bullet_${currentTime}_${index}`;
                    entities[bulletId] = BossBulletFactory({
                        position: { 
                            x: entity.position.x + offset, 
                            y: entity.position.y + 80 
                        }
                    });
                });
                entity.lastShot = currentTime;
            }
        }
    });
    return entities;
};

export default MovementSystem;