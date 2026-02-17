import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Modal, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getOnboardingStatus, completeOnboarding } from '../api/api';
import { OnboardingFlow } from '../components/OnboardingFlow';
import { colors, spacing, typography } from '../theme';

interface HomeScreenProps {
    token: string;
    onLogout: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ token, onLogout }) => {
    const [loading, setLoading] = useState(true);
    const [showOnboarding, setShowOnboarding] = useState(false);
    const [initialStep, setInitialStep] = useState(1);

    useEffect(() => {
        checkOnboarding();
    }, []);

    const checkOnboarding = async () => {
        try {
            // 1. Check if we need to show the delayed review (HIGHEST PRIORITY)
            const reviewScheduled = await AsyncStorage.getItem(`review_scheduled_date_${token}`);

            if (reviewScheduled) {
                const scheduledTime = parseInt(reviewScheduled, 10);
                if (Date.now() > scheduledTime) {
                    // It's time to show the review!
                    await AsyncStorage.removeItem(`review_scheduled_date_${token}`);
                    setInitialStep(3);
                    setShowOnboarding(true);
                    setLoading(false);
                    return;
                }
            }

            // 2. Check local storage for general onboarding
            const localStatus = await AsyncStorage.getItem(`onboarding_completed_${token}`);
            if (localStatus === 'true') {
                setLoading(false);
                return;
            }

            // 3. Fallback: Check API (optional)
            try {
                const response = await getOnboardingStatus(token);
                if (response.data.onboarded) {
                    await AsyncStorage.setItem(`onboarding_completed_${token}`, 'true');
                    setLoading(false);
                    return;
                }
            } catch (e) {
                console.error("Failed to sync onboarding status", e);
            }

            // 4. Show initial onboarding if nothing else matched
            setShowOnboarding(true);
        } catch (error) {
            console.error("Error checking onboarding status", error);
        } finally {
            setLoading(false);
        }
    };

    const handleOnboardingFinish = async () => {
        try {
            await completeOnboarding(token);
            await AsyncStorage.setItem(`onboarding_completed_${token}`, 'true');
            setShowOnboarding(false);
        } catch (error) {
            console.error('Failed to complete onboarding', error);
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
        <View style={styles.container}>
            <Text style={styles.title}>Home Screen</Text>
            <Text style={styles.text}>Welcome to the main app!</Text>

            <TouchableOpacity style={styles.button} onPress={onLogout}>
                <Text style={styles.buttonText}>Logout</Text>
            </TouchableOpacity>

            <Modal
                visible={showOnboarding}
                animationType="slide"
                transparent={true}
                onRequestClose={() => { }} // Prevent back button closing
            >
                <View style={styles.modalOverlay}>
                    <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                        style={styles.keyboardAvoidingView}
                    >
                        <View style={styles.bottomSheetContainer}>
                            <OnboardingFlow
                                key={initialStep}
                                token={token}
                                onFinish={handleOnboardingFinish}
                                initialStep={initialStep}
                            />
                        </View>
                    </KeyboardAvoidingView>
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background,
    },
    title: {
        fontSize: typography.fontSizes.xxl,
        fontWeight: 'bold',
        marginBottom: spacing.md,
        color: colors.primary,
    },
    text: {
        fontSize: typography.fontSizes.md,
        color: colors.text,
        marginBottom: spacing.xl,
    },
    button: {
        backgroundColor: colors.black,
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.xl,
        borderRadius: spacing.sm,
        marginTop: spacing.md,
    },
    buttonText: {
        color: colors.white,
        fontSize: typography.fontSizes.md,
        fontWeight: 'bold',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    keyboardAvoidingView: {
        width: '100%',
        justifyContent: 'flex-end',
    },
    bottomSheetContainer: {
        width: '100%',
    },
});
