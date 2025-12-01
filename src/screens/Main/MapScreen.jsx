import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { DB } from '../../services/firebaseConfig';

const MapScreen = () => {
    const [players, setPlayers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [initialRegion, setInitialRegion] = useState({
        latitude: 37.78825,
        longitude: -122.4324,
        latitudeDelta: 50,
        longitudeDelta: 50,
    });

    useEffect(() => {
        const playersQuery = query(
            collection(DB, 'users'),
            where('locationEnabled', '==', true)
        );

        const unsubscribe = onSnapshot(playersQuery, (snapshot) => {
            const activePlayers = snapshot.docs
                .map(doc => ({ id: doc.id, ...doc.data() }))
                .filter(player => player.location && player.location.lat && player.location.lon);
            setPlayers(activePlayers);
            setIsLoading(false);

            if (activePlayers.length > 0) {
                const firstPlayer = activePlayers[0];
                setInitialRegion(prev => ({
                    ...prev,
                    latitude: firstPlayer.location.lat,
                    longitude: firstPlayer.location.lon,
                    latitudeDelta: 10,
                    longitudeDelta: 10,
                }));
            }
        }, (error) => {
            console.error("Error al cargar jugadores del mapa:", error);
            setIsLoading(false);
        });

        return unsubscribe;
    }, []);

    if (isLoading) {
        return <View style={styles.loadingContainer}><ActivityIndicator size="large" color="#00FF7F" /></View>;
    }

    return (
        <View style={styles.container}>

            <MapView
                style={styles.map}
                initialRegion={initialRegion}
            >
                {players.map(player => (
                    <Marker
                        key={player.id}
                        coordinate={{
                            latitude: player.location.lat,
                            longitude: player.location.lon
                        }}
                        title={player.alias}
                        description={`Mejor Score: ${player.bestScore || 0}`}
                        pinColor="#00FF7F"
                    />
                ))}
            </MapView>
            <Text style={styles.title}>📍 Pilotos Cercanos</Text>
            {players.length === 0 && (
                <View style={styles.noPlayersMessage}>
                    <Text style={styles.noPlayersText}>No hay pilotos compartiendo ubicación. ¡Sé el primero!</Text>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0A0A1F' },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0A0A1F' },
    title: { fontSize: 22, color: '#00FF7F', fontWeight: 'bold', padding: 15, textAlign: 'center' },
    map: { flex: 1 },
    noPlayersMessage: { padding: 20, backgroundColor: '#1A1A3A', margin: 10, borderRadius: 10 },
    noPlayersText: { color: '#DDD', textAlign: 'center', marginBottom: 40 }
});

export default MapScreen;