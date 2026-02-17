package middleware

import (
	"net/http"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
)

// Simple in-memory rate limiter
// Limits each IP to 1 request every 'limit' duration
// Cleans up old entries periodically
type RateLimiter struct {
	visits sync.Map
	limit  time.Duration
}

func NewRateLimiter(limit time.Duration) *RateLimiter {
	rl := &RateLimiter{
		limit: limit,
	}
	// Start cleanup routine
	go rl.cleanup()
	return rl
}

func (rl *RateLimiter) cleanup() {
	for {
		time.Sleep(time.Minute * 10)
		rl.visits.Range(func(key, value interface{}) bool {
			lastVisit := value.(time.Time)
			if time.Since(lastVisit) > rl.limit*2 {
				rl.visits.Delete(key)
			}
			return true
		})
	}
}

func (rl *RateLimiter) Middleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		ip := c.ClientIP()
		
		val, ok := rl.visits.Load(ip)
		if ok {
			lastVisit := val.(time.Time)
			if time.Since(lastVisit) < rl.limit {
				c.AbortWithStatusJSON(http.StatusTooManyRequests, gin.H{
					"error": "too many requests, please try again later",
				})
				return
			}
		}

		rl.visits.Store(ip, time.Now())
		c.Next()
	}
}
