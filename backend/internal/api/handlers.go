package api

import (
	"fmt"
	"net/http"
	"sync"

	"github.com/gin-gonic/gin"
	"rizon/backend/internal/auth"
	"rizon/backend/internal/feedback"
)

type Handler struct {
	authService     *auth.AuthService
	feedbackService *feedback.Service
	onboardedUsers  sync.Map
}

func NewHandler(as *auth.AuthService, fs *feedback.Service) *Handler {
	return &Handler{
		authService:     as,
		feedbackService: fs,
	}
}

// RequestLogin handles the request to generate a magic link.
// It accepts an email address and returns a "sent" status (and debug link for mock).
func (h *Handler) RequestLogin(c *gin.Context) {
	var body struct {
		Email string `json:"email" binding:"required,email"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid email"})
		return
	}

	link, err := h.authService.CreateMagicLink(body.Email)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create link"})
		return
	}

	// In a real app, send email. Here we just return the link for demo/testing
	loginURL := fmt.Sprintf("rizon://login?token=%s", link.Token)
	fmt.Printf("[MOCK EMAIL] Send to %s: Login link is %s\n", body.Email, loginURL)

	c.JSON(http.StatusOK, gin.H{"message": "Login link sent", "debug_link": loginURL})
}

// VerifyLogin verifies the magic link token.
// If valid, it returns a JWT token for the session.
func (h *Handler) VerifyLogin(c *gin.Context) {
	token := c.Query("token")
	if token == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "token required"})
		return
	}

	email, err := h.authService.VerifyMagicLink(token)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": err.Error()})
		return
	}

	jwt, err := h.authService.GenerateToken(email)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "token generation failed"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"token": jwt, "email": email})
}

// SubmitFeedback handles user feedback submission.
// It stores the feedback and publishes it to Slack (mock).
func (h *Handler) SubmitFeedback(c *gin.Context) {
	// Auth middleware should have set email
	email, _ := c.Get("user_email")

	var body struct {
		Content string `json:"content" binding:"required"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "content required"})
		return
	}

	fb, err := h.feedbackService.SubmitFeedback(email.(string), body.Content)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to submit feedback"})
		return
	}

	c.JSON(http.StatusCreated, fb)
}

// CheckOnboarding checks if the user has completed the onboarding flow.
func (h *Handler) CheckOnboarding(c *gin.Context) {
	email, _ := c.Get("user_email")
	_, ok := h.onboardedUsers.Load(email.(string))
	c.JSON(http.StatusOK, gin.H{"onboarded": ok})
}

// CompleteOnboarding marks the onboarding flow as completed for the user.
func (h *Handler) CompleteOnboarding(c *gin.Context) {
	email, _ := c.Get("user_email")
	h.onboardedUsers.Store(email.(string), true)
	c.JSON(http.StatusOK, gin.H{"status": "onboarding completed"})
}
