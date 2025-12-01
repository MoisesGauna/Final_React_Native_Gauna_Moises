import React, { createContext, useState, useEffect, useContext } from 'react';
import { AUTH, DB } from '../services/firebaseConfig';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [userProfile, setUserProfile] = useState(null);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(AUTH, async (firebaseUser) => {
            if (firebaseUser) {
                const profile = await getUserProfile(firebaseUser.uid);
                setUser(firebaseUser);
                setUserProfile(profile);
            } else {
                setUser(null);
                setUserProfile(null);
            }
            setIsLoading(false);
        });
        return unsubscribe;
    }, []);

    const getUserProfile = async (uid) => {
        const docRef = doc(DB, 'users', uid);
        const docSnap = await getDoc(docRef);
        return docSnap.exists() ? docSnap.data() : null;
    };

    const login = async (email, password) => {
        setIsLoading(true);
        try {
            const response = await signInWithEmailAndPassword(AUTH, email, password);
            return response.user;
        } catch (error) {
            console.error("Login Error:", error.message);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    const register = async (email, password, alias) => {
        setIsLoading(true);
        try {
            const response = await createUserWithEmailAndPassword(AUTH, email, password);
            const uid = response.user.uid;
            await setDoc(doc(DB, 'users', uid), {
                email,
                alias,
                bestScore: 0,
                locationEnabled: false,
                location: null,
            });
            return response.user;
        } catch (error) {
            console.error("Register Error:", error.message);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    const logout = async () => {
        await signOut(AUTH);
    };

    const value = {
        user,
        userProfile,
        isLoading,
        login,
        register,
        logout,
        setUserProfile,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};