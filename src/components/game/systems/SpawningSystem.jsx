import AsteroidFactory from '../entities/Asteroid';
import LevelUpFactory from '../entities/LevelUpDisplay';
import BossFactory from '../entities/Boss';
import Boss2Factory from '../entities/Boss2';
import { Dimensions } from 'react-native';

const { width } = Dimensions.get('window');
let lastSpawnTime = 0;

const SpawningSystem = (entities, { time }) => {
    const score = entities.score ? entities.score.value : 0;
    const currentTime = time.current;

    if (!entities.currentLevel) entities.currentLevel = 1;

    const calculatedLevel = Math.floor(score / 500) + 1;

    if (calculatedLevel > entities.currentLevel) {
        entities.currentLevel = calculatedLevel;
        const levelMsgId = `levelup_${Date.now()}`;
        entities[levelMsgId] = LevelUpFactory({ level: calculatedLevel });
    }

    Object.keys(entities).forEach(key => {
        if (key.startsWith('levelup_') && currentTime - entities[key].createdAt > entities[key].timeToLive) {
            delete entities[key];
        }
    });

    const BOSS_LEVELS = {
        BOSS1: 5, 
        BOSS2: 10 
    };
    const bossExists = Object.values(entities).some(e => e.type === 'boss' || e.type === 'boss2');
    let bossToSpawn = null;

    if (entities.currentLevel === BOSS_LEVELS.BOSS1 && !bossExists && !entities.boss1Defeated) {
        bossToSpawn = { factory: BossFactory, id: 'boss1Defeated' };
    } else if (entities.currentLevel === BOSS_LEVELS.BOSS2 && !bossExists && !entities.boss2Defeated) {
        bossToSpawn = { factory: Boss2Factory, id: 'boss2Defeated' };
    }

    if (bossToSpawn) {
        const bossId = 'current_boss';
        entities[bossId] = bossToSpawn.factory({
            position: { x: width / 2, y: -100 }
        });
    }

    if (!bossExists) {
        const level = entities.currentLevel || 1;
        const baseInterval = 1200;
        const intervalReductionPerLevel = 80;
        const spawnInterval = Math.max(150, baseInterval - (level - 1) * intervalReductionPerLevel);
        const baseCount = 1;
        const spawnCount = Math.min(6, baseCount + Math.floor((level - 1) / 3));
        const speedMultiplier = 1 + (level * 0.12); 

        if (currentTime - lastSpawnTime > spawnInterval) {
            lastSpawnTime = currentTime;
            for (let i = 0; i < spawnCount; i++) {
                const margin = 30;
                const randomX = Math.floor(Math.random() * (width - margin * 2)) + margin;
                const newAsteroidId = `asteroid_${currentTime}_${Math.random()}`;
                const speed = (Math.random() * 2 + 2) * speedMultiplier;
                entities[newAsteroidId] = AsteroidFactory({
                    position: { x: randomX, y: -80 - (i * 20) },
                    speed
                });
            }
        }
    }

    return entities;
};

export default SpawningSystem;