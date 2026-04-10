-- V2 Database Schema for Training Effectiveness Analyzer

CREATE DATABASE IF NOT EXISTS training_analytics;
USE training_analytics;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'trainer', 'employee') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS training (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    trainer_id INT NOT NULL,
    objectives TEXT,
    schedule DATETIME NOT NULL,
    approved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (trainer_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS enrollment (
    id INT AUTO_INCREMENT PRIMARY KEY,
    employee_id INT NOT NULL,
    training_id INT NOT NULL,
    enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(employee_id, training_id),
    FOREIGN KEY (employee_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (training_id) REFERENCES training(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS attendance (
    id INT AUTO_INCREMENT PRIMARY KEY,
    employee_id INT NOT NULL,
    training_id INT NOT NULL,
    attended BOOLEAN DEFAULT FALSE,
    session_progress INT DEFAULT 0 CHECK (session_progress BETWEEN 0 AND 100),
    FOREIGN KEY (employee_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (training_id) REFERENCES training(id) ON DELETE CASCADE,
    UNIQUE(employee_id, training_id)
);

CREATE TABLE IF NOT EXISTS pre_assessment (
    id INT AUTO_INCREMENT PRIMARY KEY,
    employee_id INT NOT NULL,
    training_id INT NOT NULL,
    score DECIMAL(5,2) NOT NULL CHECK (score BETWEEN 0 AND 100),
    FOREIGN KEY (employee_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (training_id) REFERENCES training(id) ON DELETE CASCADE,
    UNIQUE(employee_id, training_id)
);

CREATE TABLE IF NOT EXISTS post_assessment (
    id INT AUTO_INCREMENT PRIMARY KEY,
    employee_id INT NOT NULL,
    training_id INT NOT NULL,
    score DECIMAL(5,2) NOT NULL CHECK (score BETWEEN 0 AND 100),
    FOREIGN KEY (employee_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (training_id) REFERENCES training(id) ON DELETE CASCADE,
    UNIQUE(employee_id, training_id)
);

CREATE TABLE IF NOT EXISTS feedback (
    id INT AUTO_INCREMENT PRIMARY KEY,
    employee_id INT NOT NULL,
    training_id INT NOT NULL,
    content_clarity INT NOT NULL CHECK (content_clarity BETWEEN 1 AND 5),
    trainer_explanation INT NOT NULL CHECK (trainer_explanation BETWEEN 1 AND 5),
    practical_usefulness INT NOT NULL CHECK (practical_usefulness BETWEEN 1 AND 5),
    confidence_improvement INT NOT NULL CHECK (confidence_improvement BETWEEN 1 AND 5),
    difficulty_level INT NOT NULL CHECK (difficulty_level BETWEEN 1 AND 5),
    comment TEXT,
    FOREIGN KEY (employee_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (training_id) REFERENCES training(id) ON DELETE CASCADE,
    UNIQUE(employee_id, training_id)
);

CREATE TABLE IF NOT EXISTS followup_evaluation (
    id INT AUTO_INCREMENT PRIMARY KEY,
    employee_id INT NOT NULL,
    training_id INT NOT NULL,
    skill_usage_frequency INT NOT NULL CHECK (skill_usage_frequency BETWEEN 1 AND 5),
    productivity_change INT NOT NULL CHECK (productivity_change BETWEEN 1 AND 5),
    confidence_after_training INT NOT NULL CHECK (confidence_after_training BETWEEN 1 AND 5),
    evaluated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (training_id) REFERENCES training(id) ON DELETE CASCADE,
    UNIQUE(employee_id, training_id)
);

CREATE TABLE IF NOT EXISTS trainer_score (
    id INT AUTO_INCREMENT PRIMARY KEY,
    trainer_id INT NOT NULL,
    training_id INT NOT NULL,
    score DECIMAL(5,2) NOT NULL,
    calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (trainer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (training_id) REFERENCES training(id) ON DELETE CASCADE,
    UNIQUE(trainer_id, training_id)
);
