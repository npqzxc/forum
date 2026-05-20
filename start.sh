#!/bin/bash
set -e

cleanup() {
    echo "Shutting down services..."
    service mysql stop 2>/dev/null || true
    kill "$BACKEND_PID" 2>/dev/null || true
    exit 0
}

trap cleanup SIGTERM SIGINT SIGQUIT

echo "Starting MySQL..."
service mysql start

echo "Waiting for MySQL to be ready..."
for i in $(seq 1 30); do
    if mysqladmin ping -u root 2>/dev/null; then
        echo "MySQL is ready"
        break
    fi
    if [ "$i" -eq 30 ]; then
        echo "ERROR: MySQL failed to start"
        exit 1
    fi
    sleep 2
done

echo "Setting up database..."
mysql -u root -e "
    CREATE DATABASE IF NOT EXISTS forum_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    CREATE USER IF NOT EXISTS 'forum_user'@'%' IDENTIFIED BY 'forum_password_2024';
    GRANT ALL PRIVILEGES ON forum_db.* TO 'forum_user'@'%';
    FLUSH PRIVILEGES;
"
echo "Database setup complete"

echo "Starting backend..."
cd /app/backend
export DB_HOST=127.0.0.1
export DB_PORT=3306
export DB_USER=forum_user
export DB_PASSWORD=forum_password_2024
export DB_NAME=forum_db
export SECRET_KEY=forum-secret-key-2024-very-secure-random-string
uvicorn app.main:app --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!

echo "Waiting for backend to be ready..."
for i in $(seq 1 60); do
    if curl -sf http://127.0.0.1:8000/api/health > /dev/null 2>&1; then
        echo "Backend is ready"
        break
    fi
    if [ "$i" -eq 60 ]; then
        echo "ERROR: Backend failed to start"
        exit 1
    fi
    sleep 2
done

echo "Starting Nginx..."
echo "========================================="
echo "All services started successfully!"
echo "Frontend: http://localhost:80"
echo "Backend API: http://localhost:8000"
echo "MySQL: localhost:3306"
echo "========================================="
nginx -g 'daemon off;'
