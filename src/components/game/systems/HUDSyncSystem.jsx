const HUDSyncSystem = (entities) => {
    const ship = entities.ship;
    const hud = entities.hud;
    if (ship && hud) {
        hud.lives = ship.lives;
        hud.shield = ship.shield;
    }
    return entities;
};
export default HUDSyncSystem;