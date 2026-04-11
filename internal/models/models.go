package models

import (
	"database/sql"
	"time"

	"github.com/google/uuid"
)

type User struct {
	ID           uuid.UUID `json:"id"`
	FirstName    string    `json:"first_name"`
	LastName   string      `json:"last_name"`
	Email        string    `json:"email"`
	CreatedAt    string    `json:"created_at"`
	UpdatedAt    string    `json:"updated_at"`
	PasswordHash string    `json:"password_hash"`
}


type UserDetails struct {
	ID uuid.UUID `json:"id"`
	FirstName string `json:"first_name"`
	LastName string `json:"last_name"`
	Email string `json:"email"`
	Role string `json:"role"`
}

type RegisterUser struct {
	FirstName    string `json:"first_name"`
	LastName     string `json:"last_name"`
	Email        string `json:"email"`
	PasswordHash string `json:"password_hash"`
}

type LoginUser struct {
	ID           uuid.UUID `json:"id"`
	Email        string    `json:"email"`
	PasswordHash string    `json:"password_hash"`
	Role         string    `json:"role"`
}

type Property struct {
	ID            uuid.UUID `json:"id"`
	Title         string    `json:"title"`
	Location      string    `json:"location"`
	Description   string    `json:"description"`
	PricePerNight float32   `json:"price_per_night"`
	MaxGuests     int       `json:"max_guests"`
	CreatedAt     time.Time `json:"created_at"`
	UpdatedAt     time.Time `json:"updated_at"`
	Images []struct {
		ImageID 	 uuid.UUID `json:"image_id"`
		ImageURL     string    `json:"image_url"`
		Caption      string    `json:"caption"`
		DisplayOrder int       `json:"display_order"`
	} `json:"images"`
	Amenities []struct {
		AmenityID uuid.UUID `json:"amenity_id"`
		Name 	  string    `json:"name"`
	} `json:"amenities"`
}

type GetProperty struct {
	ID            uuid.UUID      `json:"id"`
	Title         string         `json:"title"`
	Location      string         `json:"location"`
	PricePerNight float32        `json:"price_per_night"`
	MaxGuests     int            `json:"max_guests"`
	CreatedAt     time.Time      `json:"created_at"`
	ThumbnailURL  sql.NullString `json:"thumbnail_url"`
	AverageRating float64        `json:"average_rating"`
	TotalReviews  int            `json:"total_reviews"`
}

type PostProperty struct {
	Title         string    `json:"title"`
	Location      string    `json:"location"`
	Description   string    `json:"description"`
	PricePerNight float32   `json:"price_per_night"`
	MaxGuests     int       `json:"max_guests"`
	ImageURL      string    `json:"image_url"`
	UserID        uuid.UUID `json:"user_id"`
}

type Booking struct {
	ID       uuid.UUID `json:"id"`
	Property struct {
		Title    string `json:"title"`
		Location string `json:"location"`
	}
	StartDate  time.Time `json:"start_date"`
	EndDate    time.Time `json:"end_date"`
	TotalPrice float32       `json:"total_price"`
	Status     string    `json:"status"`
}

type GetBooking struct {
	ID       uuid.UUID `json:"id"`
	Property struct {
		Title    string `json:"title"`
		Location string `json:"location"`
	}
	FirstName  string    `json:"first_name"`
	LastName   string    `json:"last_name"`
	StartDate  time.Time `json:"start_date"`
	EndDate    time.Time `json:"end_date"`
	TotalPrice float32       `json:"total_price"`
	Status     string    `json:"status"`
}


type AddImagesRequest struct {
	PropertyID string `json:"-"` // filled from path param
	Images     []struct {
		ImageURL     string `json:"image_url"`
		Caption      string `json:"caption"`
		DisplayOrder int    `json:"display_order"`
	} `json:"images"`
}

type Amenity struct {
	AmenityID uuid.UUID `json:"amenity_id"`
	Name      string    `json:"name"`
}

type PostAmenity struct {
	AmenityID  uuid.UUID `json:"amenity_id"`
	PropertyID uuid.UUID `json:"property_id"`
}

type AddAmenityRequest struct {
	Name string `json:"name"`
}

type AddAmenitiesRequest struct {
	AmenityID []uuid.UUID `json:"amenity_id"`
}


type Payment struct {
	ID                     uuid.UUID `json:"id"`
	BookingID              uuid.UUID `json:"booking_id"`
	StripeCheckoutSessionID string   `json:"stripe_checkout_session_id"`
	StripePaymentIntentID  string    `json:"stripe_payment_intent_id,omitempty"`
	AmountCents            int       `json:"amount_cents"`
	Currency               string    `json:"currency"`
	Status                 string    `json:"status"`
	RefundID               string    `json:"refund_id,omitempty"`
	CreatedAt              time.Time `json:"created_at"`
	UpdatedAt              time.Time `json:"updated_at"`
}

type CreateBookingResponse struct {
	BookingID   uuid.UUID `json:"booking_id"`
	CheckoutURL string    `json:"checkout_url"`
}

type Review struct {
	ID         uuid.UUID `json:"id"`
	BookingID  uuid.UUID `json:"booking_id"`
	PropertyID uuid.UUID `json:"property_id"`
	UserID     uuid.UUID `json:"user_id"`
	Rating     int       `json:"rating"`
	Comment    string    `json:"comment"`
	CreatedAt  time.Time `json:"created_at"`
	UpdatedAt  time.Time `json:"updated_at"`
	FirstName  string    `json:"first_name,omitempty"`
	LastName   string    `json:"last_name,omitempty"`
}

type CreateReviewRequest struct {
	BookingID uuid.UUID `json:"booking_id"`
	Rating    int       `json:"rating"`
	Comment   string    `json:"comment"`
}

type UpdateReviewRequest struct {
	Rating  *int    `json:"rating,omitempty"`
	Comment *string `json:"comment,omitempty"`
}

type PropertyRatingSummary struct {
	AverageRating float64 `json:"average_rating"`
	TotalReviews  int     `json:"total_reviews"`
}

type EmailLog struct {
	ID        uuid.UUID  `json:"id"`
	Recipient string     `json:"recipient"`
	Subject   string     `json:"subject"`
	Template  string     `json:"template"`
	Status    string     `json:"status"`
	Error     string     `json:"error,omitempty"`
	ResendID  string     `json:"resend_id,omitempty"`
	CreatedAt time.Time  `json:"created_at"`
	SentAt    *time.Time `json:"sent_at,omitempty"`
}

type ImageUploadResponse struct {
	ImageID            uuid.UUID `json:"image_id"`
	ImageURL           string    `json:"image_url"`
	CloudinaryPublicID string    `json:"cloudinary_public_id"`
}

type SearchPropertyParams struct {
	Location  string   `json:"location"`
	StartDate string   `json:"start_date"`
	EndDate   string   `json:"end_date"`
	MinPrice  *float64 `json:"min_price,omitempty"`
	MaxPrice  *float64 `json:"max_price,omitempty"`
	Guests    *int     `json:"guests,omitempty"`
}