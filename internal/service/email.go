package service

import (
	"fmt"

	"github.com/Umesh-Tiruvalluru/BookBnb/internal/logger"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/models"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/repository"
	"github.com/google/uuid"
	"github.com/resend/resend-go/v2"
)

type EmailService struct {
	repo        *repository.Repository
	logger      *logger.AppLogger
	client      *resend.Client
	fromAddress string
	env         string
	jobs        chan emailJob
}

type emailJob struct {
	logID     uuid.UUID
	recipient string
	subject   string
	htmlBody  string
}

func NewEmailService(repo *repository.Repository, apiKey, fromAddress, env string, log *logger.AppLogger) *EmailService {
	var client *resend.Client
	if apiKey != "" {
		client = resend.NewClient(apiKey)
	}

	return &EmailService{
		repo:        repo,
		logger:      log,
		client:      client,
		fromAddress: fromAddress,
		env:         env,
		jobs:        make(chan emailJob, 100),
	}
}

func (s *EmailService) Start() {
	go s.worker()
}

func (s *EmailService) Stop() {
	close(s.jobs)
}

func (s *EmailService) worker() {
	for job := range s.jobs {
		s.send(job)
	}
}

func (s *EmailService) send(job emailJob) {
	if s.env == "test" || s.env == "development" {
		s.logger.Info("Email (dev mode - not sent)",
			"to", job.recipient,
			"subject", job.subject,
		)
		if job.logID != uuid.Nil {
			s.repo.UpdateEmailLogSent(job.logID, "dev-mode")
		}
		return
	}

	if s.client == nil {
		s.logger.Error("Email client not configured, skipping send")
		if job.logID != uuid.Nil {
			s.repo.UpdateEmailLogFailed(job.logID, "email client not configured")
		}
		return
	}

	params := &resend.SendEmailRequest{
		From:    s.fromAddress,
		To:      []string{job.recipient},
		Subject: job.subject,
		Html:    job.htmlBody,
	}

	sent, err := s.client.Emails.Send(params)
	if err != nil {
		s.logger.Error("Failed to send email", "to", job.recipient, "error", err)
		if job.logID != uuid.Nil {
			s.repo.UpdateEmailLogFailed(job.logID, err.Error())
		}
		return
	}

	s.logger.Info("Email sent", "to", job.recipient, "resend_id", sent.Id)
	if job.logID != uuid.Nil {
		s.repo.UpdateEmailLogSent(job.logID, sent.Id)
	}
}

func (s *EmailService) enqueue(recipient, subject, template, htmlBody string) {
	logID, err := s.repo.CreateEmailLog(recipient, subject, template)
	if err != nil {
		s.logger.Error("Failed to create email log", "error", err)
	}

	s.jobs <- emailJob{
		logID:     logID,
		recipient: recipient,
		subject:   subject,
		htmlBody:  htmlBody,
	}
}

func (s *EmailService) SendBookingConfirmation(userEmail, userName string, booking models.GetBooking) {
	subject := fmt.Sprintf("Booking Confirmed — %s", booking.Property.Title)
	html := fmt.Sprintf(`
		<h2>Booking Confirmed!</h2>
		<p>Hi %s,</p>
		<p>Your booking at <strong>%s</strong> (%s) has been confirmed.</p>
		<ul>
			<li><strong>Check-in:</strong> %s</li>
			<li><strong>Check-out:</strong> %s</li>
			<li><strong>Total:</strong> $%.2f</li>
		</ul>
		<p>We hope you enjoy your stay!</p>
	`, userName, booking.Property.Title, booking.Property.Location,
		booking.StartDate.Format("Jan 2, 2006"),
		booking.EndDate.Format("Jan 2, 2006"),
		booking.TotalPrice)

	s.enqueue(userEmail, subject, "booking_confirmation", html)
}

func (s *EmailService) SendCancellationNotice(userEmail, userName string, booking models.GetBooking) {
	subject := fmt.Sprintf("Booking Cancelled — %s", booking.Property.Title)
	html := fmt.Sprintf(`
		<h2>Booking Cancelled</h2>
		<p>Hi %s,</p>
		<p>Your booking at <strong>%s</strong> has been cancelled and a refund has been initiated.</p>
		<ul>
			<li><strong>Dates:</strong> %s — %s</li>
			<li><strong>Refund Amount:</strong> $%.2f</li>
		</ul>
		<p>If you have any questions, please contact support.</p>
	`, userName, booking.Property.Title,
		booking.StartDate.Format("Jan 2, 2006"),
		booking.EndDate.Format("Jan 2, 2006"),
		booking.TotalPrice)

	s.enqueue(userEmail, subject, "booking_cancellation", html)
}

func (s *EmailService) SendReviewNotification(ownerEmail, ownerName, propertyTitle string, review models.Review) {
	subject := fmt.Sprintf("New Review on %s", propertyTitle)
	html := fmt.Sprintf(`
		<h2>New Review!</h2>
		<p>Hi %s,</p>
		<p>Your property <strong>%s</strong> received a new review:</p>
		<blockquote>
			<p><strong>Rating:</strong> %d/5</p>
			<p>%s</p>
			<p>— %s %s</p>
		</blockquote>
	`, ownerName, propertyTitle, review.Rating, review.Comment, review.FirstName, review.LastName)

	s.enqueue(ownerEmail, subject, "review_notification", html)
}
