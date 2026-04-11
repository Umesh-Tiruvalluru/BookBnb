package handler

import (
	"encoding/json"
	"net/http"
	"strings"

	"github.com/Umesh-Tiruvalluru/BookBnb/internal/helper"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/models"
	"github.com/google/uuid"
)

func (h *Handler) GetAllProperties(w http.ResponseWriter, r *http.Request) {
	properties, err := h.svc.Property.GetAll()
	if err != nil {
		h.cfg.Logger.Error("Unable to get all properties", "Error", err)
		http.Error(w, "failed to fetch properties", http.StatusInternalServerError)
		return
	}

	helper.WriteJSON(w, properties, http.StatusOK)
}

func (h *Handler) GetPropertyByID(w http.ResponseWriter, r *http.Request) {
	id, err := uuid.Parse(r.PathValue("id"))
	if err != nil {
		http.Error(w, "invalid property id format", http.StatusBadRequest)
		return
	}

	property, err := h.svc.Property.GetByID(id)
	if err != nil {
		h.cfg.Logger.Error("Unable to get property", "Error", err)
		http.Error(w, "property not found", http.StatusNotFound)
		return
	}

	helper.WriteJSON(w, property, http.StatusOK)
}

func (h *Handler) PostProperty(w http.ResponseWriter, r *http.Request) {
	userID, err := userIDFromContext(r)
	if err != nil {
		http.Error(w, err.Error(), http.StatusUnauthorized)
		return
	}

	var property models.PostProperty
	if err := json.NewDecoder(r.Body).Decode(&property); err != nil {
		http.Error(w, "Invalid JSON body", http.StatusBadRequest)
		return
	}

	property.UserID = userID

	id, err := h.svc.Property.Create(property)
	if err != nil {
		h.cfg.Logger.Error("Unable to create property", "Error", err)
		http.Error(w, "failed to create property", http.StatusConflict)
		return
	}

	helper.WriteJSON(w, envelope{"id": id, "message": "Successfully created a property"}, http.StatusCreated)
}

func (h *Handler) UpdateProperty(w http.ResponseWriter, r *http.Request) {
	var property models.Property
	if err := json.NewDecoder(r.Body).Decode(&property); err != nil {
		http.Error(w, "Invalid JSON body", http.StatusBadRequest)
		return
	}

	if err := h.svc.Property.Update(property); err != nil {
		h.cfg.Logger.Error("Unable to update property", "Error", err)
		http.Error(w, "failed to update property", http.StatusConflict)
		return
	}

	helper.WriteJSON(w, envelope{"message": "Updated successfully"}, http.StatusOK)
}

func (h *Handler) DeleteProperty(w http.ResponseWriter, r *http.Request) {
	id, err := uuid.Parse(r.PathValue("id"))
	if err != nil {
		http.Error(w, "invalid property id format", http.StatusBadRequest)
		return
	}

	_, err = h.svc.Property.Delete(id)
	if err != nil {
		h.cfg.Logger.Error("Unable to delete property", "Error", err)
		http.Error(w, "failed to delete property", http.StatusConflict)
		return
	}

	helper.WriteJSON(w, envelope{"message": "Successfully deleted"}, http.StatusOK)
}

func (h *Handler) PostImage(w http.ResponseWriter, r *http.Request) {
	propertyID, err := uuid.Parse(r.PathValue("id"))
	if err != nil {
		http.Error(w, "invalid property id", http.StatusBadRequest)
		return
	}

	var req models.AddImagesRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "invalid JSON body", http.StatusBadRequest)
		return
	}

	if len(req.Images) == 0 {
		http.Error(w, "no images provided", http.StatusBadRequest)
		return
	}

	req.PropertyID = propertyID.String()

	if err := h.svc.Property.AddImages(req); err != nil {
		h.cfg.Logger.Error("Failed to add property images", "error", err)
		http.Error(w, "failed to add images", http.StatusInternalServerError)
		return
	}

	helper.WriteJSON(w, envelope{"message": "Successfully added images"}, http.StatusCreated)
}

