package repository

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"github.com/Umesh-Tiruvalluru/BookBnb/internal/models"
	"github.com/google/uuid"
)

func (repo *Repository) CreateBookingPending(userID, propertyID uuid.UUID, startDate, endDate time.Time, totalPrice float64, stripeSessionID string) (uuid.UUID, error) {
	query := `
		INSERT INTO bookings (user_id, property_id, start_date, end_date, total_price, status, stripe_checkout_session_id)
		VALUES ($1, $2, $3, $4, $5, 'pending', $6)
		RETURNING id;
	`

	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()

	var id uuid.UUID
	err := repo.db.QueryRowContext(ctx, query, userID, propertyID, startDate, endDate, totalPrice, stripeSessionID).Scan(&id)
	if err != nil {
		return uuid.Nil, err
	}

	return id, nil
}

func (repo *Repository) CreatePayment(bookingID uuid.UUID, stripeSessionID string, amountCents int, currency string) (uuid.UUID, error) {
	query := `
		INSERT INTO payments (booking_id, stripe_checkout_session_id, amount_cents, currency)
		VALUES ($1, $2, $3, $4)
		RETURNING id;
	`

	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()

	var id uuid.UUID
	err := repo.db.QueryRowContext(ctx, query, bookingID, stripeSessionID, amountCents, currency).Scan(&id)
	if err != nil {
		return uuid.Nil, err
	}

	return id, nil
}

func (repo *Repository) ConfirmPayment(stripeSessionID, stripePaymentIntentID string) error {
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	tx, err := repo.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	_, err = tx.ExecContext(ctx, `
		UPDATE payments
		SET status = 'succeeded', stripe_payment_intent_id = $2, updated_at = NOW()
		WHERE stripe_checkout_session_id = $1;
	`, stripeSessionID, stripePaymentIntentID)
	if err != nil {
		return err
	}

	_, err = tx.ExecContext(ctx, `
		UPDATE bookings
		SET status = 'booked', paid_at = NOW()
		WHERE stripe_checkout_session_id = $1;
	`, stripeSessionID)
	if err != nil {
		return err
	}

	return tx.Commit()
}

func (repo *Repository) ExpireBooking(stripeSessionID string) error {
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	tx, err := repo.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	_, err = tx.ExecContext(ctx, `
		UPDATE payments
		SET status = 'failed', updated_at = NOW()
		WHERE stripe_checkout_session_id = $1;
	`, stripeSessionID)
	if err != nil {
		return err
	}

	_, err = tx.ExecContext(ctx, `
		UPDATE bookings
		SET status = 'cancelled'
		WHERE stripe_checkout_session_id = $1;
	`, stripeSessionID)
	if err != nil {
		return err
	}

	return tx.Commit()
}

func (repo *Repository) GetPaymentByBookingID(bookingID uuid.UUID) (models.Payment, error) {
	query := `
		SELECT id, booking_id, stripe_checkout_session_id, COALESCE(stripe_payment_intent_id, ''),
		       amount_cents, currency, status, COALESCE(refund_id, ''), created_at, updated_at
		FROM payments
		WHERE booking_id = $1;
	`

	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()

	var p models.Payment
	err := repo.db.QueryRowContext(ctx, query, bookingID).Scan(
		&p.ID, &p.BookingID, &p.StripeCheckoutSessionID, &p.StripePaymentIntentID,
		&p.AmountCents, &p.Currency, &p.Status, &p.RefundID, &p.CreatedAt, &p.UpdatedAt,
	)
	if err != nil {
		return p, err
	}

	return p, nil
}

func (repo *Repository) UpdatePaymentRefund(bookingID uuid.UUID, refundID string) error {
	query := `
		UPDATE payments
		SET status = 'refunded', refund_id = $2, updated_at = NOW()
		WHERE booking_id = $1;
	`

	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()

	_, err := repo.db.ExecContext(ctx, query, bookingID, refundID)
	return err
}

func (repo *Repository) MarkBookingRefundedAndCancelled(bookingID, userID uuid.UUID, refundID string) (string, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	tx, err := repo.db.BeginTx(ctx, nil)
	if err != nil {
		return "", err
	}
	defer tx.Rollback()

	res, err := tx.ExecContext(ctx, `
		UPDATE payments
		SET status = 'refunded', refund_id = $2, updated_at = NOW()
		WHERE booking_id = $1 AND status = 'succeeded';
	`, bookingID, refundID)
	if err != nil {
		return "", err
	}

	rowsAffected, err := res.RowsAffected()
	if err != nil {
		return "", err
	}
	if rowsAffected == 0 {
		return "", sql.ErrNoRows
	}

	var status string
	err = tx.QueryRowContext(ctx, `
		UPDATE bookings
		SET status = 'cancelled'
		WHERE id = $1 AND user_id = $2 AND status = 'booked'
		RETURNING status;
	`, bookingID, userID).Scan(&status)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return "", sql.ErrNoRows
		}
		return "", err
	}

	if err := tx.Commit(); err != nil {
		return "", err
	}

	return status, nil
}

func (repo *Repository) CleanupStalePendingBookings(maxAge time.Duration) (int64, error) {
	query := `
		UPDATE bookings
		SET status = 'cancelled'
		WHERE status = 'pending'
		AND created_at < NOW() - $1::interval
	`

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	res, err := repo.db.ExecContext(ctx, query, maxAge.String())
	if err != nil {
		return 0, err
	}

	return res.RowsAffected()
}
