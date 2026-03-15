-- AquaSupply Pro - Seed Data
-- Run this after schema.sql to populate sample data

USE aqua;

-- Admin user (password: admin123)
INSERT INTO users (username, password_hash, role) VALUES
('admin', '$2a$10$w1R9oP4sN.fU7N9gW1vDMeR9oP4sN.fU7N9gW1vDMeR9oP4sN', 'admin');
INSERT INTO users (username, password_hash, role) VALUES
('venom', 'venom123', 'admin');

-- Sample Customers
INSERT INTO customers (name, shop_name, phone, email, address, customer_type, credit_limit) VALUES
('Rajesh Kumar', 'Kumar General Store', '9876543210', 'rajesh@email.com', '123 Main Market, Sector 15', 'shop', 50000.00),
('Priya Sharma', 'Hotel Grand Palace', '9876543211', 'priya@grandpalace.com', '45 MG Road, Civil Lines', 'hotel', 100000.00),
('Mohammed Ali', 'Ali Restaurant', '9876543212', 'ali@alirestaurant.com', '78 Food Street, Old City', 'restaurant', 75000.00),
('Sneha Patel', 'TechCorp Office', '9876543213', 'sneha@techcorp.com', '200 IT Park, Hitech City', 'office', 60000.00),
('Vikram Singh', 'Singh Events', '9876543214', 'vikram@singhevents.com', '56 Event Plaza, Ring Road', 'event_organizer', 150000.00),
('Anita Reddy', 'Reddy Supermarket', '9876543215', 'anita@reddysuper.com', '89 Shanti Nagar', 'shop', 80000.00),
('Karthik Nair', 'Hotel Seaside', '9876543216', 'karthik@seaside.com', '12 Beach Road', 'hotel', 90000.00),
('Deepa Menon', 'Cafe Bliss', '9876543217', 'deepa@cafebliss.com', '34 Park Avenue', 'restaurant', 40000.00);

-- Products
INSERT INTO products (product_name, size, bottles_per_carton, price_per_carton, stock_cartons, low_stock_threshold) VALUES
('AquaPure 1L', '1L', 12, 240.00, 500, 50),
('AquaPure 500ml', '500ml', 24, 288.00, 800, 75),
('AquaPure 1L Premium', '1L', 12, 360.00, 200, 30),
('AquaPure 500ml Premium', '500ml', 24, 420.00, 300, 40);

-- Sample Orders
INSERT INTO orders (id, invoice_number, customer_id, total, status, order_date) VALUES
(1, 'INV-2026-0001', 1, 2400.00, 'delivered', '2026-03-01'),
(2, 'INV-2026-0002', 2, 5760.00, 'delivered', '2026-03-01'),
(3, 'INV-2026-0003', 3, 3600.00, 'delivered', '2026-03-02'),
(4, 'INV-2026-0004', 4, 2304.00, 'delivered', '2026-03-03'),
(5, 'INV-2026-0005', 5, 9000.00, 'delivered', '2026-03-05'),
(6, 'INV-2026-0006', 1, 2880.00, 'delivered', '2026-03-07'),
(7, 'INV-2026-0007', 2, 4200.00, 'delivered', '2026-03-08'),
(8, 'INV-2026-0008', 6, 4320.00, 'delivered', '2026-03-10'),
(9, 'INV-2026-0009', 7, 8640.00, 'delivered', '2026-03-11'),
(10, 'INV-2026-0010', 3, 3600.00, 'pending', '2026-03-13');

-- Sample Order Items
INSERT INTO order_items (order_id, product_id, cartons, price_per_carton, total) VALUES
(1, 1, 10, 240.00, 2400.00),
(2, 2, 20, 288.00, 5760.00),
(3, 1, 15, 240.00, 3600.00),
(4, 2, 8, 288.00, 2304.00),
(5, 3, 25, 360.00, 9000.00),
(6, 1, 12, 240.00, 2880.00),
(7, 4, 10, 420.00, 4200.00),
(8, 1, 18, 240.00, 4320.00),
(9, 2, 30, 288.00, 8640.00),
(10, 3, 10, 360.00, 3600.00);

-- Sample Payments
INSERT INTO payments (customer_id, order_id, amount, payment_method, reference_number, payment_date) VALUES
(1, 1, 2400.00, 'cash', NULL, '2026-03-01'),
(2, 2, 5760.00, 'upi', 'UPI-2026-001', '2026-03-02'),
(3, 3, 2000.00, 'cash', NULL, '2026-03-03'),
(4, 4, 2304.00, 'bank_transfer', 'NEFT-2026-001', '2026-03-04'),
(5, 5, 5000.00, 'upi', 'UPI-2026-002', '2026-03-06'),
(1, 6, 2880.00, 'cash', NULL, '2026-03-07'),
(2, 7, 4200.00, 'upi', 'UPI-2026-003', '2026-03-09');
