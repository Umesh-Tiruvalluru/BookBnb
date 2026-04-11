package main

import (
	"context"
	"net/http"
	"strings"
	"time"

	"github.com/Umesh-Tiruvalluru/BookBnb/internal/contextkey"
	"github.com/Umesh-Tiruvalluru/BookBnb/internal/helper"
	"github.com/go-chi/chi/v5/middleware"
)

func extractBearerToken(r *http.Request) (string, error) {
	authHeader := r.Header.Get("Authorization")

	if authHeader == "" {
		return "", http.ErrNoCookie
	}

	parts := strings.SplitN(authHeader, " ", 2)
	if len(parts) != 2 || strings.ToLower(parts[0]) != "bearer" {
		return "", http.ErrNoCookie
	}

	return parts[1], nil
}

func Authenticate(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		rawToken, err := extractBearerToken(r)
		if err != nil {
			http.Error(w, "missing or malformed authorization header", http.StatusUnauthorized)
			return
		}

		claims, err := helper.VerifyToken(rawToken, cfg.JwtSecret)
		if err != nil {
			http.Error(w, "invalid or expired token", http.StatusUnauthorized)
			return
		}

		ctx := r.Context()
		ctx = context.WithValue(ctx, contextkey.UserID, claims["userID"])
		ctx = context.WithValue(ctx, contextkey.UserRole, claims["role"])

		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

func RequireRole(roles ...string) func(http.Handler) http.Handler {
	allowed := make(map[string]bool, len(roles))
	for _, r := range roles {
		allowed[r] = true
	}

	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			role, ok := r.Context().Value(contextkey.UserRole).(string)
			if !ok || !allowed[role] {
				http.Error(w, "forbidden: insufficient permissions", http.StatusForbidden)
				return
			}
			next.ServeHTTP(w, r)
		})
	}
}

func LoggingMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()

		ww := middleware.NewWrapResponseWriter(w, r.ProtoMajor)

		next.ServeHTTP(ww, r)

		duration := time.Since(start)

		userID := "anonymous"
		if ctxUserID := r.Context().Value(contextkey.UserID); ctxUserID != nil {
			if id, ok := ctxUserID.(string); ok {
				userID = id
			}
		}

		cfg.Logger.RequestInfo(
			r.Method,
			r.URL.Path,
			r.RemoteAddr,
			ww.Status(),
			duration,
			userID,
		)
	})
}
