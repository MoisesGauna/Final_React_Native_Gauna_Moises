import { createStore, applyMiddleware, combineReducers } from 'redux';
import { thunk } from 'redux-thunk'; 
import playerReducer, { setPlayerProgress, setDbInitialized } from './playerReducer';
import { initializeDatabase, loadPlayerProgress } from '../services/dbService'; 

const rootReducer = combineReducers({
    player: playerReducer,
});

export const store = createStore(rootReducer, applyMiddleware(thunk));

export const initializeApp = () => {
    return async (dispatch) => {
        let initialized = false;
        try {
            initialized = await initializeDatabase();
            const progress = await loadPlayerProgress();
            dispatch(setPlayerProgress(progress));
        } catch (error) {
            const fallbackProgress = await loadPlayerProgress();
            dispatch(setPlayerProgress(fallbackProgress));
        } finally {
            dispatch(setDbInitialized(initialized));
        }
    };
};