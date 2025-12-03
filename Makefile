.PHONY: help install dev build start test lint format clean docker-up docker-down docker-logs

help: ## Show this help message
	@echo 'Usage: make [target]'
	@echo ''
	@echo 'Available targets:'
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  %-15s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

install: ## Install dependencies
	pnpm install

dev: ## Run in development mode
	pnpm run start:dev

build: ## Build the application
	pnpm run build

start: ## Start production build
	pnpm run start:prod

test: ## Run tests
	pnpm run test

test-watch: ## Run tests in watch mode
	pnpm run test:watch

test-cov: ## Run tests with coverage
	pnpm run test:cov

lint: ## Lint code
	pnpm run lint

format: ## Format code
	pnpm run format

clean: ## Clean build artifacts
	rm -rf dist node_modules coverage

docker-up: ## Start Docker containers
	docker-compose up -d

docker-down: ## Stop Docker containers
	docker-compose down

docker-logs: ## View Docker logs
	docker-compose logs -f

docker-build: ## Build Docker image
	docker-compose build

docker-restart: ## Restart Docker containers
	docker-compose restart

db-create: ## Create database
	docker exec -it viact-mysql mysql -uroot -proot -e "CREATE DATABASE IF NOT EXISTS viact_cmp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

db-drop: ## Drop database
	docker exec -it viact-mysql mysql -uroot -proot -e "DROP DATABASE IF EXISTS viact_cmp;"

db-reset: db-drop db-create ## Reset database


