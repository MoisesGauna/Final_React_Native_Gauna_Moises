import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Image } from 'react-native'; 
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { DB } from '../../services/firebaseConfig';

const USERS_COLLECTION = 'users';

const getAvatarSource = (id) => {
    const sources = [
        require('../../../assets/avatars/1.png'),
        require('../../../assets/avatars/2.png'),
        require('../../../assets/avatars/3.png'),
        require('../../../assets/avatars/4.png'),
        require('../../../assets/avatars/5.png'),
        require('../../../assets/avatars/6.png'),
        require('../../../assets/avatars/7.png'),
        require('../../../assets/avatars/8.png'),
        require('../../../assets/avatars/9.png'),
        require('../../../assets/avatars/10.png'),
        require('../../../assets/avatars/11.png'),
        require('../../../assets/avatars/12.png'),
    ];
    return sources[(id || 1) - 1] || sources[0]; 
};

const RankingScreen = () => {
    const [ranking, setRanking] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const usersQuery = query(
            collection(DB, USERS_COLLECTION),
            orderBy("bestScore", "desc"),
            limit(20)
        );

        const unsubscribe = onSnapshot(usersQuery, (snapshot) => {
            const list = snapshot.docs.map(doc => {
                const data = doc.data() || {};
                return {
                    id: doc.id,
                    alias: data.alias || 'Piloto Anónimo',
                    score: typeof data.bestScore === 'number' ? data.bestScore : Number(data.bestScore) || 0,
                    avatarId: data.avatarId || 1,
                };
            });

            setRanking(list);
            setIsLoading(false);
        }, (error) => {
            console.error("Error al cargar ranking:", error);
            setIsLoading(false);
        });

        return unsubscribe;
    }, []);

    const renderItem = ({ item, index }) => (
        <View style={[styles.row, index === 0 && styles.firstPlace]}>
            <Text style={[styles.cell, styles.rankCell, index < 3 && { fontWeight: 'bold' }]}>#{index + 1}</Text>
            
            <Image 
                source={getAvatarSource(item.avatarId)} 
                style={styles.avatarIcon} 
                resizeMode="contain" 
            />
            
            <Text style={[styles.cell, styles.aliasCell]}>{item.alias}</Text>
            <Text style={[styles.cell, styles.scoreCell]}>{item.score}</Text>
        </View>
    );

    if (isLoading) {
        return <View style={styles.loadingContainer}><ActivityIndicator size="large" color="#00FF7F" /></View>;
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>🏆 Ranking Global Top 10</Text>
            
            <View style={styles.headerRow}>
                <Text style={[styles.cell, styles.rankCell, styles.headerText]}>Pos</Text>
                <View style={styles.avatarHeaderSpacer} /> 
                <Text style={[styles.cell, styles.aliasCell, styles.headerText]}>Piloto</Text>
                <Text style={[styles.cell, styles.scoreCell, styles.headerText]}>Puntaje</Text>
            </View>
            <FlatList
                data={ranking}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                ListEmptyComponent={<Text style={styles.emptyText}>No hay puntajes registrados aún.</Text>}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, paddingTop: 40, backgroundColor: '#0A0A1F' },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0A0A1F' },
    title: { fontSize: 26, color: '#00FF7F', fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
    headerRow: { flexDirection: 'row', padding: 10, borderBottomWidth: 2, borderBottomColor: '#00FF7F', marginBottom: 5, alignItems: 'center' },
    avatarHeaderSpacer: { width: 34 }, 
    headerText: { fontWeight: 'bold', color: '#00FF7F' },
    row: { flexDirection: 'row', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#1A1A3A', alignItems: 'center' },
    avatarIcon: { 
        width: 24, 
        height: 24, 
        borderRadius: 12, 
        marginRight: 10,
        borderWidth: 1,
        borderColor: '#00BFFF',
    },
    firstPlace: { backgroundColor: '#3A3A00', borderRadius: 5 },
    cell: { fontSize: 16, color: 'white', textAlign: 'center' },
    rankCell: { width: '15%' },
    aliasCell: { flex: 1, textAlign: 'left', paddingLeft: 0 }, 
    scoreCell: { width: '25%', fontWeight: 'bold', color: '#00BFFF', textAlign: 'right', paddingRight: 10 }, 
    emptyText: { color: '#888', textAlign: 'center', marginTop: 50, fontSize: 18 }
});

export default RankingScreen;