package feedback

import (
	"encoding/json"
	"fmt"
	"os"
	"sync"
	"time"

	"rizon/backend/internal/models"
	"rizon/backend/internal/slack"
)

const storageFile = "feedback_data.json"

type Service struct {
	client    slack.Client
	feedbacks []models.Feedback
	mu        sync.RWMutex
}

func NewService(client slack.Client) *Service {
	s := &Service{
		client:    client,
		feedbacks: make([]models.Feedback, 0),
	}
	s.load()
	return s
}

func (s *Service) load() {
	file, err := os.ReadFile(storageFile)
	if err != nil {
		if !os.IsNotExist(err) {
			fmt.Printf("Error reading feedback file: %v\n", err)
		}
		return
	}
	
	if err := json.Unmarshal(file, &s.feedbacks); err != nil {
		fmt.Printf("Error unmarshalling feedback data: %v\n", err)
	}
}

func (s *Service) save() {
	data, err := json.MarshalIndent(s.feedbacks, "", "  ")
	if err != nil {
		fmt.Printf("Error marshalling feedback data: %v\n", err)
		return
	}
	
	if err := os.WriteFile(storageFile, data, 0644); err != nil {
		fmt.Printf("Error saving feedback file: %v\n", err)
	}
}

// SubmitFeedback stores user feedback and publishes it to Slack.
// It persists the feedback to a JSON file for durability.
func (s *Service) SubmitFeedback(userID, content string) (*models.Feedback, error) {
	s.mu.Lock()
	defer s.mu.Unlock()

	feedback := models.Feedback{
		ID:        fmt.Sprintf("%d", time.Now().UnixNano()),
		UserID:    userID,
		Content:   content,
		CreatedAt: time.Now(),
	}

	s.feedbacks = append(s.feedbacks, feedback)
	s.save() // persist to file

	// Publish to Slack
	msg := fmt.Sprintf("New feedback from %s: %s", feedback.UserID, feedback.Content)
	if err := s.client.PublishMessage("#feedback", msg); err != nil {
		fmt.Printf("Failed to publish to slack: %v\n", err)
	}

	return &feedback, nil
}
