-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  firebase_uid VARCHAR(128) UNIQUE NOT NULL,
  name VARCHAR(100),
  email VARCHAR(150) UNIQUE NOT NULL,
  phone VARCHAR(15),
  profile_pic TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Trusted Contacts
CREATE TABLE IF NOT EXISTS trusted_contacts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  name VARCHAR(100),
  phone VARCHAR(15),
  email VARCHAR(150),
  relation VARCHAR(50),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. SOS Alerts
CREATE TABLE IF NOT EXISTS sos_alerts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  latitude DECIMAL(10,8),
  longitude DECIMAL(11,8),
  triggered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status ENUM('active','resolved') DEFAULT 'active',
  contacts_notified JSON,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 4. Danger Reports
CREATE TABLE IF NOT EXISTS danger_reports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  latitude DECIMAL(10,8),
  longitude DECIMAL(11,8),
  description TEXT,
  severity ENUM('low','medium','high') DEFAULT 'medium',
  image_url TEXT,
  verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 5. Safe Routes
CREATE TABLE IF NOT EXISTS safe_routes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  origin VARCHAR(255),
  destination VARCHAR(255),
  route_type ENUM('safest','shortest'),
  safety_score INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
