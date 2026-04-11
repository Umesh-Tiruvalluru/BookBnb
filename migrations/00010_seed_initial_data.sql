-- +goose Up
-- +goose StatementBegin

INSERT INTO users (id, email, first_name, last_name, role, password_hash) VALUES
  ('a0000000-0000-0000-0000-000000000001', 'admin@cozystay.com', 'Admin', 'CozyStay', 'admin',
   '$2a$10$6PzkPn5n1BaralyV6YM9heuzkid59ZQzjYAXg6WWy1KSl5uI0hgCS'),
  ('a0000000-0000-0000-0000-000000000002', 'john@example.com', 'John', 'Doe', 'guest',
   '$2a$10$6PzkPn5n1BaralyV6YM9heuzkid59ZQzjYAXg6WWy1KSl5uI0hgCS'),
  ('a0000000-0000-0000-0000-000000000003', 'sarah@example.com', 'Sarah', 'Miller', 'guest',
   '$2a$10$6PzkPn5n1BaralyV6YM9heuzkid59ZQzjYAXg6WWy1KSl5uI0hgCS')
ON CONFLICT (email) DO NOTHING;

INSERT INTO properties (id, title, description, location, max_guests, price_per_night, user_id) VALUES
  ('b0000000-0000-0000-0000-000000000001',
   'Seaside Villa Retreat',
   'A stunning beachfront villa with panoramic ocean views, private pool, and direct beach access. Wake up to the sound of waves and enjoy breathtaking sunsets from the terrace.',
   'Goa, India', 6, 249.00,
   'a0000000-0000-0000-0000-000000000001'),
  ('b0000000-0000-0000-0000-000000000002',
   'Mountain Cabin Escape',
   'Nestled among tall pines at 6,000ft elevation, this cozy cabin features a stone fireplace, hot tub, and floor-to-ceiling windows framing the mountain range.',
   'Manali, India', 4, 179.00,
   'a0000000-0000-0000-0000-000000000001'),
  ('b0000000-0000-0000-0000-000000000003',
   'Urban Loft Downtown',
   'A sleek industrial-chic loft in the heart of the city. Exposed brick, 14ft ceilings, designer furniture, and walkable to restaurants, galleries, and nightlife.',
   'Mumbai, India', 2, 129.00,
   'a0000000-0000-0000-0000-000000000001'),
  ('b0000000-0000-0000-0000-000000000004',
   'Lakeside Cottage',
   'A charming cottage on the lake with a private dock, kayaks included. Perfect for families who love fishing, swimming, and stargazing around the bonfire.',
   'Udaipur, India', 8, 199.00,
   'a0000000-0000-0000-0000-000000000001'),
  ('b0000000-0000-0000-0000-000000000005',
   'Tropical Garden Bungalow',
   'Surrounded by lush tropical gardens, this Balinese-inspired bungalow offers an open-air bathroom, hammock terrace, and a serene infinity pool.',
   'Kerala, India', 3, 159.00,
   'a0000000-0000-0000-0000-000000000001'),
  ('b0000000-0000-0000-0000-000000000006',
   'Heritage Haveli Suite',
   'A restored 200-year-old haveli with hand-painted frescoes, courtyard dining, and rooftop views of the old city. History meets luxury.',
   'Jaipur, India', 4, 289.00,
   'a0000000-0000-0000-0000-000000000001')
ON CONFLICT (id) DO NOTHING;

