import { DB } from './firebaseConfig';
import { doc, setDoc, getDoc, collection, query, orderBy, limit, serverTimestamp } from 'firebase/firestore';

const USERS_COLLECTION = 'users';
const RANKING_COLLECTION = 'ranking';

export const saveScore = async (userId, alias, newScore) => {
    const userRef = doc(DB, USERS_COLLECTION, userId);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
        const userData = userSnap.data();
        if (!userData.bestScore || newScore > userData.bestScore) {
            await setDoc(userRef, {
                bestScore: newScore,
                alias: alias,
                updatedAt: serverTimestamp(),
            }, { merge: true });
        }
    }

    const rankingRef = doc(collection(DB, RANKING_COLLECTION));
    await setDoc(rankingRef, {
        userId,
        alias,
        score: newScore,
        createdAt: serverTimestamp(),
    });
};


export const getGlobalRanking = async () => {
    const rankingQuery = query(
        collection(DB, RANKING_COLLECTION),
        orderBy("score", "desc"),
        limit(10)
    );
};