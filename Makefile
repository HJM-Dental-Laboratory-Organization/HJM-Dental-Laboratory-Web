.PHONY: help install dev start migrate migrate-status migrate-create migrate-reset seed clean docker-up docker-down test lint refresh air seed-fakes seed-admin

# Default target
help:
	@echo "╔════════════════════════════════════════════════════════════╗"
	@echo "║     HJM Dental Laboratory - Development Commands           ║"
	@echo "╚════════════════════════════════════════════════════════════╝"
	@echo ""
	@echo "📦 INSTALLATION & SETUP"
	@echo "  make install              Install dependencies"
	@echo "  make install-backend      Install backend dependencies"
	@echo "  make install-frontend     Install frontend dependencies"
	@echo ""
	@echo "🚀 DEVELOPMENT"
	@echo "  make dev                  Run backend and frontend (parallel)"
	@echo "  make start                Start backend server"
	@echo "  make start-frontend       Start frontend dev server"
	@echo "  make air                  Start backend with hot reload (nodemon)"
	@echo ""
	@echo "🗄️  DATABASE"
	@echo "  make migrate              Run pending migrations"
	@echo "  make migrate-status       Show migration status"
	@echo "  make migrate-create       Create new migration"
	@echo "  make migrate-reset        Reset database (dev only)"
	@echo "  make seed                 Seed database with test data"
	@echo "  make db-setup             Run migrations + seed"
	@echo "  make refresh              Reset database and seed with fake data"
	@echo "  make seed-fakes           Seed database with 100 fakes (default)"
	@echo "  make seed-fakes COUNT=500 Seed database with 500 fakes"
	@echo "  make seed-admin           Create admin account"
	@echo ""
	@echo "🐳 DOCKER"
	@echo "  make docker-up            Start Docker containers"
	@echo "  make docker-down          Stop Docker containers"
	@echo "  make docker-logs          View Docker logs"
	@echo ""
	@echo "🧹 MAINTENANCE"
	@echo "  make clean                Remove node_modules and dist"
	@echo "  make clean-backend        Clean backend node_modules"
	@echo "  make clean-frontend       Clean frontend node_modules"
	@echo ""
	@echo "🔍 CODE QUALITY"
	@echo "  make lint                 Run linter (if configured)"
	@echo "  make test                 Run tests (if configured)"
	@echo ""

# Installation targets
install: install-backend install-frontend
	@echo "✓ All dependencies installed"

install-backend:
	@echo "📦 Installing backend dependencies..."
	cd backend && npm install

install-frontend:
	@echo "📦 Installing frontend dependencies..."
	cd frontend && npm install

# Development targets
dev:
	@echo "🚀 Starting development environment..."
	@cd backend && npm start & \
	cd frontend && npm run dev & \
	wait
	@echo "✓ Development environment started"

start:
	@echo "🚀 Starting backend server..."
	cd backend && npm start

start-frontend:
	@echo "🚀 Starting frontend dev server..."
	cd frontend && npm run dev

# Hot reload development target
air:
	@echo "🚀 Starting backend with hot reload (nodemon)..."
	cd backend && npx nodemon --exec node src/server.js --watch src --ext js,json

# Database migration targets
migrate:
	@echo "🗄️  Running migrations..."
	cd backend && npm run migrate

migrate-status:
	@echo "🗄️  Checking migration status..."
	cd backend && npm run migrate:status

migrate-create:
	@echo "🗄️  Create new migration (specify name with: make migrate-create NAME=feature)"
	cd backend && npm run migrate:create -- $(NAME)

migrate-reset:
	@echo "⚠️  Resetting database (dev only)..."
	cd backend && npm run migrate:reset -- --confirm

# Seeding targets
seed:
	@echo "🌱 Seeding database with test data..."
	cd backend && node migrations/seed.js

db-setup: migrate seed
	@echo "✓ Database setup complete (migrations + seeding)"

# Database refresh target (reset + seed)
refresh:
	@echo "🔄 Refreshing database (reset + seed)..."
	cd backend && npm run migrate:reset -- --confirm && node migrations/seed.js
	@echo "✓ Database refreshed with fake data"

# Seed database with fake data (inserts into DB)
seed-fakes:
	@echo "🎲 Seeding database with fake data..."
	cd backend && node scripts/seed-fakes.js $(COUNT)

# Seed admin account
seed-admin:
	@echo "🔐 Creating admin account..."
	cd backend && node scripts/seed-admin.js

# Docker targets
docker-up:
	@echo "🐳 Starting Docker containers..."
	docker-compose up -d
	@echo "✓ Docker containers started"

docker-down:
	@echo "🐳 Stopping Docker containers..."
	docker-compose down
	@echo "✓ Docker containers stopped"

docker-logs:
	@echo "🐳 Viewing Docker logs..."
	docker-compose logs -f

# Cleanup targets
clean: clean-backend clean-frontend
	@echo "✓ Project cleaned"

clean-backend:
	@echo "🧹 Cleaning backend..."
	rm -rf backend/node_modules backend/dist backend/.env.local

clean-frontend:
	@echo "🧹 Cleaning frontend..."
	rm -rf frontend/node_modules frontend/dist frontend/.env.local

# Code quality targets
lint:
	@echo "🔍 Running linter..."
	@if [ -f "backend/package.json" ] && grep -q "lint" backend/package.json; then \
		cd backend && npm run lint; \
	else \
		echo "  No lint script configured"; \
	fi

test:
	@echo "🔍 Running tests..."
	@if [ -f "backend/package.json" ] && grep -q "test" backend/package.json; then \
		cd backend && npm test; \
	else \
		echo "  No test script configured"; \
	fi

# Git targets
status:
	@echo "📊 Git status..."
	git status

log:
	@echo "📝 Recent commits..."
	git log --oneline -10

# Info targets
info:
	@echo "📋 Project Information"
	@echo ""
	@echo "Backend:"
	@echo "  Location: ./backend"
	@echo "  Start: make start or npm start (in backend/)"
	@echo ""
	@echo "Frontend:"
	@echo "  Location: ./frontend"
	@echo "  Start: make start-frontend or npm run dev (in frontend/)"
	@echo ""
	@echo "Database:"
	@echo "  Migrations: ./backend/migrations"
	@echo "  Setup: make db-setup (migrate + seed)"
	@echo ""

# Development quick-access targets
b: start
f: start-frontend
m: migrate
s: seed

# Alias targets for convenience
backend-install: install-backend
frontend-install: install-frontend
dev-start: dev
db-reset: migrate-reset
docker-restart: docker-down docker-up
rebuild: clean install
fresh: clean install db-setup
