-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3366
-- Generation Time: Aug 11, 2026 at 02:47 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `ecommerce_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `banners`
--

CREATE TABLE `banners` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `title` varchar(255) NOT NULL,
  `subtitle` text DEFAULT NULL,
  `button_text` varchar(100) DEFAULT NULL,
  `button_link` varchar(255) DEFAULT NULL,
  `image_url` varchar(500) NOT NULL,
  `priority` int(11) DEFAULT 0,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `banners`
--

INSERT INTO `banners` (`id`, `title`, `subtitle`, `button_text`, `button_link`, `image_url`, `priority`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'spring super sale ', 'up to 10% off', ' Shop now ', '/shop', '/uploads/banners/1785406885987-684746529.jpg', 1, 1, '2026-07-30 10:21:26', '2026-07-30 10:21:26'),
(2, 'new york', NULL, NULL, NULL, '/uploads/banners/1785407023022-537784573.jpg', 4, 1, '2026-07-30 10:23:43', '2026-07-30 10:31:53'),
(3, 'candaa homes ', NULL, NULL, NULL, '/uploads/banners/1785407049024-852689145.jpg', 7, 1, '2026-07-30 10:24:09', '2026-07-30 10:31:58'),
(4, 'ravi pawar 9779', 'Get up to 30 lakh', 'shop now', ' /shop', '/uploads/banners/1785407270904-327833176.jpg', 3, 1, '2026-07-30 10:27:50', '2026-07-30 10:30:12');

-- --------------------------------------------------------

--
-- Table structure for table `carts`
--

CREATE TABLE `carts` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `session_id` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `carts`
--

INSERT INTO `carts` (`id`, `user_id`, `created_at`, `session_id`) VALUES
(1, 2, '2026-07-29 10:18:29', NULL),
(2, 3, '2026-07-29 10:48:48', NULL),
(3, NULL, '2026-07-29 10:52:09', '6d48413d6f346f45dbebbf724114c996'),
(4, NULL, '2026-07-30 09:17:29', '757a45d51a66552fa17bf31c628b89fe'),
(5, 1, '2026-07-30 09:26:53', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `cart_items`
--

CREATE TABLE `cart_items` (
  `id` int(11) NOT NULL,
  `cart_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1,
  `added_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `variation_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `cart_items`
--

INSERT INTO `cart_items` (`id`, `cart_id`, `product_id`, `quantity`, `added_at`, `variation_id`) VALUES
(3, 3, 1, 1, '2026-07-29 10:52:09', NULL),
(4, 3, 1, 2, '2026-07-29 11:01:48', 3),
(6, 4, 6, 2, '2026-07-30 09:25:03', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `slug` varchar(150) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `parent_id` int(11) DEFAULT NULL,
  `image_url` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`id`, `name`, `slug`, `description`, `parent_id`, `image_url`, `is_active`, `created_at`) VALUES
(1, 'Electronics', NULL, 'testing ', NULL, '/uploads/categories/category-1785392211154.png', 1, '2026-07-29 09:35:51'),
(2, 'testing', NULL, 'testing data', 3, '/uploads/categories/category-1785392228055.webp', 1, '2026-07-29 12:42:50'),
(3, 'cloth', NULL, 'new tranding \r\n', NULL, '/uploads/categories/category-1785392188536.webp', 1, '2026-07-30 05:39:33'),
(4, 'tiger data', 'tiger-data', 'testing new one for images ', NULL, '/uploads/categories/category-1785392178126.webp', 1, '2026-07-30 06:16:18');

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

CREATE TABLE `orders` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `total_amount` decimal(10,2) NOT NULL,
  `shipping_address` text NOT NULL,
  `status` enum('pending','paid','shipped','cancelled') DEFAULT 'pending',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `orders`
--

INSERT INTO `orders` (`id`, `user_id`, `total_amount`, `shipping_address`, `status`, `created_at`) VALUES
(1, 2, 2599.98, '123 Main Street, Pune, Maharashtra 411001', '', '2026-07-29 10:23:34'),
(2, 3, 2599.98, '123 Admin Street, Pune', 'shipped', '2026-07-29 10:50:25'),
(3, 1, 299.97, 'pune mahaashtra india \n', 'pending', '2026-07-30 09:27:18'),
(4, 1, 40418.94, 'nawale bidge pune \n', 'pending', '2026-07-30 09:37:46'),
(5, 3, 13554.00, 'karve nagar\n', 'pending', '2026-07-30 10:45:16'),
(6, 1, 20331.00, 'narhe', 'pending', '2026-07-30 10:45:58'),
(7, 3, 13808.00, 'pune maharashtra \n', '', '2026-07-30 12:54:46');

-- --------------------------------------------------------

--
-- Table structure for table `order_items`
--

