import { Dimensions, View } from "react-native";
import BulletFactory from "../entities/Bullet";
import PowerUpFactory from "../entities/PowerUp";
import { store } from "../../../redux/store";
import { addExp } from "../../../redux/playerReducer";

const getWidth = (entity) =>
    typeof entity.size === "number" ? entity.size : entity.size.width;
const getHeight = (entity) =>
    typeof entity.size === "number" ? entity.size : entity.size.height;

const isColliding = (entityA, entityB) => {
    if (!entityA || !entityB) return false;

    const widthA = getWidth(entityA);
    const heightA = getHeight(entityA);
    const widthB = getWidth(entityB);
    const heightB = getHeight(entityB);

    return (
        entityA.position.x < entityB.position.x + widthB &&
        entityA.position.x + widthA > entityB.position.x &&
        entityA.position.y < entityB.position.y + heightB &&
        entityA.position.y + heightA > entityB.position.y
    );
};

const PhysicsSystem = (entities, { events, dispatch }) => {
    const currentTime = Date.now();
    let scoreIncrement = 0;
    const ship = entities["ship"];

    if (ship && ship.buffEndTime > 0 && currentTime > ship.buffEndTime) {
        ship.fireRate = ship.baseFireRate || 1000;
        ship.shootX2Active = false;
        ship.speedX2Active = false;
        ship.bulletLevel = ship.baseBulletLevel ?? (ship.shipId === 1 ? 2 : 1);
        ship.buffEndTime = 0;
    }
    events
        .filter((e) => e.type === "shoot")
        .forEach((e) => {
            if (ship) {
                const offsets = {
                    1: [0],
                    2: [-15, 15],
                    3: [-25, 0, 25],
                    4: [-30, -10, 10, 30],
                };

                const positions = offsets[ship.bulletLevel] || [0];
                positions.forEach((offset, idx) => {
                    entities[`bullet_${currentTime}_${idx}`] = BulletFactory({
                        position: {
                            x: ship.position.x + offset,
                            y: ship.position.y - ship.size / 2,
                        },
                    });
                });
            }
        });

    Object.keys(entities).forEach((key) => {
        const entity = entities[key];
        if (!entity) return;

        if (entity.type === "bullet") {
            const px = entity.position?.x ?? 0;
            const py = entity.position?.y ?? 0;
            entity.position = { x: px, y: py + entity.speed };
            if (entity.position.y < 0) {
                delete entities[key];
            }
        }
    });

    const asteroids = Object.keys(entities).filter(
        (k) => entities[k].type === "asteroid"
    );
    const boss = Object.values(entities).find((e) => e.type === "boss");
    const boss2 = Object.values(entities).find((e) => e.type === "boss2");
    const currentBoss = boss || boss2;
    const bossBullets = Object.keys(entities).filter(
        (k) => entities[k].type === "bossBullet"
    );
    const bullets = Object.keys(entities).filter(
        (k) => entities[k].type === "bullet"
    );
    const powerups = Object.keys(entities).filter(
        (k) => entities[k].type === "powerup"
    );

    const applyDamage = (target, source) => {
        if (target.shield > 0) {
            target.shield -= 1;
        } else {
            target.lives -= 1;
            if (target.lives <= 0) {
                dispatch({ type: "game-over", score: entities.score.value });
            } else {
                dispatch({ type: "ship-hit", lives: target.lives });
            }
        }
        delete entities[source];
    };

    asteroids.forEach((asteroidKey) => {
        const asteroid = entities[asteroidKey];
        if (!asteroid) return;

        if (ship && isColliding(ship, asteroid)) {
            applyDamage(ship, asteroidKey);
            return;
        }

        bullets.forEach((bulletKey) => {
            const bullet = entities[bulletKey];
            if (!bullet) return;

            if (isColliding(asteroid, bullet)) {
                delete entities[asteroidKey];
                delete entities[bulletKey];
                scoreIncrement += 10;
                store.dispatch(addExp(10));
                if (Math.random() < 0.08) {
                    const powerUpId = `powerup_${Date.now()}`;
                    entities[powerUpId] = PowerUpFactory({
                        position: { x: asteroid.position.x, y: asteroid.position.y },
                    });
                }

                dispatch({ type: "asteroid-hit" });
            }
        });

        if (entities[asteroidKey] && entities[asteroidKey].position.y > 800) {
            delete entities[asteroidKey];
        }
    });

    powerups.forEach((pKey) => {
        const powerup = entities[pKey];
        if (!powerup) return;

        if (ship && isColliding(ship, powerup)) {
            delete entities[pKey];
            const type = powerup.powerUpType;

            switch (type) {
                case "SHIELD":
                    ship.shield = ship.maxShieldHits;
                    break;
                case "SHOOT_X2":
                    ship.bulletLevel = (ship.baseBulletLevel ?? 1) * 2;
                    ship.buffEndTime = currentTime + 15000;
                    break;
                case "SPEED_X2":
                    if (!ship.speedX2Active) {
                        ship.fireRate /= 2;
                    }
                    ship.speedX2Active = true;
                    ship.buffEndTime = currentTime + 15000;
                    break;
            }
        }

        if (entities[pKey] && entities[pKey].position.y > 800) {
            delete entities[pKey];
        }
    });

    if (currentBoss) {
        bullets.forEach((bulletKey) => {
            const bullet = entities[bulletKey];
            if (!bullet) return;

            if (isColliding(currentBoss, bullet)) {
                delete entities[bulletKey];
                currentBoss.health -= 1;
                dispatch({ type: "boss-hit" });

                if (currentBoss.health <= 0) {
                    const bossKey = Object.keys(entities).find(
                        (key) => entities[key] === currentBoss
                    );
                    delete entities[bossKey];

                    scoreIncrement += 100;
                    store.dispatch(addExp(100));

                    if (currentBoss.type === "boss") entities.boss1Defeated = true;
                    if (currentBoss.type === "boss2") entities.boss2Defeated = true;
                }
            }
        });
        if (ship && isColliding(ship, currentBoss)) {
            dispatch({ type: "game-over", score: entities.score.value });
        }
    }

    if (ship) {
        bossBullets.forEach((bKey) => {
            const bossBullet = entities[bKey];
            if (!bossBullet) return;

            if (isColliding(ship, bossBullet)) {
                applyDamage(ship, bKey);
            }

            if (bossBullet.position.y > Dimensions.get("window").height + 50) {
                delete entities[bKey];
            }
        });
    }
    if (!entities.score) {
        entities.score = { value: 0, renderer: null };
    }
    entities.score.value += scoreIncrement;

    return entities;
};

export default PhysicsSystem;
