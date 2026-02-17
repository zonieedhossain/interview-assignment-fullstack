import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StatusBar } from 'react-native';
import * as Linking from 'expo-linking';
import { requestMagicLink, verifyMagicLink } from '../api/api';
import { colors, spacing, typography } from '../theme';

interface AuthScreenProps {
    onLogin: (token: string, email: string) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin }) => {
    const [email, setEmail] = useState('');
    const [token, setToken] = useState('');
    const [step, setStep] = useState<'email' | 'token'>('email');
    const [loading, setLoading] = useState(false);

    const handleRequestLink = async () => {
        if (!email) {
            Alert.alert('Error', 'Please enter your email');
            return;
        }
        setLoading(true);
        try {
            await requestMagicLink(email);
            setStep('token');
            Alert.alert('Success', 'Magic link sent! Check your console/email for the token.');
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to request magic link');

        } finally {
            setLoading(false);
        }
    };

    const handleVerifyToken = async (tokenToVerify?: string) => {
        const tokenValue = tokenToVerify || token;
        if (!tokenValue) {
            Alert.alert('Error', 'Please enter the token');
            return;
        }
        setLoading(true);
        try {
            const cleanToken = tokenValue.trim();
            const response = await verifyMagicLink(cleanToken);
            onLogin(response.data.token, response.data.email);
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Invalid token');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    // Listen for incoming deep links to automatically verify token
    React.useEffect(() => {
        const handleDeepLink = (event: { url: string }) => {
            try {
                const url = new URL(event.url);
                const tokenParam = url.searchParams.get('token');
                if (tokenParam) {
                    setToken(tokenParam);
                    setStep('token');
                    handleVerifyToken(tokenParam);
                }
            } catch (e) {
                // Ignore deep link parsing errors
            }
        };

        Linking.getInitialURL().then((url) => {
            if (url) handleDeepLink({ url });
        });
        const subscription = Linking.addEventListener('url', handleDeepLink);
        return () => subscription.remove();
    }, []);

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.card}>
                    <Text style={styles.title}>Rizon</Text>
                    <Text style={styles.subtitle}>{step === 'email' ? 'Sign in to your account' : 'Verify your login'}</Text>

                    {step === 'email' ? (
                        <>
                            <View style={styles.inputContainer}>
                                <Text style={styles.label}>Email Address</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="you@example.com"
                                    placeholderTextColor={colors.textSecondary}
                                    value={email}
                                    onChangeText={setEmail}
                                    autoCapitalize="none"
                                    keyboardType="email-address"
                                />
                            </View>
                            <TouchableOpacity
                                style={[styles.button, (loading || !email) && styles.buttonDisabled]}
                                onPress={handleRequestLink}
                                disabled={loading || !email}
                            >
                                {loading ? (
                                    <ActivityIndicator color={colors.white} />
                                ) : (
                                    <Text style={styles.buttonText}>Send Magic Link</Text>
                                )}
                            </TouchableOpacity>


                        </>
                    ) : (
                        <>
                            <View style={styles.inputContainer}>
                                <Text style={styles.label}>Enter Token</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Paste token here"
                                    placeholderTextColor={colors.textSecondary}
                                    value={token}
                                    onChangeText={setToken}
                                    autoCapitalize="none"
                                />
                            </View>
                            <TouchableOpacity
                                style={[styles.button, (loading || !token) && styles.buttonDisabled]}
                                onPress={() => handleVerifyToken()}
                                disabled={loading || !token}
                            >
                                {loading ? (
                                    <ActivityIndicator color={colors.white} />
                                ) : (
                                    <Text style={styles.buttonText}>Login</Text>
                                )}
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.secondaryButton}
                                onPress={() => setStep('email')}
                                disabled={loading}
                            >
                                <Text style={styles.secondaryButtonText}>Back to Email</Text>
                            </TouchableOpacity>
                        </>
                    )}
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
        paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: spacing.lg,
    },
    card: {
        backgroundColor: colors.surface,
        borderRadius: spacing.md,
        padding: spacing.xl,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        width: '100%',
        maxWidth: 400,
        alignSelf: 'center',
    },
    title: {
        fontSize: typography.fontSizes.xxl,
        fontWeight: 'bold',
        color: colors.black,
        textAlign: 'center',
        marginBottom: spacing.xs,
    },
    subtitle: {
        fontSize: typography.fontSizes.md,
        color: colors.textSecondary,
        textAlign: 'center',
        marginBottom: spacing.xl,
    },
    inputContainer: {
        marginBottom: spacing.lg,
    },
    label: {
        fontSize: typography.fontSizes.sm,
        color: colors.text,
        marginBottom: spacing.xs,
        fontWeight: '500',
    },
    input: {
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: spacing.sm,
        padding: spacing.md,
        fontSize: typography.fontSizes.md,
        color: colors.text,
        backgroundColor: colors.lightGray,
    },
    button: {
        backgroundColor: colors.black,
        paddingVertical: spacing.md,
        borderRadius: spacing.sm,
        alignItems: 'center',
        marginTop: spacing.sm,
    },
    buttonDisabled: {
        opacity: 0.7,
    },
    buttonText: {
        color: colors.white,
        fontSize: typography.fontSizes.md,
        fontWeight: 'bold',
    },
    secondaryButton: {
        marginTop: spacing.md,
        alignItems: 'center',
        paddingVertical: spacing.sm,
    },
    secondaryButtonText: {
        color: colors.textSecondary,
        fontSize: typography.fontSizes.sm,
    },
});
