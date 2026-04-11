import axios from "axios";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    role: "guest" | "admin";
  };
}

export interface Property {
  id: string;
  title: string;
  location: string;
  price_per_night: number;
  max_guests: number;
  created_at: string;
  thumbnail_url: {
    String: string;
    Valid: boolean;
  };
  average_rating: number;
  total_reviews: number;
}

export interface PropertyImage {
  image_id: string;
  image_url: string;
  caption: string;
  display_order: number;
}

export interface Amenity {
  amenity_id: string;
  name: string;
}

export interface PropertyDetail {
  id: string;
  title: string;
  description: string;
  location: string;
  price_per_night: number;
  max_guests: number;
  created_at: string;
  updated_at: string;
  images: PropertyImage[];
  amenities: Amenity[];
}

export interface Booking {
  id: string;
  Property: {
    title: string;
    location: string;
  };
  start_date: string;
  end_date: string;
  total_price: number;
  status: "pending" | "booked" | "cancelled";
}

export interface BookingDetail {
  id: string;
  Property: {
    title: string;
    location: string;
  };
  first_name: string;
  last_name: string;
  start_date: string;
  end_date: string;
  total_price: number;
  status: "pending" | "booked" | "cancelled";
}

export interface CreateBookingResponse {
  booking_id: string;
  checkout_url: string;
}

export interface Review {
  id: string;
  booking_id: string;
  property_id: string;
  user_id: string;
  rating: number;
  comment: string;
  created_at: string;
  updated_at: string;
  first_name?: string;
  last_name?: string;
}

export interface PropertyRatingSummary {
  average_rating: number;
  total_reviews: number;
}

export interface PropertyReviewsResponse {
  reviews: Review[];
  summary: PropertyRatingSummary;
}

export interface ImageUploadResponse {
  image_id: string;
  image_url: string;
  cloudinary_public_id: string;
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

export const setAuthToken = (token: string | null) => {
  if (token) {
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common["Authorization"];
  }
};

export const clearToken = () => {
  delete api.defaults.headers.common["Authorization"];
  if (typeof window !== "undefined") {
    localStorage.removeItem("auth_token");
  }
};

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      const isAuthEndpoint = error.config?.url?.startsWith("/auth/");
      clearToken();
      if (typeof window !== "undefined" && !isAuthEndpoint && window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    const msg =
      error.response?.data?.error?.message ||
      error.response?.data?.message ||
      error.response?.data ||
      error.message ||
      "Unexpected API error";
    return Promise.reject(new Error(typeof msg === "string" ? msg : JSON.stringify(msg)));
  },
);

export const authApi = {
  register: (
    email: string,
    password: string,
    firstName: string,
    lastName: string,
  ) =>
    api.post<AuthResponse>("/auth/register", {
      email,
      password_hash: password,
      first_name: firstName,
      last_name: lastName,
    }),

  login: (email: string, password: string) =>
    api.post<AuthResponse>("/auth/login", { email, password_hash: password }),

  getMe: () => api.get<{ user: AuthResponse["user"] }>("/auth/me"),
};

export const propertiesApi = {
  getAll: () => api.get<Property[]>("/properties"),

  getById: (id: string) => api.get<PropertyDetail>(`/properties/${id}`),

  create: (data: {
    title: string;
    description: string;
    location: string;
    price_per_night: number;
    max_guests: number;
    image_url?: string;
  }) => api.post<{ id: string; message: string }>("/properties", data),

  update: (data: {
    id: string;
    title: string;
    description: string;
    location: string;
    price_per_night: number;
    max_guests: number;
  }) => api.put<{ message: string; userID: string }>(`/properties`, data),

  delete: (id: string) => api.delete<void>(`/properties/${id}`),

  getAvailability: (id: string, start_date: string, end_date: string) =>
    api.get<{ available: boolean }>(`/properties/${id}/availability`, {
      params: { start_date, end_date },
    }),

  addImage: (
    propertyId: string,
    images: Array<{
      image_url: string;
      caption?: string;
      display_order: number;
    }>,
  ) =>
    api.post<{ message: string }>(`/properties/${propertyId}/images`, {
      images,
    }),

  uploadImage: (propertyId: string, file: File, caption?: string, displayOrder?: number) => {
    const formData = new FormData();
    formData.append("image", file);
    if (caption) formData.append("caption", caption);
    if (displayOrder !== undefined) formData.append("display_order", String(displayOrder));
    return api.post<ImageUploadResponse>(`/properties/${propertyId}/images/upload`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  deleteImage: (propertyId: string, imageId: string) =>
    api.delete<void>(`/properties/${propertyId}/images/${imageId}`),
};

export const bookingsApi = {
  getAll: () => api.get<Booking[]>("/bookings"),

  getById: (id: string) => api.get<BookingDetail>(`/bookings/${id}`),

  create: (data: {
    property_id: string;
    start_date: string;
    end_date: string;
  }) => api.post<CreateBookingResponse>("/bookings", data),

  cancel: (id: string) => api.patch<{ status: string }>(`/bookings/${id}`),
};

export const reviewsApi = {
  getPropertyReviews: (propertyId: string) =>
    api.get<PropertyReviewsResponse>(`/properties/${propertyId}/reviews`),

  create: (data: {
    booking_id: string;
    rating: number;
    comment: string;
  }) => api.post<{ id: string; message: string }>("/reviews", data),

  update: (id: string, data: {
    rating?: number;
    comment?: string;
  }) => api.put<{ message: string }>(`/reviews/${id}`, data),

  delete: (id: string) => api.delete<{ message: string }>(`/reviews/${id}`),
};

export const amenitiesApi = {
  getAll: () => api.get<Amenity[]>("/amenities"),

  create: (data: { name: string }) => api.post<Amenity>("/amenities", data),

  addToProperty: (propertyId: string, amenityIds: string[]) =>
    api.post<void>(`/amenities/${propertyId}`, {
      amenity_id: amenityIds,
    }),
};
