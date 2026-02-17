import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Platform, TouchableOpacity, Image } from 'react-native';
import * as Linking from 'expo-linking';
import { submitFeedback } from '../api/api';
import { colors, spacing, typography } from '../theme';
import AsyncStorage from '@react-native-async-storage/async-storage';

const RizonLogo = () => (
    <View style={styles.logoContainer}>
        <Text style={styles.logoText}>RIZON</Text>
    </View>
);




export const OnboardingFlow = ({ token, onFinish, initialStep = 1 }: { token: string, onFinish: () => void, initialStep?: number }) => {
    // Steps: 1 = Question, 2 = Feedback (Negative), 3 = Rate/Store (Positive)
    const [step, setStep] = useState(initialStep);
    const [feedback, setFeedback] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleYes = async () => {
        try {
            // Schedule review for 3 days later
            const threeDaysLater = Date.now() + (3 * 24 * 60 * 60 * 1000);
            await AsyncStorage.setItem(`review_scheduled_date_${token}`, threeDaysLater.toString());
            onFinish(); // Close the onboarding flow
        } catch (e) {
            console.error(e);
            onFinish();
        }
    };

    const handleSendFeedback = async () => {
        setIsSubmitting(true);
        setError(null);
        try {
            await submitFeedback(token, feedback);
            setIsSuccess(true);
            setTimeout(onFinish, 2000);
        } catch (err) {
            setError('Failed to send feedback. Please try again.');
            setIsSubmitting(false);
        }
    };

    const handleOpenStore = () => {
        const url = Platform.OS === 'android'
            ? 'market://details?id=com.rizon.app'
            : 'itms-apps://itunes.apple.com/app/id123456789';
        Linking.openURL(url).catch(err => console.error("Couldn't load page", err));
        setIsSuccess(true);
        setTimeout(onFinish, 2000);
    };

    const renderHandle = () => (
        <View style={styles.handleContainer}>
            <View style={styles.handle} />
        </View>
    );



    // Step 1: Enjoying Rizon?
    if (step === 1) {
        return (
            <View style={styles.sheet}>
                {renderHandle()}
                <View style={styles.content}>
                    <RizonLogo />
                    <Text style={styles.title}>Enjoying Rizon so far?</Text>
                    <Text style={styles.subtitle}>Your feedback helps us build a better money experience.</Text>

                    <View style={styles.buttonRow}>
                        <TouchableOpacity style={[styles.secondaryButton, styles.flexButton]} onPress={() => setStep(2)}>
                            <Text style={styles.secondaryButtonText}>Not yet</Text>
                        </TouchableOpacity>

                        <View style={{ width: 15 }} />

                        <TouchableOpacity style={[styles.primaryButton, styles.flexButton]} onPress={handleYes}>
                            <Text style={styles.primaryButtonText}>Yes, loving it</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        );
    }

    // Step 2: Negative Feedback -> Collect details
    if (step === 2) {
        return (
            <View style={styles.sheet}>
                {renderHandle()}
                <View style={styles.content}>
                    {isSuccess ? (
                        <View style={styles.successContainer}>
                            <Text style={styles.successTitle}>Thank you!</Text>
                            <Text style={styles.subtitle}>Your feedback has been sent.</Text>
                        </View>
                    ) : (
                        <>
                            <Text style={styles.title}>Help us improve Rizon</Text>
                            <Text style={styles.subtitle}>Tell us what didn't feel right, we read every message.</Text>

                            <TextInput
                                style={styles.input}
                                placeholder="Type your feedback here..."
                                placeholderTextColor={colors.textSecondary}
                                value={feedback}
                                onChangeText={setFeedback}
                                multiline
                            />
                            {error && <Text style={styles.error}>{error}</Text>}

                            <TouchableOpacity
                                style={[styles.primaryButton, (isSubmitting || !feedback.trim()) && styles.disabledButton]}
                                onPress={handleSendFeedback}
                                disabled={isSubmitting || !feedback.trim()}
                            >
                                <Text style={styles.primaryButtonText}>
                                    {isSubmitting ? "Sending..." : "Send feedback"}
                                </Text>
                            </TouchableOpacity>
                        </>
                    )}
                </View>
            </View>
        );
    }

    // Step 3: Positive Feedback -> Redirect to Store
    if (step === 3) {
        return (
            <View style={styles.sheet}>
                {renderHandle()}
                <View style={styles.content}>
                    {isSuccess ? (
                        <View style={styles.successContainer}>
                            <Text style={styles.successTitle}>Thanks for your support!</Text>
                        </View>
                    ) : (
                        <>
                            <Image
                                source={require('../../assets/review_icon.png')}
                                style={styles.reviewIcon}
                                resizeMode="contain"
                            />
                            <Text style={styles.title}>Got a minute to help us grow?</Text>
                            <Text style={styles.subtitle}>It takes less than a minute and helps us a lot.</Text>

                            <TouchableOpacity style={styles.primaryButton} onPress={handleOpenStore}>
                                <Text style={styles.primaryButtonText}>Leave a review</Text>
                            </TouchableOpacity>
                        </>
                    )}
                </View>
            </View>
        );
    }

    return null;
};

