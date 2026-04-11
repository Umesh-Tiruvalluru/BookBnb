package main

import (
	"net/http"

	"github.com/Umesh-Tiruvalluru/BookBnb/internal/handler"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/repository"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/service"
	"github.com/go-chi/chi/v5"
	"github.com/go-chi/cors"
)

func routes() (*service.Service, http.Handler) {
	r := chi.NewRouter()

	r.Use(LoggingMiddleware)
	r.Use(cors.Handler(cors.Options{
		AllowedOrigins:   []string{"http://*", "https://*"},
		AllowedMethods:   []string{http.MethodGet, http.MethodPost, http.MethodPut, http.MethodDelete, http.MethodPatch, http.MethodOptions},
		AllowedHeaders:   []string{"*"},
		ExposedHeaders:   []string{"Link"},
		AllowCredentials: false,
		MaxAge:           300,
	}))

	repo := repository.NewRepositoryUser(db)
	svc := service.NewService(repo, &cfg)
	h := handler.NewHandler(&cfg, svc)

	api := chi.NewRouter()

	api.Route("/auth", func(r chi.Router) {
		r.Post("/login", h.Login)
		r.Post("/register", h.Register)
		r.With(Authenticate).Get("/me", h.Me)
	})

	api.Route("/properties", func(r chi.Router) {
		r.Get("/", h.GetAllProperties)
		r.Get("/{id}", h.GetPropertyByID)
		r.Get("/{id}/availability", h.SearchAvailability)
		r.Get("/{id}/reviews", h.GetPropertyReviews)

		r.With(Authenticate, RequireRole("admin")).Post("/", h.PostProperty)
		r.With(Authenticate, RequireRole("admin")).Put("/", h.UpdateProperty)
		r.With(Authenticate, RequireRole("admin")).Delete("/{id}", h.DeleteProperty)

		r.With(Authenticate, RequireRole("admin")).Post("/{id}/images", h.PostImage)
		r.With(Authenticate, RequireRole("admin")).Post("/{id}/images/upload", h.UploadPropertyImage)
		r.With(Authenticate, RequireRole("admin")).Delete("/{id}/images/{imageID}", h.DeletePropertyImage)
	})

	api.Route("/amenities", func(r chi.Router) {
		r.Get("/", h.GetAmenities)
		r.With(Authenticate, RequireRole("admin")).Post("/", h.AddAmenity)
		r.With(Authenticate, RequireRole("admin")).Post("/{propertyID}", h.PostPropertyAmenities)
	})

	api.Route("/reviews", func(r chi.Router) {
		r.With(Authenticate).Post("/", h.CreateReview)
		r.With(Authenticate).Put("/{id}", h.UpdateReview)
		r.With(Authenticate).Delete("/{id}", h.DeleteReview)
	})

	api.Route("/bookings", func(r chi.Router) {
		r.With(Authenticate).Get("/", h.GetBookings)
		r.With(Authenticate).Post("/", h.CreateBooking)
		r.With(Authenticate).Get("/{id}", h.GetBookingByID)
		r.With(Authenticate).Patch("/{id}", h.CancelBooking)
	})

	api.Post("/webhooks/stripe", h.StripeWebhook)
	api.Get("/healthz", h.Healthz)

	r.Mount("/api/v1", api)

	return svc, r
}
