import { savePlayerProgress, initializeDatabase } from "../services/dbService";

const SET_PLAYER_PROGRESS = "player/SET_PLAYER_PROGRESS";
const ADD_EXP = "player/ADD_EXP";
const SET_DB_INITIALIZED = "player/SET_DB_INITIALIZED";
const SET_SELECTED_SHIP = "player/SET_SELECTED_SHIP";

const initialState = {
  level: 1,
  exp: 0,
  expToNextLevel: 100,
  dbInitialized: false,
  selectedShip: 0,
  unlockedShips: [0],
};

export const setSelectedShip = (shipId) => ({
  type: SET_SELECTED_SHIP,
  payload: shipId,
});

export default function playerReducer(state = initialState, action) {
  switch (action.type) {
    case SET_PLAYER_PROGRESS:
      const normalized = action.payload.unlockedShips
        ? action.payload.unlockedShips.map((id) => Number(id))
        : action.payload.unlockedShips;
      return { ...state, ...action.payload, unlockedShips: normalized };
    case SET_SELECTED_SHIP:
      return { ...state, selectedShip: action.payload };
    case ADD_EXP: {
      let newExp = state.exp + action.payload;
      let newLevel = state.level;
      let expToNext = state.expToNextLevel;
      const unlocked = [...state.unlockedShips];
      while (newExp >= expToNext) {
        newExp -= expToNext;
        newLevel += 1;
        expToNext = Math.round(expToNext * 1.5);
        if (newLevel >= 10 && !unlocked.includes(1)) unlocked.push(1);
        if (newLevel >= 20 && !unlocked.includes(2)) unlocked.push(2);
        if (newLevel >= 30 && !unlocked.includes(3)) unlocked.push(3);
        if (newLevel >= 40 && !unlocked.includes(4)) unlocked.push(4);
        if (newLevel >= 50 && !unlocked.includes(1)) unlocked.push(5);
      }
      return {
        ...state,
        exp: newExp,
        level: newLevel,
        expToNextLevel: expToNext,
        unlockedShips: unlocked,
      };
    }
    case SET_DB_INITIALIZED:
      return { ...state, dbInitialized: action.payload };
    default:
      return state;
  }
}

export const setPlayerProgress = (progress) => ({
  type: SET_PLAYER_PROGRESS,
  payload: progress,
});

export const saveCurrentProgress = () => {
  return async (dispatch, getState) => {
    const state = getState().player;
    try {
      await initializeDatabase();
      await savePlayerProgress(
        state.level,
        state.exp,
        state.expToNextLevel,
        state.selectedShip,
        state.unlockedShips
      );
      dispatch(setDbInitialized(true));
    } catch (error) {
      console.error(
        "ERROR CRÍTICO: Falló el guardado final persistente.",
        error
      );
      dispatch(setDbInitialized(false));
    }
  };
};

export const addExp = (amount) => ({
  type: ADD_EXP,
  payload: amount,
});

export const setDbInitialized = (isInitialized) => ({
  type: SET_DB_INITIALIZED,
  payload: isInitialized,
});