const styles = StyleSheet.create({
    sheet: {
        padding: spacing.lg,
        backgroundColor: colors.surface,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingBottom: 40,
        minHeight: 400,
    },
    handleContainer: {
        alignItems: 'center',
        marginBottom: 20,
    },
    handle: {
        width: 40,
        height: 4,
        backgroundColor: colors.border,
        borderRadius: 2,
    },
    content: {
        alignItems: 'center',
        width: '100%',
    },
    logoContainer: {
        width: 80,
        height: 80,
        backgroundColor: '#FFFF00', // Keeping branding color
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.lg,
        borderRadius: 12,
    },
    logoText: {
        fontWeight: '900',
        fontSize: 16,
        color: colors.black,
    },
    reviewIcon: {
        width: 80,
        height: 80,
        marginBottom: spacing.lg,
        borderRadius: 16, // Rounded corners for the icon
    },
    title: {
        fontSize: typography.fontSizes.xl,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: spacing.sm,
        color: colors.text,
    },
    subtitle: {
        fontSize: typography.fontSizes.md,
        color: colors.textSecondary,
        textAlign: 'center',
        marginBottom: spacing.xl,
        lineHeight: 22,
    },
    buttonRow: {
        flexDirection: 'row',
        width: '100%',
        justifyContent: 'space-between',
    },
    flexButton: {
        flex: 1,
    },
    primaryButton: {
        backgroundColor: colors.black,
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.lg,
        borderRadius: 50,
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    primaryButtonText: {
        color: colors.white,
        fontSize: typography.fontSizes.md,
        fontWeight: '600',
    },
    secondaryButton: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.border,
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.lg,
        borderRadius: 50,
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    secondaryButtonText: {
        color: colors.text,
        fontSize: typography.fontSizes.md,
        fontWeight: '600',
    },
    disabledButton: {
        backgroundColor: colors.textSecondary,
    },
    input: {
        width: '100%',
        height: 120,
        backgroundColor: colors.lightGray, // Ensure this matches the light gray input background
        borderRadius: 12, // Rounded corners
        padding: spacing.md,
        fontSize: typography.fontSizes.md,
        color: colors.text,
        marginBottom: spacing.lg,
        textAlignVertical: 'top',
    },
    error: {
        color: colors.error,
        marginBottom: 10,
    },
    textButton: {
        marginTop: spacing.md,
        padding: 10,
    },
    textButtonText: {
        color: colors.textSecondary,
        fontSize: typography.fontSizes.sm,
        fontWeight: '500',
    },
    backButton: {
        position: 'absolute',
        top: spacing.lg,
        left: spacing.lg,
        zIndex: 10,
        padding: spacing.xs,
    },
    backButtonText: {
        color: colors.textSecondary,
        fontSize: typography.fontSizes.md,
    },
    successContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        height: 200,
    },
    successTitle: {
        fontSize: typography.fontSizes.xl,
        fontWeight: 'bold',
        color: colors.text,
        marginBottom: spacing.sm,
    },
});
