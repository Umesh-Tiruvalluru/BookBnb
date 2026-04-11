package main

import (
	"context"
	"database/sql"
	"fmt"
	"net/http"
	"os"
	"os/signal"
	"strconv"
	"syscall"
	"time"

	"github.com/joho/godotenv"

	"github.com/Umesh-Tiruvalluru/BookBnb/internal/config"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/logger"
	_ "github.com/lib/pq"
)

var (
	cfg config.Config
	db  *sql.DB
)

func main() {
	if os.Getenv("DOCKER_ENV") == "" {
		if err := godotenv.Load(); err != nil {
			fmt.Fprintf(os.Stderr, "Failed to load .env: %v\n", err)
			os.Exit(1)
		}
	}

	cfg.Port = os.Getenv("PORT")
	cfg.Env = os.Getenv("ENV")
	cfg.Logger = logger.NewAppLogger(cfg.Env)
	cfg.JwtSecret = os.Getenv("JWT_SECRET")
	dbHost := os.Getenv("DB_HOST")
	cfg.DB.Dsn = os.Getenv("DSN")

	dbPort := os.Getenv("DB_PORT")
	dbUser := os.Getenv("DB_USER")
	dbPassword := os.Getenv("DB_PASSWORD")
	dbName := os.Getenv("DB_NAME")

	if cfg.DB.Dsn == "" {
		cfg.DB.Dsn = fmt.Sprintf("host=%s port=%s user=%s password=%s dbname=%s sslmode=disable",
			dbHost, dbPort, dbUser, dbPassword, dbName)
	}

	maxIdleConns, err := strconv.Atoi(os.Getenv("MAX_IDLE_CONNS"))
	if err != nil {
		cfg.Logger.Error("Error converting string to int", "Error", err)
	}
	cfg.DB.MaxIdleConns = maxIdleConns
	cfg.DB.MaxIdleTime = os.Getenv("MAX_IDLE_TIME")
	maxOpenConns, err := strconv.Atoi(os.Getenv("MAX_OPEN_CONNS"))
	if err != nil {
		cfg.Logger.Error("Error converting string to int", "Error", err)
	}
	cfg.DB.MaxOpenConns = maxOpenConns

	cfg.Email.ResendAPIKey = os.Getenv("RESEND_API_KEY")
	cfg.Email.FromAddress = os.Getenv("EMAIL_FROM_ADDRESS")

	cfg.Cloudinary.CloudName = os.Getenv("CLOUDINARY_CLOUD_NAME")
	cfg.Cloudinary.APIKey = os.Getenv("CLOUDINARY_API_KEY")
	cfg.Cloudinary.APISecret = os.Getenv("CLOUDINARY_API_SECRET")

	cfg.Stripe.SecretKey = os.Getenv("STRIPE_SECRET_KEY")
	cfg.Stripe.WebhookSecret = os.Getenv("STRIPE_WEBHOOK_SECRET")
	cfg.Stripe.SuccessURL = os.Getenv("STRIPE_SUCCESS_URL")
	cfg.Stripe.CancelURL = os.Getenv("STRIPE_CANCEL_URL")

	db, err = ConnectDB()
	if err != nil {
		cfg.Logger.Fatal("Failed to connect to database", "error", err)
	}

	defer db.Close()

	svc, handler := routes()

	srv := http.Server{
		Addr:    ":" + cfg.Port,
		Handler: handler,
	}

	svc.Payment.StartCleanupWorker(10*time.Minute, 30*time.Minute)

	cfg.Logger.Info("Application starting...",
		"env", cfg.Env,
		"port", cfg.Port,
		"version", "1.0.0",
	)

	go func() {
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			cfg.Logger.Fatal("Server failed to start", "error", err)
		}
	}()

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	cfg.Logger.Info("Shutting down server...")

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	svc.Email.Stop()

	if err := srv.Shutdown(ctx); err != nil {
		cfg.Logger.Fatal("Server forced to shutdown", "error", err)
	}

	cfg.Logger.Info("Server stopped")
}

func ConnectDB() (*sql.DB, error) {
	db, err := sql.Open("postgres", cfg.DB.Dsn)
	if err != nil {
		return nil, err
	}

	db.SetMaxOpenConns(cfg.DB.MaxOpenConns)
	db.SetMaxIdleConns(cfg.DB.MaxIdleConns)

	duration, err := time.ParseDuration(cfg.DB.MaxIdleTime)
	if err != nil {
		return nil, err
	}

	db.SetConnMaxIdleTime(duration)

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err = db.PingContext(ctx); err != nil {
		return nil, err
	}

	return db, nil
}
