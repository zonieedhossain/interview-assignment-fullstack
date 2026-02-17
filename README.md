# Full-Stack Interview Assignment

A mobile application with email link-based authentication, one-time onboarding flow, and feedback collection system.

## Features

- 🔐 Email link-based authentication (passwordless)
- 📱 One-time onboarding bottom sheet flow
- � User feedback collection and submission
- 🔔 Slack integration (mocked) for feedback publishing
- 🔄 Deep linking support (cold/warm start)
- � Persistent authentication state

## Tech Stack

### Frontend
- React Native (Expo)
- Deep linking (React Navigation/Expo Linking)
- Async Storage (session persistence)

### Backend
- Golang
- RESTful API
- Email service integration
- Mock Slack API client

## Project Structure
```
/
├── mobile/            # React Native application
├── backend/           # Golang API server
└── README.md
```

## Setup Instructions

### Backend
```bash
cd backend
go mod download
go run cmd/api/main.go
```

### Frontend
```bash
cd mobile
npm install
npx expo start
```

## Implementation Highlights

- Time-limited, single-use authentication links
- Rate limiting for abuse prevention
- Robust onboarding state management
- Race condition prevention in feedback submission
- Abstracted Slack client for easy mock/real swap

---

*Built as a technical assessment for a Full-Stack Developer position*
