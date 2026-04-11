package service

import (
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/config"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/repository"
)

type Service struct {
	Auth     *AuthService
	Booking  *BookingService
	Property *PropertyService
	Payment  *PaymentService
	Review   *ReviewService
	Storage  *StorageService
	Email    *EmailService
}

func NewService(repo *repository.Repository, cfg *config.Config) *Service {
	emailSvc := NewEmailService(repo, cfg.Email.ResendAPIKey, cfg.Email.FromAddress, cfg.Env, cfg.Logger)
	paymentSvc := NewPaymentService(repo, cfg.Logger, *cfg)
	paymentSvc.email = emailSvc

	reviewSvc := &ReviewService{repo: repo, logger: cfg.Logger, email: emailSvc}

	emailSvc.Start()

	return &Service{
		Auth:     &AuthService{repo: repo, jwtSecret: cfg.JwtSecret, logger: cfg.Logger},
		Booking:  &BookingService{repo: repo, logger: cfg.Logger},
		Property: &PropertyService{repo: repo, logger: cfg.Logger},
		Payment:  paymentSvc,
		Review:   reviewSvc,
		Storage:  NewStorageService(repo, cfg.Cloudinary.CloudName, cfg.Cloudinary.APIKey, cfg.Cloudinary.APISecret, cfg.Logger),
		Email:    emailSvc,
	}
}
