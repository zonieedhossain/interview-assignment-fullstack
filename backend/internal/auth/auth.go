package auth

import (
	"errors"
	"sync"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
	"rizon/backend/internal/models"
)

var jwtKey = []byte("rizon_secret_key") // In production, move to env

type Claims struct {
	Email string `json:"email"`
	jwt.RegisteredClaims
}

type AuthService struct {
	links map[string]*models.MagicLink
	mu    sync.RWMutex
}

func NewAuthService() *AuthService {
	return &AuthService{
		links: make(map[string]*models.MagicLink),
	}
}

// CreateMagicLink generates a new magic link for the given email.
// It creates a secure token and stores it with an expiration time.
func (s *AuthService) CreateMagicLink(email string) (*models.MagicLink, error) {
	token := uuid.New().String()
	link := &models.MagicLink{
		Email:     email,
		Token:     token,
		ExpiresAt: time.Now().Add(15 * time.Minute), // Link expires in 15 minutes
		Used:      false,
	}
	s.mu.Lock()
	s.links[token] = link
	s.mu.Unlock()
	return link, nil
}

// VerifyMagicLink checks if the token is valid, not expired, and not used.
// It marks the token as used upon successful verification.
func (s *AuthService) VerifyMagicLink(token string) (string, error) {
	s.mu.RLock()
	link, ok := s.links[token]
	s.mu.RUnlock()

	if !ok {
		return "", errors.New("invalid token")
	}

	s.mu.Lock()
	defer s.mu.Unlock()

	// Re-check in case another goroutine used it
	if link.Used {
		return "", errors.New("token already used")
	}
	if time.Now().After(link.ExpiresAt) {
		return "", errors.New("token expired")
	}

	link.Used = true
	return link.Email, nil
}

func (s *AuthService) GenerateToken(email string) (string, error) {
	expirationTime := time.Now().Add(24 * time.Hour)
	claims := &Claims{
		Email: email,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(expirationTime),
		},
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString(jwtKey)
}

func (s *AuthService) ValidateToken(tokenString string) (*Claims, error) {
	claims := &Claims{}
	token, err := jwt.ParseWithClaims(tokenString, claims, func(token *jwt.Token) (interface{}, error) {
		return jwtKey, nil
	})

	if err != nil || !token.Valid {
		return nil, errors.New("invalid token")
	}
	return claims, nil
}
