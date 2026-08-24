
include .env
export $(shell sed 's/=.*//' .env)

ENVIRONMENT := $(shell grep ^ENVIRONMENT= .env | cut -d '=' -f2)

# COLORS
RED=$(shell echo -e "\033[0;31m")
GRE=$(shell echo -e "\033[0;32m")
YEL=$(shell echo -e "\033[0;33m")
NC=$(shell echo -e "\033[0m")

DOCKER_COMPOSE_PATH := $(if $(filter production homolog,$(ENVIRONMENT)),.deploy/docker/production/docker-compose.yml,$(if $(filter staging,$(ENVIRONMENT)),.deploy/docker/staging/docker-compose.yml,.deploy/docker/local/docker-compose.yml))
DOCKER_NETWORK := $(shell grep -A1 '^networks:' $(DOCKER_COMPOSE_PATH) | tail -n1 | sed 's/^[ \t]*//; s/:.*//')

define DOCKER_CMD
	DOCKER_NETWORK=$(DOCKER_NETWORK) docker-compose $(1)
endef

# ============
# Project
# ============
clear-cache:
	rm -rf node_modules
	rm -rf build
	rm -rf package-lock.json
	rm -rf coverage
	rm -rf .cache

# ============
# Security Lint
# ============
lint-security:
	docker run --rm \
		-v "${PWD}:/src" \
		returntocorp/semgrep \
		semgrep scan \
		--config=p/typescript \
		--config=p/security-audit \
		/src

# ============
# Deploy
# ============
deploy:
	chmod 777 .deploy/deploy.sh
	.deploy/deploy.sh

# ============
# Local Deploy
# ============
.PHONY: local-deploy
local-deploy: clear-all
	$(MAKE) set up logs

# ============
# Docker
# ============
image-builder:
	cp .deploy/docker/production/Dockerfile .
	docker build -t petstore-2 .

# ============
# Docker Compose
# ============
copy-docker-compose:
	cp -f $(DOCKER_COMPOSE_PATH) docker-compose.yml;

set:
	@if [ -z "$(shell docker network ls --filter name=$(DOCKER_NETWORK) -q)" ]; then \
			docker network create $(DOCKER_NETWORK); \
	else \
			echo "$(YEL)Network $(DOCKER_NETWORK) already exists.$(NC)"; \
	fi

up: copy-docker-compose
	$(call DOCKER_CMD, up --remove-orphans --force-recreate --build -d)

start: copy-docker-compose
	$(call DOCKER_CMD, up -d)

restart: copy-docker-compose
	$(call DOCKER_CMD, restart app.docker)

reset: copy-docker-compose
	$(call DOCKER_CMD, kill app.docker)
	$(call DOCKER_CMD, rm -f)
	$(call DOCKER_CMD, up -d)

stop: copy-docker-compose
	$(call DOCKER_CMD, stop app.docker)

stop-all: copy-docker-compose
	$(call DOCKER_CMD, stop)

logs: copy-docker-compose
	$(call DOCKER_CMD, logs -f app.docker)

logs-all: copy-docker-compose
	$(call DOCKER_CMD, logs -f)

down: copy-docker-compose
	$(call DOCKER_CMD, kill)
	$(call DOCKER_CMD, rm -f)

clear-all: down
	docker volume prune -f
	@if [ -n "$$(docker images -aq)" ]; then docker rmi -f $$(docker images -aq); fi
	docker network prune -f

restart-%: copy-docker-compose
	$(call DOCKER_CMD, restart $*)

shell: copy-docker-compose
	docker exec -it petstore-2-app sh

shell-%: copy-docker-compose
	docker exec -it $* /bin/bash

# ============
# Migrations
# ============
migrate-create-%:
	npm run typeorm migration:create src/configs/boundary/database/default/migrations/$*

migrate-up:
	npm run ts-node-dev ./node_modules/typeorm/cli.js migration:run -d ./src/configs/boundary/database/default/default-migrations.config.ts

migrate-down:
	npm run ts-node-dev ./node_modules/typeorm/cli.js migration:revert -d ./src/configs/boundary/database/default/default-migrations.config.ts

seed:
	chmod +x ./.dev/http-requests/seeds.sh
	./.dev/http-requests/seeds.sh

# ============
# Git
# ============
git-auth:
	@git config --global user.name "$(name)"
	@git config --global user.email "$(email)"

init-sync-submodules:
	@git submodule update --init --recursive

pull:
	@git submodule update --remote --merge

push:
	@git submodule foreach 'git add . && (git commit -m "auto update" || true) && git push' && git add . && git commit -m "update submodules" && git push

# ============
# Lockdown
# ============
lock:
	@echo "$(YEL)Locking files for editing...$(NC)"
	@find . -type f -not -path "./node_modules/*" -not -path "./.git/*" -not -path "./build/*" -not -path "./src/*" -not -path "./tests/*" -not -path "./.http-requests/*"  -not -name "package.json" -not -name "npm-shrinkwrap.json" -not -name ".env" -not -name ".env.example" -not -name ".env.test" -not -name "docker-compose.yml" -exec chmod -w {} +
	@echo "$(GRE)Files locked successfully.$(NC)"

unlock:
	@echo "$(YEL)Unlocking files for editing...$(NC)"
	@find . -type f -not -path "./node_modules/*" -not -path "./.git/*" -exec chmod +w {} +
	@echo "$(GRE)Files unlocked successfully.$(NC)"
