package handler

import (
	"fmt"
	"net/http"

	"github.com/Umesh-Tiruvalluru/BookBnb/internal/config"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/contextkey"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/helper"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/service"
)

type envelope map[string]any

type Handler struct {
	cfg *config.Config
	svc *service.Service
}

func NewHandler(cfg *config.Config, svc *service.Service) *Handler {
	return &Handler{
		cfg: cfg,
		svc: svc,
	}
}

func (h *Handler) Healthz(w http.ResponseWriter, r *http.Request) {
	data := envelope{
		"status": "available",
		"system_info": map[string]string{
			"environment": h.cfg.Env,
			"version":     "v1",
		},
	}

	if err := helper.WriteJSON(w, data, http.StatusOK); err != nil {
		http.Error(w, fmt.Sprintf("write json: %v", err), http.StatusInternalServerError)
	}
}

func (h *Handler) Testing(w http.ResponseWriter, r *http.Request) {
	userVal := r.Context().Value(contextkey.UserID)
	if userVal == nil {
		http.Error(w, "user not found in context", http.StatusUnauthorized)
		return
	}

	userID, ok := userVal.(string)
	if !ok {
		http.Error(w, "invalid user id type in context", http.StatusInternalServerError)
		return
	}

	helper.WriteJSON(w, userID, http.StatusAccepted)
}
