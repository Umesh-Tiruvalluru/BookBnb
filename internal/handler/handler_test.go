package handler

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/Umesh-Tiruvalluru/BookBnb/internal/config"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/contextkey"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/logger"
)

func newTestHandler() *Handler {
	cfg := &config.Config{
		Env:    "test",
		Logger: logger.NewAppLogger("test"),
	}
	return NewHandler(cfg, nil)
}

func TestHealthz(t *testing.T) {
	h := newTestHandler()

	req := httptest.NewRequest(http.MethodGet, "/healthz", nil)
	rec := httptest.NewRecorder()

	h.Healthz(rec, req)

	if rec.Code != http.StatusOK {
		t.Errorf("Expected status %d, got %d", http.StatusOK, rec.Code)
	}

	var body map[string]any
	if err := json.NewDecoder(rec.Body).Decode(&body); err != nil {
		t.Fatalf("Failed to decode response: %v", err)
	}

	if body["status"] != "available" {
		t.Errorf("Expected status 'available', got %v", body["status"])
	}

	sysInfo, ok := body["system_info"].(map[string]any)
	if !ok {
		t.Fatal("Expected system_info in response")
	}

	if sysInfo["environment"] != "test" {
		t.Errorf("Expected environment 'test', got %v", sysInfo["environment"])
	}
}

func TestTesting_NoContext(t *testing.T) {
	h := newTestHandler()

	req := httptest.NewRequest(http.MethodGet, "/testing", nil)
	rec := httptest.NewRecorder()

	h.Testing(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Errorf("Expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestTesting_WithContext(t *testing.T) {
	h := newTestHandler()

	req := httptest.NewRequest(http.MethodGet, "/testing", nil)
	ctx := context.WithValue(req.Context(), contextkey.UserID, "test-user-id")
	req = req.WithContext(ctx)
	rec := httptest.NewRecorder()

	h.Testing(rec, req)

	if rec.Code != http.StatusAccepted {
		t.Errorf("Expected status %d, got %d", http.StatusAccepted, rec.Code)
	}
}

func TestGetBookings_NoAuth(t *testing.T) {
	h := newTestHandler()

	req := httptest.NewRequest(http.MethodGet, "/bookings", nil)
	rec := httptest.NewRecorder()

	h.GetBookings(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Errorf("Expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestCreateBooking_NoAuth(t *testing.T) {
	h := newTestHandler()

	req := httptest.NewRequest(http.MethodPost, "/bookings", nil)
	rec := httptest.NewRecorder()

	h.CreateBooking(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Errorf("Expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestGetBookingByID_NoAuth(t *testing.T) {
	h := newTestHandler()

	req := httptest.NewRequest(http.MethodGet, "/bookings/550e8400-e29b-41d4-a716-446655440000", nil)
	req.SetPathValue("id", "550e8400-e29b-41d4-a716-446655440000")
	rec := httptest.NewRecorder()

	h.GetBookingByID(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Errorf("Expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestCancelBooking_InvalidID(t *testing.T) {
	h := newTestHandler()

	req := httptest.NewRequest(http.MethodPatch, "/bookings/not-a-uuid", nil)
	req.SetPathValue("id", "not-a-uuid")
	rec := httptest.NewRecorder()

	h.CancelBooking(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Errorf("Expected status %d, got %d", http.StatusBadRequest, rec.Code)
	}
}

func TestGetPropertyByID_InvalidID(t *testing.T) {
	h := newTestHandler()

	req := httptest.NewRequest(http.MethodGet, "/properties/bad-id", nil)
	req.SetPathValue("id", "bad-id")
	rec := httptest.NewRecorder()

	h.GetPropertyByID(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Errorf("Expected status %d, got %d", http.StatusBadRequest, rec.Code)
	}
}

func TestDeleteProperty_InvalidID(t *testing.T) {
	h := newTestHandler()

	req := httptest.NewRequest(http.MethodDelete, "/properties/bad-id", nil)
	req.SetPathValue("id", "bad-id")
	rec := httptest.NewRecorder()

	h.DeleteProperty(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Errorf("Expected status %d, got %d", http.StatusBadRequest, rec.Code)
	}
}

func TestPostProperty_NoAuth(t *testing.T) {
	h := newTestHandler()

	req := httptest.NewRequest(http.MethodPost, "/properties", nil)
	rec := httptest.NewRecorder()

	h.PostProperty(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Errorf("Expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestPostImage_InvalidPropertyID(t *testing.T) {
	h := newTestHandler()

	req := httptest.NewRequest(http.MethodPost, "/properties/bad-id/images", nil)
	req.SetPathValue("id", "bad-id")
	rec := httptest.NewRecorder()

	h.PostImage(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Errorf("Expected status %d, got %d", http.StatusBadRequest, rec.Code)
	}
}

func TestDeletePropertyImage_InvalidID(t *testing.T) {
	h := newTestHandler()

	req := httptest.NewRequest(http.MethodDelete, "/properties/some-id/images/bad-id", nil)
	req.SetPathValue("imageID", "bad-id")
	rec := httptest.NewRecorder()

	h.DeletePropertyImage(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Errorf("Expected status %d, got %d", http.StatusBadRequest, rec.Code)
	}
}

func TestSearchAvailability_MissingDates(t *testing.T) {
	h := newTestHandler()

	req := httptest.NewRequest(http.MethodGet, "/properties/123/availability", nil)
	req.SetPathValue("id", "550e8400-e29b-41d4-a716-446655440000")
	rec := httptest.NewRecorder()

	h.SearchAvailability(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Errorf("Expected status %d, got %d", http.StatusBadRequest, rec.Code)
	}
}

func TestSearchAvailability_InvalidPropertyID(t *testing.T) {
	h := newTestHandler()

	req := httptest.NewRequest(http.MethodGet, "/properties/bad-id/availability?start_date=2026-05-01&end_date=2026-05-03", nil)
	req.SetPathValue("id", "bad-id")
	rec := httptest.NewRecorder()

	h.SearchAvailability(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Errorf("Expected status %d, got %d", http.StatusBadRequest, rec.Code)
	}
}

func TestAddAmenity_EmptyName(t *testing.T) {
	h := newTestHandler()

	body := `{"name": ""}`
	req := httptest.NewRequest(http.MethodPost, "/amenities", strings.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	h.AddAmenity(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Errorf("Expected status %d, got %d", http.StatusBadRequest, rec.Code)
	}
}

func TestPostPropertyAmenities_InvalidPropertyID(t *testing.T) {
	h := newTestHandler()

	req := httptest.NewRequest(http.MethodPost, "/amenities/bad-id", nil)
	req.SetPathValue("propertyID", "bad-id")
	rec := httptest.NewRecorder()

	h.PostPropertyAmenities(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Errorf("Expected status %d, got %d", http.StatusBadRequest, rec.Code)
	}
}
