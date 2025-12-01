import * as SQLite from "expo-sqlite";
import { Platform } from "react-native";

let db = null;
let dbInitializedSuccessfully = false;

try {
    if (Platform.OS === "android" || Platform.OS === "ios") {
        db = SQLite.openDatabaseSync("game_progress.db");
    }
} catch (error) {
    console.error("Fallo nativo al inicializar SQLite Sync:", error);
    dbInitializedSuccessfully = false;
}

export const initializeDatabase = async () => {
    if (!db) {
        console.warn(
            "initializeDatabase: No hay DB disponible en esta plataforma."
        );
        return false;
    }

    try {
        db.execSync(`PRAGMA journal_mode = WAL;`);
        db.execSync(`
            CREATE TABLE IF NOT EXISTS Player (
            id INTEGER PRIMARY KEY NOT NULL,
            level INTEGER NOT NULL,
            exp INTEGER NOT NULL,
            expToNextLevel INTEGER NOT NULL,
            selectedShip INTEGER NOT NULL DEFAULT 0,
            unlockedShips TEXT NOT NULL DEFAULT '["0"]'
            );
        `);

        const insertStmt = db.prepareSync(
            `INSERT OR IGNORE INTO Player (id, level, exp, expToNextLevel, selectedShip, unlockedShips)
                    VALUES (1, 1, 0, 100, 0, '["0"]');`
        );
        try {
            insertStmt.executeSync();
        } finally {
            insertStmt.finalizeSync();
        }

        dbInitializedSuccessfully = true;
        console.log("SQLite DB y tabla Player con valores iniciales listos.");
        return true;
    } catch (error) {
        console.error("Error al ejecutar initializeDatabase:", error);
        dbInitializedSuccessfully = false;
        return false;
    }
};

export const loadPlayerProgress = async () => {
    await initializeDatabase();
    if (!dbInitializedSuccessfully) {
        console.warn("loadPlayerProgress: DB no inicializada");
        return { level: 1, exp: 0, expToNextLevel: 100 };
    }
    const statement = db.prepareSync("SELECT * FROM Player WHERE id = 1");
    try {
        const result = statement.executeSync();
        const rows = result.getAllSync();
        console.log("DB loadPlayerProgress rows:", rows);
        if (rows.length > 0) {
            const r = rows[0];
            return {
                level: Number(r.level) || 1,
                exp: Number(r.exp) || 0,
                expToNextLevel: Number(r.expToNextLevel) || 100,
                selectedShip: Number(r.selectedShip) || 0,
                unlockedShips: (() => {
                    try { return JSON.parse(r.unlockedShips); } catch { return [0]; }
                })(),
            };
        }
        return { level: 1, exp: 0, expToNextLevel: 100, selectedShip: 0, unlockedShips: [0] };
    } finally {
        statement && statement.finalizeSync();
    }
};

export const savePlayerProgress = async (level, exp, expToNextLevel, selectedShip = 0, unlockedShips = [0]) => {
  await initializeDatabase();
  if (!dbInitializedSuccessfully) return;

  const stmt = db.prepareSync(
    `UPDATE Player SET level=$level, exp=$exp, expToNextLevel=$expToNextLevel,
     selectedShip=$selectedShip, unlockedShips=$unlockedShips WHERE id = 1`
  );
  try {
    stmt.executeSync({
      $level: level,
      $exp: exp,
      $expToNextLevel: expToNextLevel,
      $selectedShip: selectedShip,
      $unlockedShips: JSON.stringify(unlockedShips),
    });
    const check = db.prepareSync('SELECT * FROM Player WHERE id = 1');
    check.finalizeSync();
  } catch (e) {
    console.error('Error al guardar progreso:', e);
  } finally {
    stmt.finalizeSync();
  }
};

export const isDatabaseAvailable = () => {
    return dbInitializedSuccessfully;
};
