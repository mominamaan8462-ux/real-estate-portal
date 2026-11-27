CREATE DATABASE IF NOT EXISTS real_estate_portal
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE real_estate_portal;

CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  phone         VARCHAR(20)  NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('owner','admin') NOT NULL DEFAULT 'owner',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS properties (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  owner_id         INT NOT NULL,
  title            VARCHAR(200) NOT NULL,
  description      TEXT,
  listing_type     ENUM('buy','rent') NOT NULL,
  property_type    ENUM('apartment','house','villa','plot','commercial') NOT NULL,
  price            DECIMAL(14,2) NOT NULL,
  city             VARCHAR(100) NOT NULL,
  locality         VARCHAR(150),
  address          VARCHAR(255),
  bedrooms         INT DEFAULT 0,
  bathrooms        INT DEFAULT 0,
  area_sqft        INT DEFAULT 0,
  image_url        VARCHAR(500),
  images           JSON NULL,
  status           ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  rejection_reason VARCHAR(255) NULL,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_property_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_city (city),
  INDEX idx_listing (listing_type),
  INDEX idx_status (status)
);