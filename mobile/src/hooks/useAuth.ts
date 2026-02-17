import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Linking from 'expo-linking'; // Or standard Linking for bare RN
import { verifyMagicLink } from '../api/api';

export const useAuth = () => {
    const [userToken, setUserToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadToken = async () => {
            const token = await AsyncStorage.getItem('userToken');
            setUserToken(token);
            setIsLoading(false);
        };
        loadToken();
    }, []);

    const handleDeepLink = async (url: string) => {
        const { queryParams } = Linking.parse(url);
        if (queryParams?.token) {
            try {
                const response = await verifyMagicLink(queryParams.token as string);
                const { token } = response.data;
                await AsyncStorage.setItem('userToken', token);
                setUserToken(token);
                return true;
            } catch (error) {
                console.error('Magic link verification failed', error);
            }
        }
        return false;
    };

    const logout = async () => {
        await AsyncStorage.removeItem('userToken');
        setUserToken(null);
    };

    return { userToken, isLoading, handleDeepLink, logout };
};
