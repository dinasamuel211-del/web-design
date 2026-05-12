-- Run this in phpMyAdmin → SQL tab
-- or paste into the XAMPP MySQL shell

CREATE DATABASE IF NOT EXISTS portfolio_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE portfolio_db;

CREATE TABLE IF NOT EXISTS projects (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    title       VARCHAR(255)    NOT NULL,
    description TEXT            NOT NULL,
    category    VARCHAR(50)     NOT NULL DEFAULT 'Other',
    tags        JSON,
    url         VARCHAR(500)    DEFAULT '',
    emoji       VARCHAR(10)     DEFAULT '📁',
    created_at  TIMESTAMP       DEFAULT CURRENT_TIMESTAMP
);

-- Seed data (optional — delete if you want to start empty)
INSERT INTO projects (title, description, category, tags, url, emoji) VALUES
('Weather Dashboard', 'Real-time weather app using OpenWeather API with 5-day forecast and location search.', 'Web App', '["HTML","CSS","JavaScript","API"]', '', '🌤️'),
('Student Registry XML', 'XML file with DTD validation for managing university student course registrations.', 'Other', '["XML","DTD"]', '', '📋'),
('UI Design System', 'A complete design system with reusable components, color tokens, and typography scale.', 'Design', '["Figma","CSS"]', '', '🎨');