import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const useOnboarding = (userToken: string | null) => {
    const [showOnboarding, setShowOnboarding] = useState(false);

    useEffect(() => {
        const checkOnboarding = async () => {
            if (userToken) {
                const hasFinished = await AsyncStorage.getItem(`onboarding_finished_${userToken}`);
                if (!hasFinished) {
                    setShowOnboarding(true);
                }
            }
        };
        checkOnboarding();
    }, [userToken]);

    const finishOnboarding = async () => {
        if (userToken) {
            await AsyncStorage.setItem(`onboarding_finished_${userToken}`, 'true');
            setShowOnboarding(false);
        }
    };

    return { showOnboarding, finishOnboarding };
};
