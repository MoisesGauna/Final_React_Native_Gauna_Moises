# 🚀 Space Shooter — Batalla Estelar

Juego móvil tipo arcade vertical (shoot 'em up) hecho con React Native + Expo. Controla una nave, dispara asteroides y jefes, gana EXP y sube de nivel. Soporta persistencia local (SQLite) y autenticación / ranking con Firebase.

---

## 📋 Contenido
- [Características](#-características)
- [Instalación](#-instalación)
- [Ejecución](#-ejecución)
- [Estructura del proyecto](#-estructura-del-proyecto)
- [Recursos (assets)](#-recursos-assets)
- [Balanceo / ajustes rápidos](#-balanceo--ajustes-rápidos)
- [Persistencia y migraciones de DB](#-persistencia-y-migraciones-de-db)
- [Firebase (Auth / Firestore)](#-firebase-auth--firestore)
- [Pruebas / Depuración](#-pruebas--depuración)
- [Licencia](#-licencia)

---

## 🌌 Características
- Motor de juego ECS (react-native-game-engine).
- Sistema de progresión: EXP → niveles → desbloqueo de naves.
- Power-ups: Escudo, disparo x2, velocidad x2.
- Persistencia local con SQLite (expo-sqlite).
- Autenticación y ranking global con Firebase.
- HUD dinámico, múltiples naves y balance de enemigos/jefes.

---

## ⚙️ Instalación
Requisitos:
- Node.js y npm
- Expo CLI
- Emulador Android / iOS o dispositivo (recomendado: Dev Client para persistencia SQLite fiable)

Instala dependencias:
```bash
npm install
# o
yarn
```

Arrancar el dev server:
```bash
npx expo start
# Para cache limpio:
npx expo start -c
```

Nota: Las APIs SQLite en modo "sync" funcionan mejor en builds nativas o Dev Client; en Expo Go la persistencia puede ser distinta.

---

## ▶️ Ejecución / Build rápido
- Para pruebas rápidas: usar Dev Client o emulador.
- Link Client https://expo.dev/accounts/ohmises/projects/traker-app/builds/dc5835f9-b007-4151-b3e4-a409a09e7cef
- En caso de cambios en persistencia o esquema DB, reinstala la app o borra datos del emulador para recrear tablas.

---

## 📁 Estructura útil del proyecto (resumen)
- src/
  - components/
    - game/ — entidades, sistemas y lógica del motor (Ship, Asteroid, Boss, HUD, Systems).
  - screens/ — pantallas (GameScreen, ProfileScreen, etc.).
  - services/
    - dbService.js — inicialización y CRUD SQLite.
    - firebaseConfig.js — configuración Firebase.
  - redux/ — playerReducer, store, acciones y persistencia.
- assets/
  - naves/ — ship0.png … ship5.png
  - imágenes de enemigos, UI, power-ups

---

## 🖼️ Recursos (assets)
Ejemplos:
| Tipo       | Ruta                       | Ejemplo        |
|------------|----------------------------|----------------|
| Naves      | assets/naves/ship0..5.png  | ship0.png      |
| Jefes      | assets/                    | bossUno.png    |
| Jefes      | assets/                    | bossDos.png    |
| Power-ups  | assets/                    | shield.png     |
| Power-ups  | assets/                    | shoot.png      |
| Power-ups  | assets/                    | speed.png      |


## 🧭 Ajustes y balance del juego
Cambios rápidos desde código:
- Experiencia ganada (EXP): editar collisiones en `/src/game/systems/PhysicsSystem.jsx` — busca `store.dispatch(addExp(x))`.
- Vida jefes, patrones y aparición: `/src/game/entities/Boss.jsx`, `/src/game/entities/Boss2.jsx`, `/src/game/systems/SpawningSystem.jsx`.
- Curva de EXP: `/src/redux/playerReducer.js` (expToNextLevel, multiplicador).

---

## 💾 Persistencia / Base de datos (SQLite)
- Archivo principal: `src/services/dbService.js`.
- Al realizar cambios en el esquema (añadir columnas), implementa migraciones (ALTER TABLE) o reinstala la app para recrear la DB.
- Cuando guardes progreso asegúrate de esperar (await) al thunk que persiste (saveCurrentProgress) antes de salir.

---

## 🔌 Firebase (Auth + Firestore)
Para activar:
1. Crea proyecto en Firebase.
2. Completa `src/services/firebaseConfig.js` con tus credenciales.
3. Estructura recomendada en Firestore:
   - collection `users` → document por usuario (alias, email, bestScore, locationEnabled, location).
   - collection `ranking` → entradas de puntuación (opcional).

---

## 🧪 Prueba y depuración
- Para problemas de persistencia: cerrar la app completamente y volver a abrir, no solo hot reload.
- Errores comunes: hooks usados fuera de componentes, DB sin columna nueva (migrar o reinstalar).
- Logs: añade console.log en `initializeDatabase`, `loadPlayerProgress` y `savePlayerProgress` para traza.

---

## 📌 Buenas prácticas
- Forzar remount del GameEngine o usar engineRef.swap() cuando el usuario cambia la nave seleccionada.
- Guardar cambios del estado del jugador con `dispatch(saveCurrentProgress())` y esperar resolución.

---

## 🧾 Licencia
Proyecto para aprendizaje. Incluye assets con permisos apropiados para el desarrollo del curso.

---