package config

import (
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/logger"
)

type Config struct {
	Port string
	Env  string
	DB   struct {
		Dsn          string // Database String
		MaxOpenConns int
		MaxIdleConns int
		MaxIdleTime  string
	}
	Logger    *logger.AppLogger
	JwtSecret string
	Email struct {
		ResendAPIKey string
		FromAddress  string
	}
	Cloudinary struct {
		CloudName string
		APIKey    string
		APISecret string
	}
	Stripe struct {
		SecretKey     string
		WebhookSecret string
		SuccessURL    string
		CancelURL     string
	}
}
