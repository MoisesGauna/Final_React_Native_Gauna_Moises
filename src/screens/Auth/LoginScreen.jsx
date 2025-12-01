import React, { useState } from 'react';
import { 
    View, 
    Text, 
    TextInput, 
    StyleSheet, 
    Alert, 
    TouchableOpacity, 
    ScrollView, 
    Platform, 
    KeyboardAvoidingView 
} from 'react-native';
import { useAuth } from '../../context/AuthContext';

const LoginScreen = ({ navigation }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login, isLoading } = useAuth();

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert("Error", "Por favor, introduce email y contraseña.");
            return;
        }
        try {
            await login(email, password);
        } catch (error) {
            Alert.alert("Error de Login", error.message);
        }
    };

    return (
        <KeyboardAvoidingView 
            style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            keyboardVerticalOffset={0}
        >
            <ScrollView 
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.innerContainer}>
                    <Text style={styles.title}>🚀 Space Shooter Login</Text>
                    
                    <TextInput
                        style={styles.input}
                        placeholder="Email"
                        placeholderTextColor="#999"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Contraseña"
                        placeholderTextColor="#999"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                    />
                    
                    <TouchableOpacity 
                        style={[styles.button, isLoading && styles.buttonDisabled]} 
                        onPress={handleLogin} 
                        disabled={isLoading}
                    >
                        <Text style={styles.buttonText}>{isLoading ? 'Cargando...' : 'Iniciar Sesión'}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                        <Text style={styles.linkText}>¿No tienes cuenta? Regístrate</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: { 
        flex: 1, 
        backgroundColor: '#0A0A1F'
    }, 
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 30,
    },
    innerContainer: {
    },
    title: { 
        fontSize: 28, 
        color: '#00FF7F', 
        fontWeight: 'bold', 
        marginBottom: 40, 
        textAlign: 'center' 
    },
    input: { 
        height: 50, 
        borderColor: '#00FF7F', 
        borderWidth: 1, 
        borderRadius: 8, 
        paddingHorizontal: 15, 
        marginBottom: 20, 
        color: 'white', 
        backgroundColor: '#1A1A3A' 
    },
    button: { 
        backgroundColor: '#00FF7F', 
        padding: 15, 
        borderRadius: 8, 
        alignItems: 'center', 
        marginBottom: 15 
    },
    buttonDisabled: { 
        backgroundColor: '#00AA50' 
    },
    buttonText: { 
        color: 'black', 
        fontSize: 18, 
        fontWeight: 'bold' 
    },
    linkText: { 
        color: '#00BFFF', 
        textAlign: 'center', 
        marginTop: 15 
    }
});

export default LoginScreen;