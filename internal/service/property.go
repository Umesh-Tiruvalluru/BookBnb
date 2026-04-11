package service

import (
	"errors"
	"time"

	"github.com/Umesh-Tiruvalluru/BookBnb/internal/logger"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/models"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/repository"
	"github.com/google/uuid"
)

type PropertyService struct {
	repo   *repository.Repository
	logger *logger.AppLogger
}

func (s *PropertyService) GetAll() ([]models.GetProperty, error) {
	return s.repo.GetAllProperties()
}

func (s *PropertyService) GetByID(id uuid.UUID) (models.Property, error) {
	return s.repo.GetPropertyByID(id)
}

func (s *PropertyService) Create(property models.PostProperty) (uuid.UUID, error) {
	return s.repo.PostProperty(property)
}

func (s *PropertyService) Update(property models.Property) error {
	return s.repo.UpdateProperty(property)
}

func (s *PropertyService) Delete(id uuid.UUID) (int64, error) {
	return s.repo.DeleteProperty(id)
}

func (s *PropertyService) AddImages(req models.AddImagesRequest) error {
	return s.repo.PostPropertyImages(req)
}

func (s *PropertyService) DeleteImage(imageID uuid.UUID) error {
	return s.repo.DeletePropertyImage(imageID)
}

func (s *PropertyService) GetAllAmenities() ([]models.Amenity, error) {
	return s.repo.GetAllAmenities()
}

func (s *PropertyService) AddAmenity(name string) (*models.Amenity, error) {
	return s.repo.AddAmenity(name)
}

func (s *PropertyService) SearchAvailability(params models.SearchPropertyParams) ([]models.GetProperty, error) {
	return s.repo.SearchAvailability(params)
}

func (s *PropertyService) AddPropertyAmenities(amenities []models.PostAmenity) error {
	return s.repo.PostPropertyAmenity(amenities)
}

func (s *PropertyService) CheckAvailability(propertyID uuid.UUID, startDate, endDate string) (bool, error) {
	start, err := time.Parse("2006-01-02", startDate)
	if err != nil {
		return false, errors.New("invalid start_date format, use YYYY-MM-DD")
	}

	end, err := time.Parse("2006-01-02", endDate)
	if err != nil {
		return false, errors.New("invalid end_date format, use YYYY-MM-DD")
	}

	if !end.After(start) {
		return false, errors.New("end date must be after start date")
	}

	if _, err := s.repo.GetPropertyByID(propertyID); err != nil {
		return false, errors.New("property not found")
	}

	return s.repo.CheckAvailability(propertyID, start, end)
}
