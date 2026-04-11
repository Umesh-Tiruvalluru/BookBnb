package service

import (
	"errors"
	"fmt"
	"math"
	"time"

	"github.com/Umesh-Tiruvalluru/BookBnb/internal/config"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/logger"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/models"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/repository"
	"github.com/google/uuid"
	"github.com/stripe/stripe-go/v82"
	"github.com/stripe/stripe-go/v82/checkout/session"
	"github.com/stripe/stripe-go/v82/refund"
	"github.com/stripe/stripe-go/v82/webhook"
)

type PaymentService struct {
	repo          *repository.Repository
	logger        *logger.AppLogger
	email         *EmailService
	webhookSecret string
	successURL    string
	cancelURL     string
}

func NewPaymentService(repo *repository.Repository, log *logger.AppLogger, stripeCfg config.Config) *PaymentService {
	stripe.Key = stripeCfg.Stripe.SecretKey

	return &PaymentService{
		repo:          repo,
		logger:        log,
		webhookSecret: stripeCfg.Stripe.WebhookSecret,
		successURL:    stripeCfg.Stripe.SuccessURL,
		cancelURL:     stripeCfg.Stripe.CancelURL,
	}
}

func (s *PaymentService) CreateCheckoutSession(userID uuid.UUID, req CreateBookingRequest) (*models.CreateBookingResponse, error) {
	startDate, err := time.Parse("2006-01-02", req.StartDate)
	if err != nil {
		return nil, errors.New("invalid start_date format, use YYYY-MM-DD")
	}

	endDate, err := time.Parse("2006-01-02", req.EndDate)
	if err != nil {
		return nil, errors.New("invalid end_date format, use YYYY-MM-DD")
	}

	if !endDate.After(startDate) {
		return nil, errors.New("end date must be after start date")
	}

	property, err := s.repo.GetPropertyByID(req.PropertyID)
	if err != nil {
		return nil, errors.New("property not found")
	}

	available, err := s.repo.CheckAvailability(req.PropertyID, startDate, endDate)
	if err != nil {
		return nil, errors.New("failed to check availability")
	}
	if !available {
		return nil, errors.New("property is not available for the selected dates")
	}

	nights := int(math.Ceil(endDate.Sub(startDate).Hours() / 24))
	totalPrice := float64(nights) * float64(property.PricePerNight)
	amountCents := int64(math.Round(totalPrice * 100))

	params := &stripe.CheckoutSessionParams{
		PaymentMethodTypes: stripe.StringSlice([]string{"card"}),
		LineItems: []*stripe.CheckoutSessionLineItemParams{
			{
				PriceData: &stripe.CheckoutSessionLineItemPriceDataParams{
					Currency: stripe.String("usd"),
					ProductData: &stripe.CheckoutSessionLineItemPriceDataProductDataParams{
						Name:        stripe.String(property.Title),
						Description: stripe.String(fmt.Sprintf("%s · %d nights", property.Location, nights)),
					},
					UnitAmount: stripe.Int64(amountCents),
				},
				Quantity: stripe.Int64(1),
			},
		},
		Mode:       stripe.String(string(stripe.CheckoutSessionModePayment)),
		SuccessURL: stripe.String(s.successURL),
		CancelURL:  stripe.String(s.cancelURL),
		Metadata: map[string]string{
			"user_id":     userID.String(),
			"property_id": req.PropertyID.String(),
		},
	}

	sess, err := session.New(params)
	if err != nil {
		s.logger.Error("Failed to create Stripe checkout session", "error", err)
		return nil, errors.New("failed to create checkout session")
	}

	bookingID, err := s.repo.CreateBookingPending(userID, req.PropertyID, startDate, endDate, totalPrice, sess.ID)
	if err != nil {
		s.logger.Error("Failed to create pending booking", "error", err)
		return nil, errors.New("failed to create booking")
	}

	_, err = s.repo.CreatePayment(bookingID, sess.ID, int(amountCents), "usd")
	if err != nil {
		s.logger.Error("Failed to create payment record", "error", err)
		return nil, errors.New("failed to create payment record")
	}

	return &models.CreateBookingResponse{
		BookingID:   bookingID,
		CheckoutURL: sess.URL,
	}, nil
}

