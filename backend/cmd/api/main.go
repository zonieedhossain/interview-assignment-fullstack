package main

import (
	"log"
	"time"

	"github.com/gin-gonic/gin"
	"rizon/backend/internal/api"
	"rizon/backend/internal/auth"
	"rizon/backend/internal/feedback"
	"rizon/backend/internal/middleware"
	"rizon/backend/internal/slack"
)

func main() {
	// Initialize Gin router
	r := gin.Default()
	
	// Add CORS middleware to allow requests from different origins (e.g. mobile app, web)
	r.Use(middleware.CORSMiddleware())

	// Initialize services
	// AuthService handles magic link generation and token verification
	authService := auth.NewAuthService()
	// SlackClient is a mock implementation for demonstration purposes
	slackClient := slack.NewMockClient()
	// FeedbackService manages feedback submission and persistence
	feedbackService := feedback.NewService(slackClient)
	// API Handler connects services to HTTP endpoints
	handler := api.NewHandler(authService, feedbackService)

	// Public routes
	// Rate limiter: 1 request per second per IP to prevent abuse
	limiter := middleware.NewRateLimiter(time.Second)
	// Endpoint to request a magic link
	r.POST("/api/auth/request", limiter.Middleware(), handler.RequestLogin)
	// Endpoint to verify the magic link token
	r.GET("/api/auth/verify", handler.VerifyLogin)

	// Protected routes - Require valid JWT token
	protected := r.Group("/api")
	protected.Use(middleware.AuthMiddleware(authService))
	{
		// Submit user feedback
		protected.POST("/feedback", handler.SubmitFeedback)
		// Check if user has completed onboarding
		protected.GET("/onboarding/status", handler.CheckOnboarding)
		// Mark onboarding as complete
		protected.POST("/onboarding/complete", handler.CompleteOnboarding)
	}

	log.Println("Backend server starting on :8080")
	if err := r.Run(":8080"); err != nil {
		log.Fatalf("could not run server: %v", err)
	}
}
