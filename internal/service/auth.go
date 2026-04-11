package service

import (
	"errors"

	"github.com/Umesh-Tiruvalluru/BookBnb/internal/helper"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/logger"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/models"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/repository"
	"github.com/google/uuid"
)

type AuthService struct {
	repo      *repository.Repository
	jwtSecret string
	logger    *logger.AppLogger
}

type AuthResponse struct {
	Token string            `json:"token"`
	User  models.UserDetails `json:"user"`
}

func (s *AuthService) Register(firstName, lastName, email, password string) (*AuthResponse, error) {
	if email == "" || password == "" || firstName == "" {
		return nil, errors.New("first_name, email and password are required")
	}

	pwHash, err := helper.HashPassword(password)
	if err != nil {
		return nil, errors.New("unable to hash password")
	}

	user := models.RegisterUser{
		FirstName:    firstName,
		LastName:     lastName,
		Email:        email,
		PasswordHash: pwHash,
	}

	id, err := s.repo.RegisterUser(&user)
	if err != nil {
		return nil, err
	}

	token, err := helper.CreateToken(id, "guest", s.jwtSecret)
	if err != nil {
		return nil, errors.New("failed to create token")
	}

	return &AuthResponse{
		Token: token,
		User: models.UserDetails{
			ID:        id,
			FirstName: firstName,
			LastName:  lastName,
			Email:     email,
			Role:      "guest",
		},
	}, nil
}

func (s *AuthService) Login(email, password string) (*AuthResponse, error) {
	usr, err := s.repo.LoginUser(email)
	if err != nil {
		return nil, errors.New("invalid email or password")
	}

	if !helper.CheckPasswordHash(password, usr.PasswordHash) {
		return nil, errors.New("invalid email or password")
	}

	token, err := helper.CreateToken(usr.ID, usr.Role, s.jwtSecret)
	if err != nil {
		return nil, errors.New("failed to create token")
	}

	userDetails, err := s.repo.UserDetails(usr.ID)
	if err != nil {
		return nil, errors.New("failed to fetch user details")
	}

	return &AuthResponse{
		Token: token,
		User:  userDetails,
	}, nil
}

func (s *AuthService) GetUserDetails(userID uuid.UUID) (models.UserDetails, error) {
	return s.repo.UserDetails(userID)
}
