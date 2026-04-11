package handler

import (
	"encoding/json"
	"net/http"

	"github.com/Umesh-Tiruvalluru/BookBnb/internal/helper"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/models"
	"github.com/google/uuid"
)

func (h *Handler) CreateReview(w http.ResponseWriter, r *http.Request) {
	userID, err := userIDFromContext(r)
	if err != nil {
		http.Error(w, err.Error(), http.StatusUnauthorized)
		return
	}

	var req models.CreateReviewRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "invalid JSON body", http.StatusBadRequest)
		return
	}

	id, err := h.svc.Review.CreateReview(userID, req)
	if err != nil {
		h.cfg.Logger.Error("Failed to create review", "error", err)
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	helper.WriteJSON(w, envelope{"id": id, "message": "Review created successfully"}, http.StatusCreated)
}

func (h *Handler) GetPropertyReviews(w http.ResponseWriter, r *http.Request) {
	propertyID, err := uuid.Parse(r.PathValue("id"))
	if err != nil {
		http.Error(w, "invalid property id", http.StatusBadRequest)
		return
	}

	reviews, summary, err := h.svc.Review.GetPropertyReviews(propertyID)
	if err != nil {
		h.cfg.Logger.Error("Failed to get reviews", "error", err)
		http.Error(w, "failed to fetch reviews", http.StatusInternalServerError)
		return
	}

	helper.WriteJSON(w, envelope{
		"reviews": reviews,
		"summary": summary,
	}, http.StatusOK)
}

func (h *Handler) UpdateReview(w http.ResponseWriter, r *http.Request) {
	userID, err := userIDFromContext(r)
	if err != nil {
		http.Error(w, err.Error(), http.StatusUnauthorized)
		return
	}

	reviewID, err := uuid.Parse(r.PathValue("id"))
	if err != nil {
		http.Error(w, "invalid review id", http.StatusBadRequest)
		return
	}

	var req models.UpdateReviewRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "invalid JSON body", http.StatusBadRequest)
		return
	}

	if err := h.svc.Review.UpdateReview(reviewID, userID, req); err != nil {
		h.cfg.Logger.Error("Failed to update review", "error", err)
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	helper.WriteJSON(w, envelope{"message": "Review updated successfully"}, http.StatusOK)
}

func (h *Handler) DeleteReview(w http.ResponseWriter, r *http.Request) {
	userID, err := userIDFromContext(r)
	if err != nil {
		http.Error(w, err.Error(), http.StatusUnauthorized)
		return
	}

	reviewID, err := uuid.Parse(r.PathValue("id"))
	if err != nil {
		http.Error(w, "invalid review id", http.StatusBadRequest)
		return
	}

	if err := h.svc.Review.DeleteReview(reviewID, userID); err != nil {
		h.cfg.Logger.Error("Failed to delete review", "error", err)
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	helper.WriteJSON(w, envelope{"message": "Review deleted successfully"}, http.StatusOK)
}
