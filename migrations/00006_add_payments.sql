-- +goose Up
-- +goose StatementBegin

-- Expand booking statuses to include 'pending'
ALTER TABLE bookings
    DROP CONSTRAINT IF EXISTS bookings_status_check,
    ADD CONSTRAINT bookings_status_check
        CHECK (status IN ('pending', 'booked', 'cancelled'));

ALTER TABLE bookings
    ALTER COLUMN status SET DEFAULT 'pending';

-- Add stripe checkout session reference to bookings
ALTER TABLE bookings
    ADD COLUMN stripe_checkout_session_id TEXT,
    ADD COLUMN paid_at TIMESTAMP;

-- Payments ledger
CREATE TABLE payments (
    id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id                  UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    stripe_checkout_session_id  TEXT NOT NULL,
    stripe_payment_intent_id    TEXT,
    amount_cents                INTEGER NOT NULL CHECK (amount_cents > 0),
    currency                    TEXT NOT NULL DEFAULT 'usd',
    status                      TEXT NOT NULL CHECK (status IN ('pending', 'succeeded', 'refunded', 'failed')) DEFAULT 'pending',
    refund_id                   TEXT,
    created_at                  TIMESTAMP DEFAULT NOW(),
    updated_at                  TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_payments_booking_id ON payments(booking_id);
CREATE INDEX idx_payments_stripe_session ON payments(stripe_checkout_session_id);

-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin

DROP INDEX IF EXISTS idx_payments_stripe_session;
DROP INDEX IF EXISTS idx_payments_booking_id;
DROP TABLE IF EXISTS payments;

ALTER TABLE bookings DROP COLUMN IF EXISTS paid_at;
ALTER TABLE bookings DROP COLUMN IF EXISTS stripe_checkout_session_id;
ALTER TABLE bookings ALTER COLUMN status SET DEFAULT 'booked';
ALTER TABLE bookings DROP CONSTRAINT IF EXISTS bookings_status_check;
ALTER TABLE bookings ADD CONSTRAINT bookings_status_check CHECK (status IN ('booked', 'cancelled'));

-- +goose StatementEnd
