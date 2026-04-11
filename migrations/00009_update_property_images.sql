-- +goose Up
-- +goose StatementBegin

ALTER TABLE property_images
    ADD COLUMN cloudinary_public_id TEXT;

-- Existing rows keep cloudinary_public_id=NULL (backward compat with URL-based images)

-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin

ALTER TABLE property_images DROP COLUMN IF EXISTS cloudinary_public_id;

-- +goose StatementEnd