INSERT INTO property_images (property_id, image_url, caption, display_order) VALUES
  ('b0000000-0000-0000-0000-000000000001', 'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800', 'Beachfront exterior', 1),
  ('b0000000-0000-0000-0000-000000000001', 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800', 'Pool area', 2),
  ('b0000000-0000-0000-0000-000000000002', 'https://images.unsplash.com/photo-1518732714860-b62714ce0c59?w=800', 'Cabin exterior', 1),
  ('b0000000-0000-0000-0000-000000000002', 'https://images.unsplash.com/photo-1595521624992-48a59aef95e3?w=800', 'Fireplace interior', 2),
  ('b0000000-0000-0000-0000-000000000003', 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800', 'Loft living area', 1),
  ('b0000000-0000-0000-0000-000000000004', 'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800', 'Lake view', 1),
  ('b0000000-0000-0000-0000-000000000004', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800', 'Cottage exterior', 2),
  ('b0000000-0000-0000-0000-000000000005', 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800', 'Bungalow garden', 1),
  ('b0000000-0000-0000-0000-000000000006', 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=800', 'Haveli courtyard', 1),
  ('b0000000-0000-0000-0000-000000000006', 'https://images.unsplash.com/photo-1616047006789-b7af5afb8c20?w=800', 'Suite interior', 2)
ON CONFLICT DO NOTHING;

INSERT INTO amenities (id, name) VALUES
  ('c0000000-0000-0000-0000-000000000001', 'WiFi'),
  ('c0000000-0000-0000-0000-000000000002', 'Swimming Pool'),
  ('c0000000-0000-0000-0000-000000000003', 'Air Conditioning'),
  ('c0000000-0000-0000-0000-000000000004', 'Kitchen'),
  ('c0000000-0000-0000-0000-000000000005', 'Free Parking'),
  ('c0000000-0000-0000-0000-000000000006', 'Hot Tub'),
  ('c0000000-0000-0000-0000-000000000007', 'Pet Friendly'),
  ('c0000000-0000-0000-0000-000000000008', 'Gym'),
  ('c0000000-0000-0000-0000-000000000009', 'Fireplace'),
  ('c0000000-0000-0000-0000-000000000010', 'Beach Access')
ON CONFLICT (name) DO NOTHING;

INSERT INTO property_amenities (property_id, amenity_id) VALUES
  ('b0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001'),
  ('b0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000002'),
  ('b0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000003'),
  ('b0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000004'),
  ('b0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000010'),
  ('b0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000001'),
  ('b0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000004'),
  ('b0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000005'),
  ('b0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000006'),
  ('b0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000009'),
  ('b0000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000001'),
  ('b0000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000003'),
  ('b0000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000008'),
  ('b0000000-0000-0000-0000-000000000004', 'c0000000-0000-0000-0000-000000000001'),
  ('b0000000-0000-0000-0000-000000000004', 'c0000000-0000-0000-0000-000000000004'),
  ('b0000000-0000-0000-0000-000000000004', 'c0000000-0000-0000-0000-000000000005'),
  ('b0000000-0000-0000-0000-000000000004', 'c0000000-0000-0000-0000-000000000007'),
  ('b0000000-0000-0000-0000-000000000005', 'c0000000-0000-0000-0000-000000000001'),
  ('b0000000-0000-0000-0000-000000000005', 'c0000000-0000-0000-0000-000000000002'),
  ('b0000000-0000-0000-0000-000000000005', 'c0000000-0000-0000-0000-000000000003'),
  ('b0000000-0000-0000-0000-000000000005', 'c0000000-0000-0000-0000-000000000004'),
  ('b0000000-0000-0000-0000-000000000006', 'c0000000-0000-0000-0000-000000000001'),
  ('b0000000-0000-0000-0000-000000000006', 'c0000000-0000-0000-0000-000000000003'),
  ('b0000000-0000-0000-0000-000000000006', 'c0000000-0000-0000-0000-000000000004'),
  ('b0000000-0000-0000-0000-000000000006', 'c0000000-0000-0000-0000-000000000005')
ON CONFLICT DO NOTHING;

INSERT INTO bookings (id, user_id, property_id, start_date, end_date, total_price, status, stripe_checkout_session_id, created_at, paid_at) VALUES
  ('d0000000-0000-0000-0000-000000000001',
   'a0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000001',
   '2025-12-10', '2025-12-15', 1245.00, 'booked', 'cs_test_seed_001', '2025-12-01', '2025-12-01'),
  ('d0000000-0000-0000-0000-000000000002',
   'a0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000003',
   '2026-04-20', '2026-04-23', 387.00, 'booked', 'cs_test_seed_002', '2026-03-15', '2026-03-15'),
  ('d0000000-0000-0000-0000-000000000003',
   'a0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000005',
   '2026-05-01', '2026-05-04', 477.00, 'pending', 'cs_test_seed_003', '2026-03-20', NULL),
  ('d0000000-0000-0000-0000-000000000004',
   'a0000000-0000-0000-0000-000000000003', 'b0000000-0000-0000-0000-000000000002',
   '2025-11-20', '2025-11-25', 895.00, 'booked', 'cs_test_seed_004', '2025-11-10', '2025-11-10'),
  ('d0000000-0000-0000-0000-000000000005',
   'a0000000-0000-0000-0000-000000000003', 'b0000000-0000-0000-0000-000000000006',
   '2026-06-10', '2026-06-14', 1156.00, 'booked', 'cs_test_seed_005', '2026-03-01', '2026-03-01'),
  ('d0000000-0000-0000-0000-000000000006',
   'a0000000-0000-0000-0000-000000000003', 'b0000000-0000-0000-0000-000000000004',
   '2026-01-05', '2026-01-08', 597.00, 'cancelled', NULL, '2025-12-20', NULL)
ON CONFLICT (id) DO NOTHING;

INSERT INTO payments (booking_id, stripe_checkout_session_id, stripe_payment_intent_id, amount_cents, currency, status, refund_id)
SELECT 'd0000000-0000-0000-0000-000000000001', 'cs_test_seed_001', 'pi_seed_001', 124500, 'usd', 'succeeded', NULL
WHERE NOT EXISTS (SELECT 1 FROM payments WHERE booking_id = 'd0000000-0000-0000-0000-000000000001');

INSERT INTO payments (booking_id, stripe_checkout_session_id, stripe_payment_intent_id, amount_cents, currency, status, refund_id)
SELECT 'd0000000-0000-0000-0000-000000000002', 'cs_test_seed_002', 'pi_seed_002', 38700, 'usd', 'succeeded', NULL
WHERE NOT EXISTS (SELECT 1 FROM payments WHERE booking_id = 'd0000000-0000-0000-0000-000000000002');

INSERT INTO payments (booking_id, stripe_checkout_session_id, stripe_payment_intent_id, amount_cents, currency, status, refund_id)
SELECT 'd0000000-0000-0000-0000-000000000003', 'cs_test_seed_003', NULL, 47700, 'usd', 'pending', NULL
WHERE NOT EXISTS (SELECT 1 FROM payments WHERE booking_id = 'd0000000-0000-0000-0000-000000000003');

INSERT INTO payments (booking_id, stripe_checkout_session_id, stripe_payment_intent_id, amount_cents, currency, status, refund_id)
SELECT 'd0000000-0000-0000-0000-000000000004', 'cs_test_seed_004', 'pi_seed_004', 89500, 'usd', 'succeeded', NULL
WHERE NOT EXISTS (SELECT 1 FROM payments WHERE booking_id = 'd0000000-0000-0000-0000-000000000004');

INSERT INTO payments (booking_id, stripe_checkout_session_id, stripe_payment_intent_id, amount_cents, currency, status, refund_id)
SELECT 'd0000000-0000-0000-0000-000000000005', 'cs_test_seed_005', 'pi_seed_005', 115600, 'usd', 'succeeded', NULL
WHERE NOT EXISTS (SELECT 1 FROM payments WHERE booking_id = 'd0000000-0000-0000-0000-000000000005');

INSERT INTO reviews (booking_id, property_id, user_id, rating, comment) VALUES
  ('d0000000-0000-0000-0000-000000000001',
   'b0000000-0000-0000-0000-000000000001',
   'a0000000-0000-0000-0000-000000000002',
   5, 'Absolutely incredible! The ocean views from the terrace were breathtaking. The villa was spotless and had everything we needed. Will definitely return.'),
  ('d0000000-0000-0000-0000-000000000004',
   'b0000000-0000-0000-0000-000000000002',
   'a0000000-0000-0000-0000-000000000003',
   4, 'The cabin was so cozy and peaceful. Loved the hot tub under the stars. Only minor issue was the road getting there was a bit rough. Otherwise perfect.')
ON CONFLICT DO NOTHING;

-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin

DELETE FROM reviews
WHERE booking_id IN (
  'd0000000-0000-0000-0000-000000000001',
  'd0000000-0000-0000-0000-000000000004'
);

DELETE FROM payments
WHERE booking_id IN (
  'd0000000-0000-0000-0000-000000000001',
  'd0000000-0000-0000-0000-000000000002',
  'd0000000-0000-0000-0000-000000000003',
  'd0000000-0000-0000-0000-000000000004',
  'd0000000-0000-0000-0000-000000000005'
);

DELETE FROM bookings
WHERE id IN (
  'd0000000-0000-0000-0000-000000000001',
  'd0000000-0000-0000-0000-000000000002',
  'd0000000-0000-0000-0000-000000000003',
  'd0000000-0000-0000-0000-000000000004',
  'd0000000-0000-0000-0000-000000000005',
  'd0000000-0000-0000-0000-000000000006'
);

DELETE FROM property_amenities
WHERE property_id IN (
  'b0000000-0000-0000-0000-000000000001',
  'b0000000-0000-0000-0000-000000000002',
  'b0000000-0000-0000-0000-000000000003',
  'b0000000-0000-0000-0000-000000000004',
  'b0000000-0000-0000-0000-000000000005',
  'b0000000-0000-0000-0000-000000000006'
);

DELETE FROM property_images
WHERE property_id IN (
  'b0000000-0000-0000-0000-000000000001',
  'b0000000-0000-0000-0000-000000000002',
  'b0000000-0000-0000-0000-000000000003',
  'b0000000-0000-0000-0000-000000000004',
  'b0000000-0000-0000-0000-000000000005',
  'b0000000-0000-0000-0000-000000000006'
);

DELETE FROM amenities
WHERE id IN (
  'c0000000-0000-0000-0000-000000000001',
  'c0000000-0000-0000-0000-000000000002',
  'c0000000-0000-0000-0000-000000000003',
  'c0000000-0000-0000-0000-000000000004',
  'c0000000-0000-0000-0000-000000000005',
  'c0000000-0000-0000-0000-000000000006',
  'c0000000-0000-0000-0000-000000000007',
  'c0000000-0000-0000-0000-000000000008',
  'c0000000-0000-0000-0000-000000000009',
  'c0000000-0000-0000-0000-000000000010'
);

DELETE FROM properties
WHERE id IN (
  'b0000000-0000-0000-0000-000000000001',
  'b0000000-0000-0000-0000-000000000002',
  'b0000000-0000-0000-0000-000000000003',
  'b0000000-0000-0000-0000-000000000004',
  'b0000000-0000-0000-0000-000000000005',
  'b0000000-0000-0000-0000-000000000006'
);

DELETE FROM users
WHERE email IN ('admin@cozystay.com', 'john@example.com', 'sarah@example.com');

-- +goose StatementEnd
