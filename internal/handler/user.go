package handler

import (
	"encoding/json"
	"net/http"

	"github.com/Umesh-Tiruvalluru/BookBnb/internal/contextkey"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/helper"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/models"
	"github.com/google/uuid"
)

func (h *Handler) Register(w http.ResponseWriter, r *http.Request) {
	var req models.User

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		h.cfg.Logger.Error("Invalid JSON body", "Error", err)
		http.Error(w, "Invalid JSON body", http.StatusBadRequest)
		return
	}

	result, err := h.svc.Auth.Register(req.FirstName, req.LastName, req.Email, req.PasswordHash)
	if err != nil {
		h.cfg.Logger.Error("User registration failed", "Error", err)
		http.Error(w, err.Error(), http.StatusConflict)
		return
	}

	if err := helper.WriteJSON(w, result, http.StatusCreated); err != nil {
		h.cfg.Logger.Error("Failed to generate a response", "Error", err)
		http.Error(w, "Failed to generate a response", http.StatusInternalServerError)
	}
}

func (h *Handler) Login(w http.ResponseWriter, r *http.Request) {
	var req models.LoginUser

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		h.cfg.Logger.Error("Invalid JSON body", "Error", err)
		http.Error(w, "Invalid JSON body", http.StatusBadRequest)
		return
	}

	result, err := h.svc.Auth.Login(req.Email, req.PasswordHash)
	if err != nil {
		h.cfg.Logger.Error("Login failed", "Error", err)
		http.Error(w, err.Error(), http.StatusUnauthorized)
		return
	}

	if err := helper.WriteJSON(w, result, http.StatusCreated); err != nil {
		h.cfg.Logger.Error("Failed to generate a response", "Error", err)
		http.Error(w, "Failed to generate a response", http.StatusInternalServerError)
	}
}

func (h *Handler) Me(w http.ResponseWriter, r *http.Request) {
	userVal := r.Context().Value(contextkey.UserID)
	if userVal == nil {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	userIDStr, ok := userVal.(string)
	if !ok {
		http.Error(w, "invalid user id type in context", http.StatusInternalServerError)
		return
	}

	parsedUserID, err := uuid.Parse(userIDStr)
	if err != nil {
		http.Error(w, "invalid user id format", http.StatusBadRequest)
		return
	}

	userDetails, err := h.svc.Auth.GetUserDetails(parsedUserID)
	if err != nil {
		h.cfg.Logger.Error("Unable to get user details", "Error", err)
		http.Error(w, "user not found", http.StatusNotFound)
		return
	}

	if err := helper.WriteJSON(w, map[string]any{"user": userDetails}, http.StatusOK); err != nil {
		h.cfg.Logger.Error("Failed to generate a response", "Error", err)
		http.Error(w, "Failed to generate a response", http.StatusInternalServerError)
	}
}
