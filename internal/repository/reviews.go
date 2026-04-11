package repository

import (
	"context"
	"time"

	"github.com/Umesh-Tiruvalluru/BookBnb/internal/models"
	"github.com/google/uuid"
)

func (repo *Repository) CreateReview(review models.Review) (uuid.UUID, error) {
	query := `
		INSERT INTO reviews (booking_id, property_id, user_id, rating, comment)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING id;
	`

	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()

	var id uuid.UUID
	err := repo.db.QueryRowContext(ctx, query,
		review.BookingID, review.PropertyID, review.UserID, review.Rating, review.Comment,
	).Scan(&id)
	if err != nil {
		return uuid.Nil, err
	}

	return id, nil
}

func (repo *Repository) GetReviewsByPropertyID(propertyID uuid.UUID) ([]models.Review, error) {
	query := `
		SELECT r.id, r.booking_id, r.property_id, r.user_id, r.rating, r.comment,
		       r.created_at, r.updated_at, u.first_name, u.last_name
		FROM reviews r
		JOIN users u ON u.id = r.user_id
		WHERE r.property_id = $1
		ORDER BY r.created_at DESC;
	`

	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()

	rows, err := repo.db.QueryContext(ctx, query, propertyID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var reviews []models.Review
	for rows.Next() {
		var r models.Review
		if err := rows.Scan(
			&r.ID, &r.BookingID, &r.PropertyID, &r.UserID, &r.Rating, &r.Comment,
			&r.CreatedAt, &r.UpdatedAt, &r.FirstName, &r.LastName,
		); err != nil {
			return nil, err
		}
		reviews = append(reviews, r)
	}

	return reviews, rows.Err()
}

func (repo *Repository) GetReviewByID(reviewID uuid.UUID) (models.Review, error) {
	query := `
		SELECT id, booking_id, property_id, user_id, rating, comment, created_at, updated_at
		FROM reviews
		WHERE id = $1;
	`

	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()

	var r models.Review
	err := repo.db.QueryRowContext(ctx, query, reviewID).Scan(
		&r.ID, &r.BookingID, &r.PropertyID, &r.UserID, &r.Rating, &r.Comment, &r.CreatedAt, &r.UpdatedAt,
	)
	return r, err
}

func (repo *Repository) UpdateReview(reviewID uuid.UUID, rating *int, comment *string) error {
	query := `
		UPDATE reviews
		SET rating = COALESCE($2, rating),
		    comment = COALESCE($3, comment),
		    updated_at = NOW()
		WHERE id = $1;
	`

	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()

	_, err := repo.db.ExecContext(ctx, query, reviewID, rating, comment)
	return err
}

func (repo *Repository) DeleteReview(reviewID uuid.UUID) error {
	query := `DELETE FROM reviews WHERE id = $1;`

	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()

	_, err := repo.db.ExecContext(ctx, query, reviewID)
	return err
}

func (repo *Repository) GetPropertyRatingSummary(propertyID uuid.UUID) (models.PropertyRatingSummary, error) {
	query := `
		SELECT COALESCE(AVG(rating)::NUMERIC(3,2), 0), COUNT(*)
		FROM reviews
		WHERE property_id = $1;
	`

	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()

	var s models.PropertyRatingSummary
	err := repo.db.QueryRowContext(ctx, query, propertyID).Scan(&s.AverageRating, &s.TotalReviews)
	return s, err
}

func (repo *Repository) GetBookingForReview(bookingID, userID uuid.UUID) (propertyID uuid.UUID, endDate time.Time, status string, err error) {
	query := `
		SELECT property_id, end_date, status
		FROM bookings
		WHERE id = $1 AND user_id = $2;
	`

	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()

	err = repo.db.QueryRowContext(ctx, query, bookingID, userID).Scan(&propertyID, &endDate, &status)
	return
}
