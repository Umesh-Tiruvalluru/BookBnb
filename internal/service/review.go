package service

import (
	"errors"
	"time"

	"github.com/Umesh-Tiruvalluru/BookBnb/internal/logger"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/models"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/repository"
	"github.com/google/uuid"
)

type ReviewService struct {
	repo   *repository.Repository
	logger *logger.AppLogger
	email  *EmailService
}

func (s *ReviewService) CreateReview(userID uuid.UUID, req models.CreateReviewRequest) (uuid.UUID, error) {
	if req.Rating < 1 || req.Rating > 5 {
		return uuid.Nil, errors.New("rating must be between 1 and 5")
	}

	if req.Comment == "" {
		return uuid.Nil, errors.New("comment is required")
	}

	propertyID, endDate, status, err := s.repo.GetBookingForReview(req.BookingID, userID)
	if err != nil {
		return uuid.Nil, errors.New("booking not found or does not belong to you")
	}

	if status != "booked" {
		return uuid.Nil, errors.New("can only review completed bookings")
	}

	if time.Now().Before(endDate) {
		return uuid.Nil, errors.New("can only review after your stay has ended")
	}

	review := models.Review{
		BookingID:  req.BookingID,
		PropertyID: propertyID,
		UserID:     userID,
		Rating:     req.Rating,
		Comment:    req.Comment,
	}

	reviewID, err := s.repo.CreateReview(review)
	if err != nil {
		return uuid.Nil, err
	}

	if s.email != nil {
		go func() {
			ownerEmail, ownerName, propertyTitle, emailErr := s.repo.GetPropertyOwnerEmail(propertyID)
			if emailErr != nil {
				return
			}
			review.FirstName = ""
			createdReview, getErr := s.repo.GetReviewByID(reviewID)
			if getErr != nil {
				return
			}
			_, reviewerFirst, _ := s.repo.GetUserEmailByID(userID)
			createdReview.FirstName = reviewerFirst
			s.email.SendReviewNotification(ownerEmail, ownerName, propertyTitle, createdReview)
		}()
	}

	return reviewID, nil
}

func (s *ReviewService) GetPropertyReviews(propertyID uuid.UUID) ([]models.Review, models.PropertyRatingSummary, error) {
	reviews, err := s.repo.GetReviewsByPropertyID(propertyID)
	if err != nil {
		return nil, models.PropertyRatingSummary{}, err
	}

	summary, err := s.repo.GetPropertyRatingSummary(propertyID)
	if err != nil {
		return nil, models.PropertyRatingSummary{}, err
	}

	return reviews, summary, nil
}

func (s *ReviewService) UpdateReview(reviewID, userID uuid.UUID, req models.UpdateReviewRequest) error {
	existing, err := s.repo.GetReviewByID(reviewID)
	if err != nil {
		return errors.New("review not found")
	}

	if existing.UserID != userID {
		return errors.New("you can only update your own reviews")
	}

	if req.Rating != nil && (*req.Rating < 1 || *req.Rating > 5) {
		return errors.New("rating must be between 1 and 5")
	}

	return s.repo.UpdateReview(reviewID, req.Rating, req.Comment)
}

func (s *ReviewService) DeleteReview(reviewID, userID uuid.UUID) error {
	existing, err := s.repo.GetReviewByID(reviewID)
	if err != nil {
		return errors.New("review not found")
	}

	if existing.UserID != userID {
		return errors.New("you can only delete your own reviews")
	}

	return s.repo.DeleteReview(reviewID)
}
