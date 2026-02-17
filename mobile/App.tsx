import React, { useState, useEffect } from 'react';
import { View, StyleSheet, SafeAreaView, Platform, StatusBar, ActivityIndicator } from 'react-native';
import * as Linking from 'expo-linking';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthScreen } from './src/screens/AuthScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { verifyMagicLink } from './src/api/api';

const App = () => {
    const [token, setToken] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Generate the deep link URL for this device
        const url = Linking.createURL('/');
        loadToken();

        // Handle deep links when app is already open (Warm Start)
        const subscription = Linking.addEventListener('url', handleDeepLink);

        // Handle deep link if app was closed (Cold Start)
        Linking.getInitialURL().then((url) => {
            if (url) handleDeepLink({ url });
        });

        return () => {
            subscription.remove();
        };
    }, []);

    const handleDeepLink = async (event: { url: string }) => {


        // Handle both simple token query params and path-based params
        let urlToken = null;
        try {
            const parsed = Linking.parse(event.url);
            urlToken = parsed.queryParams?.token;

            // Fallback: Manually parse if Linking.parse fails for specific schemes
            if (!urlToken && event.url.includes('token=')) {
                const match = event.url.match(/token=([^&]*)/);
                if (match) urlToken = match[1];
            }
        } catch (e) {
            // Ignore parsing error
        }

        if (urlToken && typeof urlToken === 'string') {
            try {
                const response = await verifyMagicLink(urlToken);
                if (response.data && response.data.token) {
                    handleLogin(response.data.token);
                }
            } catch (e) {
                // Verification failed
            }
        }
    };

    const loadToken = async () => {
        try {
            const savedToken = await AsyncStorage.getItem('auth_token');
            if (savedToken) {
                setToken(savedToken);
            }
        } catch (e) {
            console.error('Failed to load token', e);
        } finally {
            setLoading(false);
        }
    };

    const handleLogin = async (newToken: string) => {
        setToken(newToken);
        try {
            await AsyncStorage.setItem('auth_token', newToken);
        } catch (e) {
            console.error('Failed to save token', e);
        }
    };

    const handleLogout = async () => {
        setToken(null);
        try {
            await AsyncStorage.removeItem('auth_token');
        } catch (e) {
            console.error('Failed to remove token', e);
        }
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {token ? (
                <HomeScreen token={token} onLogout={handleLogout} />
            ) : (
                <AuthScreen onLogin={handleLogin} />
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
        paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default App;
