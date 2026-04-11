package service

import (
	"context"
	"fmt"
	"mime/multipart"
	"time"

	"github.com/Umesh-Tiruvalluru/BookBnb/internal/logger"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/repository"
	"github.com/cloudinary/cloudinary-go/v2"
	"github.com/cloudinary/cloudinary-go/v2/api/uploader"
	"github.com/google/uuid"
)

type StorageService struct {
	repo   *repository.Repository
	cld    *cloudinary.Cloudinary
	logger *logger.AppLogger
}

func NewStorageService(repo *repository.Repository, cloudName, apiKey, apiSecret string, log *logger.AppLogger) *StorageService {
	cld, err := cloudinary.NewFromParams(cloudName, apiKey, apiSecret)
	if err != nil {
		log.Error("Failed to initialize Cloudinary", "error", err)
		return &StorageService{repo: repo, logger: log}
	}

	return &StorageService{
		repo:   repo,
		cld:    cld,
		logger: log,
	}
}

type UploadResult struct {
	SecureURL string
	PublicID  string
}

func (s *StorageService) Upload(file multipart.File, propertyID uuid.UUID) (*UploadResult, error) {
	if s.cld == nil {
		return nil, fmt.Errorf("cloudinary not configured")
	}

	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	folder := fmt.Sprintf("cozystay/properties/%s", propertyID.String())

	resp, err := s.cld.Upload.Upload(ctx, file, uploader.UploadParams{
		Folder:         folder,
		Transformation: "f_auto,q_auto",
	})
	if err != nil {
		return nil, fmt.Errorf("cloudinary upload failed: %w", err)
	}

	return &UploadResult{
		SecureURL: resp.SecureURL,
		PublicID:  resp.PublicID,
	}, nil
}

func (s *StorageService) SaveImage(propertyID uuid.UUID, imageURL, caption, publicID string, displayOrder int) (uuid.UUID, error) {
	return s.repo.CreatePropertyImage(propertyID, imageURL, caption, publicID, displayOrder)
}

func (s *StorageService) DeleteImageWithCleanup(imageID uuid.UUID) error {
	publicID, err := s.repo.GetImageCloudinaryID(imageID)
	if err != nil {
		return fmt.Errorf("image not found: %w", err)
	}

	if err := s.repo.DeletePropertyImage(imageID); err != nil {
		return err
	}

	if publicID != "" {
		if err := s.Delete(publicID); err != nil {
			s.logger.Error("Failed to delete from Cloudinary", "public_id", publicID, "error", err)
		}
	}

	return nil
}

func (s *StorageService) Delete(publicID string) error {
	if s.cld == nil {
		return fmt.Errorf("cloudinary not configured")
	}

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	_, err := s.cld.Upload.Destroy(ctx, uploader.DestroyParams{
		PublicID: publicID,
	})
	if err != nil {
		return fmt.Errorf("cloudinary delete failed: %w", err)
	}

	return nil
}
