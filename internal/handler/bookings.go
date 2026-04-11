package handler

import (
	"database/sql"
	"encoding/json"
	"errors"
	"net/http"

	"github.com/Umesh-Tiruvalluru/BookBnb/internal/contextkey"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/helper"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/service"
	"github.com/google/uuid"
)

func (h *Handler) GetBookings(w http.ResponseWriter, r *http.Request) {
	userID, err := userIDFromContext(r)
	if err != nil {
		http.Error(w, err.Error(), http.StatusUnauthorized)
		return
	}

	bookings, err := h.svc.Booking.GetBookings(userID)
	if err != nil {
		h.cfg.Logger.Error("Unable to get bookings", "Error", err)
		http.Error(w, "failed to fetch bookings", http.StatusInternalServerError)
		return
	}

	helper.WriteJSON(w, bookings, http.StatusOK)
}

func (h *Handler) GetBookingByID(w http.ResponseWriter, r *http.Request) {
	bookingID, err := uuid.Parse(r.PathValue("id"))
	if err != nil {
		http.Error(w, "invalid booking id format", http.StatusBadRequest)
		return
	}

	userID, err := userIDFromContext(r)
	if err != nil {
		http.Error(w, err.Error(), http.StatusUnauthorized)
		return
	}

	role, err := userRoleFromContext(r)
	if err != nil {
		http.Error(w, err.Error(), http.StatusUnauthorized)
		return
	}

	res, err := h.svc.Booking.GetBookingByID(bookingID, userID, role == "admin")
	if err != nil {
		h.cfg.Logger.Error("Unable to get booking", "Error", err)
		if errors.Is(err, sql.ErrNoRows) {
			http.Error(w, "booking not found", http.StatusNotFound)
			return
		}
		http.Error(w, "booking not found", http.StatusNotFound)
		return
	}

	helper.WriteJSON(w, res, http.StatusOK)
}

func (h *Handler) CreateBooking(w http.ResponseWriter, r *http.Request) {
	userID, err := userIDFromContext(r)
	if err != nil {
		http.Error(w, err.Error(), http.StatusUnauthorized)
		return
	}

	var req struct {
		PropertyID uuid.UUID `json:"property_id"`
		StartDate  string    `json:"start_date"`
		EndDate    string    `json:"end_date"`
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid JSON body", http.StatusBadRequest)
		return
	}

	resp, err := h.svc.Payment.CreateCheckoutSession(userID, service.CreateBookingRequest{
		PropertyID: req.PropertyID,
		StartDate:  req.StartDate,
		EndDate:    req.EndDate,
	})
	if err != nil {
		h.cfg.Logger.Error("Unable to create booking", "Error", err)
		http.Error(w, err.Error(), http.StatusConflict)
		return
	}

	helper.WriteJSON(w, resp, http.StatusAccepted)
}

func (h *Handler) CancelBooking(w http.ResponseWriter, r *http.Request) {
	bookingID, err := uuid.Parse(r.PathValue("id"))
	if err != nil {
		http.Error(w, "invalid booking id format", http.StatusBadRequest)
		return
	}

	userID, err := userIDFromContext(r)
	if err != nil {
		http.Error(w, err.Error(), http.StatusUnauthorized)
		return
	}

	status, err := h.svc.Payment.RefundBooking(bookingID, userID)
	if err != nil {
		h.cfg.Logger.Error("Failed Cancellation", "Error", err)
		http.Error(w, err.Error(), http.StatusConflict)
		return
	}

	helper.WriteJSON(w, envelope{"status": status}, http.StatusOK)
}

func userIDFromContext(r *http.Request) (uuid.UUID, error) {
	val := r.Context().Value(contextkey.UserID)
	if val == nil {
		return uuid.Nil, errUnauthorized
	}

	str, ok := val.(string)
	if !ok {
		return uuid.Nil, errUnauthorized
	}

	id, err := uuid.Parse(str)
	if err != nil {
		return uuid.Nil, errUnauthorized
	}

	return id, nil
}

var errUnauthorized = errors.New("unauthorized")

func userRoleFromContext(r *http.Request) (string, error) {
	val := r.Context().Value(contextkey.UserRole)
	if val == nil {
		return "", errUnauthorized
	}

	role, ok := val.(string)
	if !ok || role == "" {
		return "", errUnauthorized
	}

	return role, nil
}
