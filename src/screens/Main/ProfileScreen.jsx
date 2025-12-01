import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    Switch,
    Alert,
    TouchableOpacity,
    TextInput,
    Modal,
    FlatList,
    Image,
} from "react-native";
import * as Location from "expo-location";
import { useAuth } from "../../context/AuthContext";
import { doc, updateDoc } from "firebase/firestore";
import { DB } from "../../services/firebaseConfig";
import { Ionicons } from "@expo/vector-icons";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import {
    setSelectedShip,
    saveCurrentProgress,
} from "../../redux/playerReducer";

const loadShipAssets = () => {
    return [
        { id: 0, src: require("../../../assets/naves/ship0.png") },
        { id: 1, src: require("../../../assets/naves/ship1.png") },
        { id: 2, src: require("../../../assets/naves/ship2.png") },
        { id: 3, src: require("../../../assets/naves/ship3.png") },
        { id: 4, src: require("../../../assets/naves/ship4.png") },
        { id: 5, src: require("../../../assets/naves/ship5.png") },
    ];
};

const SHIP_LIST = loadShipAssets();

const loadAvatarAssets = () => {
    const avatars = [];
    const sources = [
        require("../../../assets/avatars/1.png"),
        require("../../../assets/avatars/2.png"),
        require("../../../assets/avatars/3.png"),
        require("../../../assets/avatars/4.png"),
        require("../../../assets/avatars/5.png"),
        require("../../../assets/avatars/6.png"),
        require("../../../assets/avatars/7.png"),
        require("../../../assets/avatars/8.png"),
        require("../../../assets/avatars/9.png"),
        require("../../../assets/avatars/10.png"),
        require("../../../assets/avatars/11.png"),
        require("../../../assets/avatars/12.png"),
    ];

    for (let i = 0; i < 12; i++) {
        avatars.push({
            id: i + 1,
            source: sources[i],
        });
    }
    return avatars;
};
const AVATAR_LIST = loadAvatarAssets();