func (h *Handler) DeletePropertyImage(w http.ResponseWriter, r *http.Request) {
	imageID, err := uuid.Parse(r.PathValue("imageID"))
	if err != nil {
		http.Error(w, "invalid image id", http.StatusBadRequest)
		return
	}

	if err := h.svc.Storage.DeleteImageWithCleanup(imageID); err != nil {
		h.cfg.Logger.Error("Failed to delete property image", "error", err)
		http.Error(w, "failed to delete image", http.StatusInternalServerError)
		return
	}

	helper.WriteJSON(w, envelope{"message": "Successfully deleted image"}, http.StatusOK)
}

func (h *Handler) GetAmenities(w http.ResponseWriter, r *http.Request) {
	amenities, err := h.svc.Property.GetAllAmenities()
	if err != nil {
		h.cfg.Logger.Error("Failed to get amenities", "error", err)
		http.Error(w, "failed to fetch amenities", http.StatusInternalServerError)
		return
	}

	helper.WriteJSON(w, amenities, http.StatusOK)
}

func (h *Handler) AddAmenity(w http.ResponseWriter, r *http.Request) {
	var req models.AddAmenityRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "invalid JSON body", http.StatusBadRequest)
		return
	}

	if req.Name == "" {
		http.Error(w, "name is required", http.StatusBadRequest)
		return
	}

	amenity, err := h.svc.Property.AddAmenity(req.Name)
	if err != nil {
		h.cfg.Logger.Error("Failed to add amenity", "error", err)
		http.Error(w, "failed to add amenity", http.StatusInternalServerError)
		return
	}

	helper.WriteJSON(w, amenity, http.StatusCreated)
}

func (h *Handler) SearchAvailability(w http.ResponseWriter, r *http.Request) {
	propertyID, err := uuid.Parse(r.PathValue("id"))
	if err != nil {
		http.Error(w, "invalid property id format", http.StatusBadRequest)
		return
	}

	q := r.URL.Query()
	startDate := q.Get("start_date")
	if startDate == "" {
		startDate = q.Get("startDate")
	}
	endDate := q.Get("end_date")
	if endDate == "" {
		endDate = q.Get("endDate")
	}

	if startDate == "" || endDate == "" {
		http.Error(w, "start date and end date are required", http.StatusBadRequest)
		return
	}

	available, err := h.svc.Property.CheckAvailability(propertyID, startDate, endDate)
	if err != nil {
		h.cfg.Logger.Error("Failed to search properties", "error", err)
		status := http.StatusInternalServerError
		switch {
		case strings.Contains(err.Error(), "invalid"), strings.Contains(err.Error(), "end date must be after start date"):
			status = http.StatusBadRequest
		case strings.Contains(err.Error(), "property not found"):
			status = http.StatusNotFound
		}
		http.Error(w, err.Error(), status)
		return
	}

	helper.WriteJSON(w, envelope{"available": available}, http.StatusOK)
}

func (h *Handler) PostPropertyAmenities(w http.ResponseWriter, r *http.Request) {
	propertyID, err := uuid.Parse(r.PathValue("propertyID"))
	if err != nil {
		http.Error(w, "invalid property id", http.StatusBadRequest)
		return
	}

	var req models.AddAmenitiesRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "invalid JSON body", http.StatusBadRequest)
		return
	}

	if len(req.AmenityID) == 0 {
		http.Error(w, "no amenities provided", http.StatusBadRequest)
		return
	}

	amenities := make([]models.PostAmenity, len(req.AmenityID))
	for i, amenityID := range req.AmenityID {
		amenities[i] = models.PostAmenity{
			PropertyID: propertyID,
			AmenityID:  amenityID,
		}
	}

	if err := h.svc.Property.AddPropertyAmenities(amenities); err != nil {
		h.cfg.Logger.Error("Failed to add property amenities", "error", err)
		http.Error(w, "failed to add amenities", http.StatusInternalServerError)
		return
	}

	helper.WriteJSON(w, envelope{"message": "Successfully added amenities"}, http.StatusCreated)
}
