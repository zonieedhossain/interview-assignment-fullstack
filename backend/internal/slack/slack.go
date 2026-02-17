package slack

import (
	"fmt"
	"log"
)

// Client defines the interface for Slack operations
type Client interface {
	PublishMessage(channel, message string) error
}

// MockClient is a captured implementation for testing/demo
type MockClient struct{}

func NewMockClient() Client {
	return &MockClient{}
}

func (m *MockClient) PublishMessage(channel, message string) error {
	// Simulate sending to Slack by logging to console
	log.Printf("[SLACK MOCK] [%s]: %s\n", channel, message)
	return nil
}

// RealClient would implement the actual Slack API
type RealClient struct {
	Token string
}

func (r *RealClient) PublishMessage(channel, message string) error {
	// Actual Slack API logic would go here
	fmt.Printf("Real Slack message to %s: %s\n", channel, message)
	return nil
}