const ProfileScreen = () => {
    const dispatch = useDispatch();
    const { user, userProfile, setUserProfile, logout } = useAuth();
    const [locationEnabled, setLocationEnabled] = useState(
        userProfile?.locationEnabled || false
    );
    const [alias, setAlias] = useState(userProfile?.alias || "");
    const [isSaving, setIsSaving] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [selectedAvatarId, setSelectedAvatarId] = useState(
        userProfile?.avatarId || 1
    );
    const playerProgress = useSelector((state) => state.player);
    const { unlockedShips = [0], selectedShip = 0 } = playerProgress;
    const [isShipModalVisible, setIsShipModalVisible] = useState(false);

    useEffect(() => {
        if (userProfile) {
            setLocationEnabled(userProfile.locationEnabled || false);
            setAlias(userProfile.alias || "");
            setSelectedAvatarId(userProfile.avatarId || 1);
        }
    }, [userProfile]);

    const userRef = doc(DB, "users", user.uid);

    const handleSelectShip = async (id) => {
        if (!unlockedShips.includes(id)) {
            Alert.alert("Nave bloqueada", "Aún no desbloqueaste esta nave.");
            return;
        }
        dispatch(setSelectedShip(id));
        await dispatch(saveCurrentProgress());
        Alert.alert("Nave seleccionada", `Has seleccionado la nave ${id}`);
        setIsShipModalVisible(false);
    };

    const renderShipItem = ({ item }) => {
        const isUnlocked = unlockedShips.includes(item.id);
        const isSelected = selectedShip === item.id;
        return (
            <TouchableOpacity
                style={[
                    styles.shipChoice,
                    isSelected && styles.shipSelected,
                    !isUnlocked && styles.shipLocked,
                ]}
                disabled={!isUnlocked}
                onPress={() => handleSelectShip(item.id)}
            >
                <Image
                    source={item.src}
                    style={styles.shipThumb}
                    resizeMode="contain"
                />
                {!isUnlocked && (
                    <View style={styles.lockOverlay}>
                        <Ionicons name="lock-closed" size={20} color="white" />
                    </View>
                )}
            </TouchableOpacity>
        );
    };

    const toggleLocationSharing = async (newValue) => {
        setLocationEnabled(newValue);
        let newLocation = null;

        if (newValue) {
            let { status } = await Location.requestForegroundPermissionsAsync();

            if (status !== "granted") {
                Alert.alert(
                    "Permiso Denegado",
                    "No podemos obtener tu ubicación sin permiso."
                );
                setLocationEnabled(false);
                return;
            }

            let location = await Location.getCurrentPositionAsync({});
            newLocation = {
                lat: location.coords.latitude,
                lon: location.coords.longitude,
            };
        }

        try {
            const updates = { locationEnabled: newValue, location: newLocation };
            await updateDoc(userRef, updates);
            setUserProfile((prev) => ({ ...prev, ...updates }));
            Alert.alert(
                "Ubicación",
                `Ubicación ${newValue ? "compartida" : "desactivada"}.`
            );
        } catch (error) {
            console.error("Error al actualizar ubicación:", error);
            Alert.alert(
                "Error",
                "No se pudo actualizar la configuración de ubicación."
            );
        }
    };

    const saveProfile = async () => {
        if (alias.trim() === "") {
            Alert.alert("Error", "El alias no puede estar vacío.");
            return;
        }

        const hasAliasChanged = alias.trim() !== userProfile.alias;
        const hasAvatarChanged = selectedAvatarId !== userProfile.avatarId;

        if (!hasAliasChanged && !hasAvatarChanged) return;

        setIsSaving(true);
        try {
            const updates = { alias: alias.trim(), avatarId: selectedAvatarId };

            await updateDoc(userRef, updates);
            setUserProfile((prev) => ({ ...prev, ...updates }));
            Alert.alert("Éxito", "Perfil actualizado.");
        } catch (error) {
            console.error("Error al guardar perfil:", error);
            Alert.alert("Error", "No se pudo actualizar el perfil.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleAvatarSelect = (id) => {
        setSelectedAvatarId(id);
        setIsModalVisible(false);
    };

    const renderAvatarItem = ({ item }) => (
        <TouchableOpacity
            style={[
                styles.avatarChoice,
                item.id === selectedAvatarId && styles.selectedAvatar,
            ]}
            onPress={() => handleAvatarSelect(item.id)}
        >
            <Image
                source={item.source}
                style={styles.avatarImage}
                resizeMode="contain"
            />
        </TouchableOpacity>
    );

    const currentAvatarSource = AVATAR_LIST.find(
        (a) => a.id === selectedAvatarId
    )?.source;

    return (
        <View style={styles.container}>
            <Text style={styles.title}>🚀 Perfil de Piloto</Text>
            <View style={styles.avatarSection}>
                <View style={styles.currentAvatarContainer}>
                    <Image
                        source={currentAvatarSource}
                        style={styles.currentAvatarImage}
                        resizeMode="contain"
                    />
                    <TouchableOpacity
                        onPress={() => setIsModalVisible(true)}
                        style={styles.changeAvatarButton}
                    >
                        <Text style={styles.changeAvatarText}>Cambiar Avatar</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.aliasGroup}>
                    <Text style={styles.labelText}>Alias:</Text>
                    <View style={styles.aliasSection}>
                        <TextInput
                            style={styles.input}
                            value={alias}
                            onChangeText={setAlias}
                            placeholderTextColor="#999"
                            autoCapitalize="words"
                        />
                        <TouchableOpacity
                            onPress={saveProfile}
                            style={[styles.saveButton, isSaving && styles.disabledButton]}
                            disabled={isSaving}
                        >
                            <Text style={styles.buttonText}>
                                {isSaving ? "Guardando..." : "Guardar"}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            <View style={styles.fieldContainer}>
                <Text style={styles.labelText}>Nave actual:</Text>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Image
                        source={SHIP_LIST.find((s) => s.id === selectedShip).src}
                        style={{ width: 60, height: 60, marginRight: 10 }}
                        resizeMode="contain"
                    />
                    <TouchableOpacity
                        style={styles.selectShipBtn}
                        onPress={() => setIsShipModalVisible(true)}
                    >
                        <Text style={styles.selectShipText}>Elegir Nave</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <Modal
                visible={isShipModalVisible}
                transparent
                onRequestClose={() => setIsShipModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { height: 380 }]}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Selecciona tu Nave</Text>
                            <TouchableOpacity onPress={() => setIsShipModalVisible(false)}>
                                <Ionicons name="close-circle" size={30} color="#FF6347" />
                            </TouchableOpacity>
                        </View>
                        <FlatList
                            data={SHIP_LIST}
                            renderItem={renderShipItem}
                            numColumns={2}
                            keyExtractor={(item) => item.id.toString()}
                            contentContainerStyle={{ alignItems: "center" }}
                        />
                    </View>
                </View>
            </Modal>

            <View style={styles.fieldContainer}>
                <Text style={styles.labelText}>Nivel:</Text>
                <Text style={styles.valueText}>{playerProgress.level}</Text>
            </View>
            <View style={styles.fieldContainer}>
                <Text style={styles.labelText}>Experiencia:</Text>
                <Text style={styles.valueText}>
                    {playerProgress.exp} / {playerProgress.expToNextLevel}
                </Text>
            </View>

            <View style={styles.fieldContainer}>
                <Text style={styles.labelText}>Email:</Text>
                <Text style={styles.valueText}>{user?.email}</Text>
            </View>

            <View style={styles.fieldContainer}>
                <Text style={styles.labelText}>Mejor Puntaje:</Text>
                <Text style={styles.valueText}>{userProfile?.bestScore || 0}</Text>
            </View>

            <View style={styles.switchContainer}>
                <Text style={styles.labelText}>Compartir Ubicación:</Text>
                <Switch
                    trackColor={{ false: "#767577", true: "#00FF7F" }}
                    thumbColor={locationEnabled ? "white" : "#f4f3f4"}
                    ios_backgroundColor="#3e3e3e"
                    onValueChange={toggleLocationSharing}
                    value={locationEnabled}
                />
            </View>
            {locationEnabled && userProfile?.location && (
                <Text style={styles.locationInfo}>
                    Ubicación guardada: Lat {userProfile.location.lat.toFixed(3)}, Lon{" "}
                    {userProfile.location.lon.toFixed(3)}
                </Text>
            )}

            <View style={styles.logout}>
                <TouchableOpacity style={styles.logoutButton} onPress={logout}>
                    <Text style={styles.logoutText}>Salir de Sesión</Text>
                </TouchableOpacity>
            </View>

            <Modal
                animationType="slide"
                transparent={true}
                visible={isModalVisible}
                onRequestClose={() => setIsModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Selecciona tu Avatar</Text>
                            <TouchableOpacity onPress={() => setIsModalVisible(false)}>
                                <Ionicons name="close-circle" size={30} color="#FF6347" />
                            </TouchableOpacity>
                        </View>
                        <FlatList
                            data={AVATAR_LIST}
                            renderItem={renderAvatarItem}
                            keyExtractor={(item) => item.id.toString()}
                            numColumns={4}
                            columnWrapperStyle={styles.row}
                        />
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, paddingHorizontal: 25, backgroundColor: "#0A0A1F" },
    title: {
        fontSize: 26,
        color: "#00FF7F",
        fontWeight: "bold",
        marginBottom: 30,
        textAlign: "center",
        marginTop: 40,
    },
    shipChoice: {
        width: 100,
        height: 100,
        margin: 8,
        borderRadius: 10,
        overflow: "hidden",
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 2,
        borderColor: "transparent",
        backgroundColor: "#111",
    },
    shipThumb: { width: 80, height: 80 },
    shipLocked: { opacity: 0.45 },
    lockOverlay: {
        position: "absolute",
        backgroundColor: "rgba(0,0,0,0.5)",
        width: "100%",
        height: "100%",
        justifyContent: "center",
        alignItems: "center",
    },
    shipSelected: { borderColor: "#00FF7F" },
    selectShipBtn: {
        backgroundColor: "#00FF7F",
        padding: 8,
        borderRadius: 8,
    },
    selectShipText: { color: "black", fontWeight: "bold" },
    avatarSection: {
        flexDirection: "row",
        marginBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: "#1A1A3A",
        paddingBottom: 20,
    },
    currentAvatarContainer: {
        width: "30%",
        alignItems: "center",
        marginRight: 20,
    },
    currentAvatarImage: {
        width: 80,
        height: 80,
        borderRadius: 40,
        borderWidth: 2,
        borderColor: "#00BFFF",
    },
    changeAvatarButton: {
        marginTop: 8,
        backgroundColor: "#1A1A3A",
        padding: 5,
        borderRadius: 5,
    },
    changeAvatarText: { color: "#00BFFF", fontSize: 12 },
    aliasGroup: { flex: 1, justifyContent: "center" },

    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.7)",
        justifyContent: "center",
        alignItems: "center",
    },
    modalContent: {
        width: "100%",
        height: "70%",
        backgroundColor: "#0A0A1F",
        borderRadius: 10,
        padding: 20,
        borderWidth: 2,
        borderColor: "#00FF7F",
    },
    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 20,
    },
    modalTitle: { fontSize: 22, fontWeight: "bold", color: "white" },
    row: { justifyContent: "space-around" },
    avatarChoice: {
        width: 65,
        height: 65,
        margin: 8,
        borderWidth: 2,
        borderColor: "transparent",
        borderRadius: 32,
    },
    selectedAvatar: { borderColor: "#00FF7F" },
    avatarImage: { width: "100%", height: "100%", borderRadius: 30 },
    fieldContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 15,
        paddingVertical: 5,
    },
    labelText: { fontSize: 18, color: "#DDD", fontWeight: "500" },
    valueText: { fontSize: 18, color: "white", maxWidth: "60%" },
    switchContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 20,
        paddingVertical: 10,
        borderTopWidth: 1,
        borderTopColor: "#1A1A3A",
    },
    locationInfo: { color: "#00BFFF", marginTop: 15, textAlign: "center" },
    aliasSection: {
        flexDirection: "row",
        marginBottom: 20,
        alignItems: "center",
    },
    input: {
        height: 45,
        flex: 1,
        borderColor: "#00FF7F",
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 15,
        color: "white",
        backgroundColor: "#1A1A3A",
        marginRight: 10,
    },
    saveButton: { backgroundColor: "#00FF7F", padding: 10, borderRadius: 8 },
    disabledButton: { backgroundColor: "#00AA50" },
    buttonText: { color: "black", fontWeight: "bold" },
    logout: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 20,
        paddingVertical: 10,
        borderTopWidth: 1,
        borderTopColor: "#1A1A3A",
    },
    logoutButton: { padding: 10, borderRadius: 8, backgroundColor: "#1A1A3A" },
    logoutText: { color: "#FF6347", fontSize: 16 },
});

export default ProfileScreen;
