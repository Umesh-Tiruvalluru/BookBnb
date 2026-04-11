package handler

import (
	"io"
	"net/http"
)

func (h *Handler) StripeWebhook(w http.ResponseWriter, r *http.Request) {
	const maxBodySize = 65536
	r.Body = http.MaxBytesReader(w, r.Body, maxBodySize)

	payload, err := io.ReadAll(r.Body)
	if err != nil {
		http.Error(w, "failed to read request body", http.StatusBadRequest)
		return
	}

	sigHeader := r.Header.Get("Stripe-Signature")
	if sigHeader == "" {
		http.Error(w, "missing Stripe-Signature header", http.StatusBadRequest)
		return
	}

	if err := h.svc.Payment.HandleWebhook(payload, sigHeader); err != nil {
		h.cfg.Logger.Error("Webhook handling failed", "error", err)
		http.Error(w, "webhook handling failed", http.StatusBadRequest)
		return
	}

	w.WriteHeader(http.StatusOK)
}