CREATE TABLE `order_items` (
  `id` int(11) NOT NULL,
  `order_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `variation_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `order_items`
--

INSERT INTO `order_items` (`id`, `order_id`, `product_id`, `quantity`, `price`, `variation_id`) VALUES
(1, 1, 1, 2, 1299.99, NULL),
(2, 2, 1, 2, 1299.99, NULL),
(3, 3, 3, 3, 99.99, NULL),
(4, 4, 6, 3, 6777.00, NULL),
(5, 4, 5, 2, 6777.00, NULL),
(6, 4, 4, 3, 778.00, NULL),
(7, 4, 1, 3, 1299.99, NULL),
(8, 4, 3, 3, 99.99, NULL),
(9, 5, 6, 1, 6777.00, NULL),
(10, 5, 5, 1, 6777.00, NULL),
(11, 6, 5, 3, 6777.00, NULL),
(12, 7, 8, 1, 30.00, NULL),
(13, 7, 7, 4, 56.00, NULL),
(14, 7, 6, 1, 6777.00, NULL),
(15, 7, 5, 1, 6777.00, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `id` int(11) NOT NULL,
  `category_id` int(11) DEFAULT NULL,
  `name` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `stock_quantity` int(11) NOT NULL DEFAULT 0,
  `image_url` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `category_id`, `name`, `description`, `price`, `stock_quantity`, `image_url`, `created_at`) VALUES
(1, 1, 'Developer Pro Laptop', 'High performance laptop with 16GB RAM and 512GB SSD.', 1299.99, 12, '/uploads/1785318895419-73209060.webp', '2026-07-29 09:38:35'),
(3, 1, 'Admin Test Product', 'Noise-canceling over-ear headphones.', 99.99, 44, '/uploads/1785322008535-973709558.png', '2026-07-29 10:46:48'),
(4, 1, 'Apple watch   ', 'testing ', 778.00, 22, '/uploads/1785328134901-665674187.webp', '2026-07-29 12:13:24'),
(5, 2, 'Rohan', 'Testing demo product ', 6777.00, 33, '/uploads/1785389268803-472983700.webp', '2026-07-30 05:27:48'),
(6, 3, 'User', 'Testing two for variation ', 6777.00, 55, '/uploads/1785392673019-323502388.webp', '2026-07-30 06:24:33'),
(7, 3, 'tiger data', 'y5566', 56.00, 63, '/uploads/1785409566078-969931312.webp', '2026-07-30 10:48:01'),
(8, 2, 'tiger data', 'testing data ', 30.00, 54, '/uploads/1785412855260-450413859.webp', '2026-07-30 12:00:55');

-- --------------------------------------------------------

--
-- Table structure for table `product_variations`
--

CREATE TABLE `product_variations` (
  `id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `variation_name` varchar(100) NOT NULL,
  `variation_value` varchar(100) NOT NULL,
  `price_adjustment` decimal(10,2) DEFAULT 0.00,
  `stock_quantity` int(11) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `product_variations`
--

INSERT INTO `product_variations` (`id`, `product_id`, `variation_name`, `variation_value`, `price_adjustment`, `stock_quantity`) VALUES
(1, 1, 'Size', 'Small', 0.00, 50),
(2, 1, 'Size', 'Medium', 0.00, 50),
(3, 1, 'Size', 'Large', 5.00, 30),
(4, 1, 'Size', 'X-Large', 5.00, 20),
(7, 6, 'small', 'sm', 450.00, 20),
(8, 6, 'xl', 'xl red', 500.00, 20);

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('customer','admin') DEFAULT 'customer',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`, `role`, `created_at`) VALUES
(1, '', 'testuser_1785304228912@example.com', '$2b$12$E0DyF/7IT5pkTQchMvt91uTqxXAmBvzack1WSPBm7ss0nRqGX0tHC', 'admin', '2026-07-29 05:50:29'),
(2, '', 'postman_test@example.com', '$2b$12$tNK5UD4RU4Ifi4DwZsobO.GLeKh.2AlFEf6nPbRUc4xELQ1jHCkwC', 'customer', '2026-07-29 05:50:37'),
(3, '', 'ulhasjohari269@gmail.com', '$2b$12$i/8wk8N9968P1lnrx2ETOuIRo69o3tiB2ShGetYMFqV//trVLemKa', 'admin', '2026-07-29 10:42:47');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `banners`
--
ALTER TABLE `banners`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `carts`
--
ALTER TABLE `carts`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`);

--
-- Indexes for table `cart_items`
--
ALTER TABLE `cart_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `cart_id` (`cart_id`),
  ADD KEY `product_id` (`product_id`),
  ADD KEY `variation_id` (`variation_id`);

--
-- Indexes for table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD KEY `parent_id` (`parent_id`);

--
-- Indexes for table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `order_items`
--
ALTER TABLE `order_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `order_id` (`order_id`),
  ADD KEY `product_id` (`product_id`),
  ADD KEY `variation_id` (`variation_id`);

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`),
  ADD KEY `category_id` (`category_id`);

--
-- Indexes for table `product_variations`
--
ALTER TABLE `product_variations`
  ADD PRIMARY KEY (`id`),
  ADD KEY `product_id` (`product_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `banners`
--
ALTER TABLE `banners`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `carts`
--
ALTER TABLE `carts`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `cart_items`
--
ALTER TABLE `cart_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=24;

--
-- AUTO_INCREMENT for table `categories`
--
ALTER TABLE `categories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `orders`
--
ALTER TABLE `orders`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `order_items`
--
ALTER TABLE `order_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `product_variations`
--
ALTER TABLE `product_variations`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `carts`
--
ALTER TABLE `carts`
  ADD CONSTRAINT `carts_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `cart_items`
--
ALTER TABLE `cart_items`
  ADD CONSTRAINT `cart_items_ibfk_1` FOREIGN KEY (`cart_id`) REFERENCES `carts` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `cart_items_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `cart_items_ibfk_3` FOREIGN KEY (`variation_id`) REFERENCES `product_variations` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `categories`
--
ALTER TABLE `categories`
  ADD CONSTRAINT `categories_ibfk_1` FOREIGN KEY (`parent_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `order_items`
--
ALTER TABLE `order_items`
  ADD CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `order_items_ibfk_3` FOREIGN KEY (`variation_id`) REFERENCES `product_variations` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `products`
--
ALTER TABLE `products`
  ADD CONSTRAINT `products_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `product_variations`
--
ALTER TABLE `product_variations`
  ADD CONSTRAINT `product_variations_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
