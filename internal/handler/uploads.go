package handler

import (
	"net/http"
	"strconv"

	"github.com/Umesh-Tiruvalluru/BookBnb/internal/helper"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/models"
	"github.com/google/uuid"
)

func (h *Handler) UploadPropertyImage(w http.ResponseWriter, r *http.Request) {
	propertyID, err := uuid.Parse(r.PathValue("id"))
	if err != nil {
		http.Error(w, "invalid property id", http.StatusBadRequest)
		return
	}

	if err := r.ParseMultipartForm(10 << 20); err != nil {
		http.Error(w, "file too large (max 10MB)", http.StatusBadRequest)
		return
	}

	file, _, err := r.FormFile("image")
	if err != nil {
		http.Error(w, "image file is required", http.StatusBadRequest)
		return
	}
	defer file.Close()

	caption := r.FormValue("caption")
	if caption == "" {
		caption = "Property image"
	}

	displayOrder := 0
	if v := r.FormValue("display_order"); v != "" {
		displayOrder, _ = strconv.Atoi(v)
	}

	result, err := h.svc.Storage.Upload(file, propertyID)
	if err != nil {
		h.cfg.Logger.Error("Failed to upload image", "error", err)
		http.Error(w, "failed to upload image", http.StatusInternalServerError)
		return
	}

	imageID, err := h.svc.Storage.SaveImage(propertyID, result.SecureURL, caption, result.PublicID, displayOrder)
	if err != nil {
		h.cfg.Logger.Error("Failed to save image record", "error", err)
		http.Error(w, "failed to save image", http.StatusInternalServerError)
		return
	}

	helper.WriteJSON(w, models.ImageUploadResponse{
		ImageID:            imageID,
		ImageURL:           result.SecureURL,
		CloudinaryPublicID: result.PublicID,
	}, http.StatusCreated)
}
