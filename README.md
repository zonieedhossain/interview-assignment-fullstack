# Rizon App

A React Native mobile application with a Golang backend, featuring magic link authentication, onboarding flows and feedback collection with mocked Slack integration.

## Prerequisites

- **Go**: 1.23+
- **Node.js**: 18+
- **Expo CLI**: `npm install -g expo-cli`
- **Android Studio / Emulator** (for testing)

## 🛡️ Security Features

### Rate Limiting
To prevent abuse, the authentication endpoint is rate-limited:
- **Limit**: 1 request per second per IP address.
- **Mechanism**: Strict interval (minimum 1 second between requests).
- **Scope**: Applied to the `/api/auth/request` endpoint.

---

## 🚀 Backend Setup (Golang)

1.  Navigate to the backend directory:
    ```bash
    cd backend
    ```

2.  Install dependencies:
    ```bash
    go mod download
    ```

3.  Run the server:
    ```bash
    go run cmd/api/main.go
    ```
    The server will start on `http://localhost:8080`.

---

## 📱 Frontend Setup (React Native)

1.  Navigate to the mobile directory:
    ```bash
    cd mobile
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Start the Expo development server:
    ```bash
    npx expo start
    ```

4.  Press `a` to open in Android Emulator or scan the QR code with your device (using Expo Go).

---

## 🔗 Testing Deep Links

This app uses magic links for authentication (`rizon://login?token=...`).

### 1. Android Emulator (Recommended)
Since I developed this using the Android Emulator, this is the most reliable way to test.

1.  **Request a Link**: Enter your email in the app and tap "Send Magic Link".
2.  **Check Console**: The backend logs the link to the terminal (since email sending is mocked).
    ```
    [MOCK EMAIL] Send to test@example.com: Login link is rizon://login?token=...
    ```
3.  **Trigger the Deep Link**:
    Run the following command in a separate terminal:
    ```bash
    npx uri-scheme open "rizon://login?token=YOUR_TOKEN_HERE" --android
    ```
    *Replace `YOUR_TOKEN_HERE` with the actual token from the backend logs.*

### 2. Android Physical Device
If you are running the app on a physical Android device via Expo Go:

1.  Ensure your phone and computer are on the **same Wi-Fi network**.
2.  Copy the full link (`rizon://login?token=...`) from the backend logs.
3.  Send this link to your phone (e.g., via email, WhatsApp or Slack).
4.  **Tap the link** on your phone. It should prompt you to open with Expo Go or the Rizon app.

### 3. iOS / Mac
> **Note:** I do not have access to a Mac or iOS device, so I was unable to verify the deep linking flow on iOS.

However, the standard Expo deep linking setup is implemented. To test on the iOS Simulator (Mac only):
```bash
npx uri-scheme open "rizon://login?token=YOUR_TOKEN_HERE" --ios
```

---

## 📂 Project Structure

### Backend (`/backend`)
-   `cmd/api/main.go`: Entry point, server configuration and routes.
-   `internal/api/handlers.go`: HTTP request handlers.
-   `internal/auth/auth.go`: Magic link generation and JWT handling.
-   `internal/feedback/feedback.go`: Feedback storage (JSON file) and Slack publishing.
-   `internal/middleware`: Rate limiting and Auth middleware.

### Frontend (`/mobile`)
-   `App.tsx`: Main entry point, deep link listeners and auth persistence.
-   `src/screens/AuthScreen.tsx`: Login UI.
-   `src/screens/HomeScreen.tsx`: Main dashboard & onboarding trigger logic.
-   `src/components/OnboardingFlow.tsx`: The 3-step onboarding bottom sheet.
