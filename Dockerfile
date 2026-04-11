FROM golang:1.24-bookworm AS builder

WORKDIR /build

COPY go.mod go.sum ./
COPY vendor/ ./vendor/
COPY cmd/ ./cmd/
COPY internal/ ./internal/

RUN CGO_ENABLED=0 go build -mod=vendor -o cozystay ./cmd/api

FROM alpine:3.21 AS production

# CA certificates for HTTPS calls (Stripe, Cloudinary, Resend)
RUN apk add --no-cache ca-certificates

RUN addgroup -S appgroup && adduser -S appuser -G appgroup

WORKDIR /prod

COPY --from=builder /build/cozystay ./

USER appuser

EXPOSE 4000

CMD [ "/prod/cozystay" ]
