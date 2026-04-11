-- +goose Up
-- +goose StatementBegin

CREATE TABLE email_logs (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient   TEXT NOT NULL,
    subject     TEXT NOT NULL,
    template    TEXT NOT NULL,
    status      TEXT NOT NULL CHECK (status IN ('queued', 'sent', 'failed')) DEFAULT 'queued',
    error       TEXT,
    resend_id   TEXT,
    created_at  TIMESTAMP DEFAULT NOW(),
    sent_at     TIMESTAMP
);

CREATE INDEX idx_email_logs_recipient ON email_logs(recipient);
CREATE INDEX idx_email_logs_status ON email_logs(status);

-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin

DROP INDEX IF EXISTS idx_email_logs_status;
DROP INDEX IF EXISTS idx_email_logs_recipient;
DROP TABLE IF EXISTS email_logs;

-- +goose StatementEnd
