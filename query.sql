CREATE DATABASE user_management;

\c user_management;

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'user',
    avatar_url TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);

SELECT id, username, email, role, avatar_url, updated_at FROM users;

INSERT INTO users (username, email, password, role)
VALUES ('admin', 'admin@example.com', 'hashedpassword123', 'admin');

UPDATE users
SET username = 'new_username',
    email = 'new_email@example.com',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 1;

DELETE FROM users WHERE id = 1;

UPDATE users
SET avatar_url = 'https://res.cloudinary.com/dxtiefw20/image/upload/v123456/avatar.jpg',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 1;

SELECT * FROM users ORDER BY id ASC;