func (s *PaymentService) HandleWebhook(payload []byte, sigHeader string) error {
	event, err := webhook.ConstructEvent(payload, sigHeader, s.webhookSecret)
	if err != nil {
		return fmt.Errorf("invalid webhook signature: %w", err)
	}

	switch event.Type {
	case "checkout.session.completed":
		var sess stripe.CheckoutSession
		if err := sess.UnmarshalJSON(event.Data.Raw); err != nil {
			return fmt.Errorf("failed to parse session: %w", err)
		}

		if err := s.repo.ConfirmPayment(sess.ID, sess.PaymentIntent.ID); err != nil {
			s.logger.Error("Failed to confirm payment", "session_id", sess.ID, "error", err)
			return err
		}

		s.logger.Info("Payment confirmed", "session_id", sess.ID)

		if s.email != nil && sess.Metadata != nil {
			go s.sendBookingConfirmationEmail(sess.ID, sess.Metadata["user_id"])
		}

	case "checkout.session.expired":
		var sess stripe.CheckoutSession
		if err := sess.UnmarshalJSON(event.Data.Raw); err != nil {
			return fmt.Errorf("failed to parse session: %w", err)
		}

		if err := s.repo.ExpireBooking(sess.ID); err != nil {
			s.logger.Error("Failed to expire booking", "session_id", sess.ID, "error", err)
			return err
		}

		s.logger.Info("Booking expired", "session_id", sess.ID)
	}

	return nil
}

func (s *PaymentService) RefundBooking(bookingID, userID uuid.UUID) (string, error) {
	booking, err := s.repo.GetBookingByIDForUser(bookingID, userID)
	if err != nil {
		return "", errors.New("booking not found")
	}

	if booking.Status != "booked" {
		return "", errors.New("only booked reservations can be cancelled")
	}

	payment, err := s.repo.GetPaymentByBookingID(bookingID)
	if err != nil {
		return "", errors.New("payment not found for this booking")
	}

	if payment.Status != "succeeded" {
		return "", errors.New("can only refund succeeded payments")
	}

	params := &stripe.RefundParams{
		PaymentIntent: stripe.String(payment.StripePaymentIntentID),
	}

	r, err := refund.New(params)
	if err != nil {
		s.logger.Error("Stripe refund failed", "booking_id", bookingID, "error", err)
		return "", errors.New("failed to process refund")
	}

	status, err := s.repo.MarkBookingRefundedAndCancelled(bookingID, userID, r.ID)
	if err != nil {
		s.logger.Error("Failed to update booking after refund", "error", err)
		return "", errors.New("refund succeeded but failed to update booking state")
	}

	if s.email != nil {
		email, firstName, emailErr := s.repo.GetUserEmailByID(userID)
		if emailErr == nil {
			s.email.SendCancellationNotice(email, firstName, booking)
		}
	}

	return status, nil
}

func (s *PaymentService) sendBookingConfirmationEmail(sessionID, userIDStr string) {
	userID, err := uuid.Parse(userIDStr)
	if err != nil {
		return
	}

	email, firstName, err := s.repo.GetUserEmailByID(userID)
	if err != nil {
		s.logger.Error("Failed to get user email for confirmation", "error", err)
		return
	}

	booking, err := s.repo.GetBookingByStripeSessionID(sessionID)
	if err != nil {
		return
	}

	s.email.SendBookingConfirmation(email, firstName, booking)
}

func (s *PaymentService) StartCleanupWorker(interval time.Duration, maxAge time.Duration) {
	go func() {
		ticker := time.NewTicker(interval)
		defer ticker.Stop()

		for range ticker.C {
			count, err := s.repo.CleanupStalePendingBookings(maxAge)
			if err != nil {
				s.logger.Error("Failed to cleanup stale pending bookings", "error", err)
				continue
			}
			if count > 0 {
				s.logger.Info("Cleaned up stale pending bookings", "count", count)
			}
		}
	}()
}
