# Makefile for Rizon Backend

.PHONY: all build run test clean

# Variables
BINARY_NAME=rizon-backend
CMD_PATH=cmd/api/main.go

# Default target
all: build

# Build the binary
build:
	@echo "Building the backend..."
	go build -o bin/$(BINARY_NAME) $(CMD_PATH)

# Run the application
run:
	@echo "Running the backend..."
	go run $(CMD_PATH)

# Run tests
test:
	@echo "Running tests..."
	go test ./...

# Clean build artifacts
clean:
	@echo "Cleaning up..."
	rm -rf bin/
