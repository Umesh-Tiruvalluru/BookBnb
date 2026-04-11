package service

import (
	"errors"
	"math"
	"time"

	"github.com/Umesh-Tiruvalluru/BookBnb/internal/logger"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/models"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/repository"
	"github.com/google/uuid"
)

type BookingService struct {
	repo   *repository.Repository
	logger *logger.AppLogger
}

type CreateBookingRequest struct {
	PropertyID uuid.UUID
	StartDate  string
	EndDate    string
}

func (s *BookingService) CreateBooking(userID uuid.UUID, req CreateBookingRequest) (uuid.UUID, error) {
	startDate, err := time.Parse("2006-01-02", req.StartDate)
	if err != nil {
		return uuid.Nil, errors.New("invalid start_date format, use YYYY-MM-DD")
	}

	endDate, err := time.Parse("2006-01-02", req.EndDate)
	if err != nil {
		return uuid.Nil, errors.New("invalid end_date format, use YYYY-MM-DD")
	}

	if !endDate.After(startDate) {
		return uuid.Nil, errors.New("end date must be after start date")
	}

	property, err := s.repo.GetPropertyByID(req.PropertyID)
	if err != nil {
		return uuid.Nil, errors.New("property not found")
	}

	available, err := s.repo.CheckAvailability(req.PropertyID, startDate, endDate)
	if err != nil {
		return uuid.Nil, errors.New("failed to check availability")
	}
	if !available {
		return uuid.Nil, errors.New("property is not available for the selected dates")
	}

	nights := int(math.Ceil(endDate.Sub(startDate).Hours() / 24))
	totalPrice := float64(nights) * float64(property.PricePerNight)

	return s.repo.CreateBooking(userID, req.PropertyID, startDate, endDate, totalPrice)
}

func (s *BookingService) GetBookings(userID uuid.UUID) ([]models.Booking, error) {
	return s.repo.GetBookings(userID)
}

func (s *BookingService) GetBookingByID(bookingID, userID uuid.UUID, isAdmin bool) (models.GetBooking, error) {
	if isAdmin {
		return s.repo.GetBookingByID(bookingID)
	}

	return s.repo.GetBookingByIDForUser(bookingID, userID)
}

func (s *BookingService) CancelBooking(bookingID, userID uuid.UUID) (string, error) {
	return s.repo.CancelBooking(bookingID, userID)
}
