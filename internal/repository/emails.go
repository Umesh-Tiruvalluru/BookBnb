package repository

import (
	"context"
	"time"

	"github.com/google/uuid"
)

func (repo *Repository) CreateEmailLog(recipient, subject, template string) (uuid.UUID, error) {
	query := `
		INSERT INTO email_logs (recipient, subject, template)
		VALUES ($1, $2, $3)
		RETURNING id;
	`

	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()

	var id uuid.UUID
	err := repo.db.QueryRowContext(ctx, query, recipient, subject, template).Scan(&id)
	if err != nil {
		return uuid.Nil, err
	}

	return id, nil
}

func (repo *Repository) UpdateEmailLogSent(id uuid.UUID, resendID string) error {
	query := `
		UPDATE email_logs
		SET status = 'sent', resend_id = $2, sent_at = NOW()
		WHERE id = $1;
	`

	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()

	_, err := repo.db.ExecContext(ctx, query, id, resendID)
	return err
}

func (repo *Repository) UpdateEmailLogFailed(id uuid.UUID, errMsg string) error {
	query := `
		UPDATE email_logs
		SET status = 'failed', error = $2
		WHERE id = $1;
	`

	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()

	_, err := repo.db.ExecContext(ctx, query, id, errMsg)
	return err
}
