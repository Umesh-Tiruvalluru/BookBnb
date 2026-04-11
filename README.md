# CozyStay

> A full-stack vacation rental platform built with Go and Next.js. Browse properties, check availability, book securely with Stripe, and share guest reviews.

![Go Version](https://img.shields.io/badge/go-1.24-blue.svg)
![Next.js](https://img.shields.io/badge/Next.js-16-black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-blue)
![Stripe](https://img.shields.io/badge/Stripe-Payments-635bff)
![License](https://img.shields.io/badge/license-MIT-blue.svg)

## Overview

CozyStay is a vacation rental booking platform where guests can discover properties, check real-time availability, pay securely through Stripe, and leave reviews. Admins manage properties, amenities, and image uploads via Cloudinary. The platform features a Go REST API backend and a Next.js frontend with a custom editorial design system built entirely with Tailwind CSS.

## Features

### Guest Experience
- Browse and filter properties by location and guest count
- View property details with image carousel, amenities, and guest reviews
- Check real-time date availability
- Book with secure Stripe Checkout (redirects to Stripe-hosted payment page)
- View booking history with status tracking (pending, booked, cancelled)
- Cancel bookings with automatic Stripe refunds
- Leave star ratings and written reviews after completed stays
- Email confirmations via Resend

### Admin Dashboard
- Create, edit, and delete properties
- Upload property images via Cloudinary
- Manage a reusable amenities catalog
- Assign amenities to properties (smart filtering — only shows unassigned ones)

### Auth & Security
- JWT-based authentication (access + refresh tokens)
- Role-based access control (guest / admin)
- bcrypt password hashing
- Protected API routes and frontend pages

### Design
- Custom editorial design system — no component libraries
- New York serif font + Inter body font
- Hand-built interactive components (carousel, date picker popover, dropdown, modal, accordion)
- Fully responsive across all devices
- Tailwind CSS 4 with custom design tokens

## Tech Stack

### Backend
| | |
|---|---|
| Language | Go 1.24 |
| Router | Chi v5 |
| Database | PostgreSQL 18 |
| Migrations | Goose |
| Auth | JWT (golang-jwt/jwt/v5) + bcrypt |
| Payments | Stripe Go SDK |
| Image Upload | Cloudinary |
| Email | Resend |

### Frontend
| | |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| UI | React 19 |
| Styling | Tailwind CSS 4 |
| Forms | React Hook Form + Zod |
| Date Picker | react-day-picker |
| Toasts | Sonner |
| HTTP Client | Axios |
| Icons | Lucide React |

### Infrastructure
| | |
|---|---|
| Containers | Docker + Docker Compose |
| Database | PostgreSQL 18 (Bookworm) |
| Build | Multi-stage Docker builds |

## Getting Started

### Prerequisites

- **Docker** and **Docker Compose** (recommended)
- Or: Go 1.24+, Node.js 20+, PostgreSQL 18+

### Quick Start with Docker

1. Clone the repository:

```bash
git clone https://github.com/Umesh-Tiruvalluru/cozystay.git
cd cozystay
```

2. Create a `.env` file from the example:

```bash
cp .env.example .env
```

3. Fill in the required values:

```env
DB_PASSWORD=postgres
JWT_SECRET=your-secret-key
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_SUCCESS_URL=http://localhost:3000/bookings/success?session_id={CHECKOUT_SESSION_ID}
STRIPE_CANCEL_URL=http://localhost:3000/bookings/cancel
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
RESEND_API_KEY=re_...
EMAIL_FROM_ADDRESS=bookings@yourdomain.com
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
```

4. Start all services:

```bash
docker compose up -d
```

This starts:
- **Frontend** at http://localhost:3000
- **API** at http://localhost:4000
- **PostgreSQL** on port 5432
- Migrations and initial seed data run automatically

Test accounts (password: `password123`):
| Role | Email |
|------|-------|
| Admin | admin@cozystay.com |
| Guest | john@example.com |
| Guest | sarah@example.com |

### Manual Setup

#### Backend

```bash
# Install dependencies
go mod download

# Run migrations and initial seed data
goose -dir ./migrations postgres "your-dsn" up

# Start the API
go run ./cmd/api
```

#### Frontend

```bash
cd frontend
npm install
npm run dev
```

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
```

The standalone `seed.sql` script is no longer needed because initial data is applied automatically through Goose migrations.

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Register |
| POST | `/api/v1/auth/login` | Login |
| GET | `/api/v1/auth/me` | Current user (protected) |

### Properties
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/properties` | List all |
| GET | `/api/v1/properties/:id` | Get detail |
| GET | `/api/v1/properties/:id/availability` | Check dates |
| POST | `/api/v1/properties` | Create (admin) |
| PUT | `/api/v1/properties` | Update (admin) |
| DELETE | `/api/v1/properties/:id` | Delete (admin) |
| POST | `/api/v1/properties/:id/images` | Add images |
| POST | `/api/v1/properties/:id/images/upload` | Upload to Cloudinary |
| DELETE | `/api/v1/properties/:id/images/:imageId` | Delete image |

### Bookings
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/bookings` | User's bookings |
| GET | `/api/v1/bookings/:id` | Booking detail |
| POST | `/api/v1/bookings` | Create (returns Stripe checkout URL) |
| PATCH | `/api/v1/bookings/:id` | Cancel + refund |

### Reviews
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/properties/:id/reviews` | Property reviews + summary |
| POST | `/api/v1/reviews` | Create review |
| PUT | `/api/v1/reviews/:id` | Update review |
| DELETE | `/api/v1/reviews/:id` | Delete review |

### Amenities
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/amenities` | List all |
| POST | `/api/v1/amenities` | Create (admin) |
| POST | `/api/v1/amenities/:propertyId` | Assign to property |

### Webhooks
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/stripe/webhook` | Stripe payment events |

### Health
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/healthz` | Health check |

## Environment Variables

### Backend (.env)
| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | API port | No (default: 4000) |
| `ENV` | development / production | No |
| `DB_HOST` | PostgreSQL host | Yes |
| `DB_PORT` | PostgreSQL port | Yes |
| `DB_USER` | Database user | Yes |
| `DB_PASSWORD` | Database password | Yes |
| `DB_NAME` | Database name | Yes |
| `DSN` | Full connection string (alternative) | No |
| `JWT_SECRET` | JWT signing secret | Yes |
| `MAX_OPEN_CONNS` | DB max open connections | No (default: 25) |
| `MAX_IDLE_CONNS` | DB max idle connections | No (default: 5) |
| `MAX_IDLE_TIME` | DB max idle time | No (default: 15m) |
| `STRIPE_SECRET_KEY` | Stripe secret key | Yes |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret | Yes |
| `STRIPE_SUCCESS_URL` | Redirect after payment success | Yes |
| `STRIPE_CANCEL_URL` | Redirect after payment cancel | Yes |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | Yes |
| `CLOUDINARY_API_KEY` | Cloudinary API key | Yes |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | Yes |
| `RESEND_API_KEY` | Resend email API key | Yes |
| `EMAIL_FROM_ADDRESS` | Sender email address | Yes |

### Frontend (.env.local)
| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_API_URL` | Backend API URL | No (default: http://localhost:4000/api/v1) |

## Database Schema

- **users** — accounts with role-based access (guest/admin), bcrypt hashed passwords
- **properties** — listings with title, location, price, description, linked to owner
- **property_images** — multiple images per property with Cloudinary integration
- **bookings** — date ranges, total price, status tracking, Stripe session references
- **payments** — Stripe payment records with status and refund tracking
- **reviews** — 1-5 star ratings with comments, one per booking
- **amenities** — reusable catalog with many-to-many property assignments
- **email_logs** — delivery tracking for transactional emails

## Project Structure

```
cozystay/
├── cmd/api/              # Application entrypoint, middleware, routes
├── internal/
│   ├── config/           # Environment configuration
│   ├── contextkey/       # Context key types
│   ├── handler/          # HTTP handlers (auth, properties, bookings, reviews, payments, uploads)
│   ├── helper/           # Password hashing, utilities
│   ├── models/           # Data models
│   ├── repository/       # Database queries
│   └── service/          # Business logic layer
├── migrations/           # SQL migrations (Goose)
├── vendor/               # Go module vendor
├── frontend/
│   ├── app/              # Next.js App Router pages
│   ├── components/       # Navbar, footer, logo, auth, reviews
│   ├── lib/              # API client, auth context, utilities
│   └── public/           # Static assets, fonts
├── docker-compose.yml
├── Dockerfile            # Backend multi-stage build
├── seed.sql              # Test data
└── .env.example
```

## Author

**Umesh Tiruvalluru** — [@Umesh-Tiruvalluru](https://github.com/Umesh-Tiruvalluru)

## License

MIT License — see [LICENSE](LICENSE) for details.
