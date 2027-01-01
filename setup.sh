#!/bin/sh
set -eu
if test -e .env; then echo "Using existing .env"; exit 0; fi
umask 077
set -C
sed -e "s/^DB_ADMIN_PASSWORD=$/DB_ADMIN_PASSWORD=$(openssl rand -hex 24)/" \
-e "s/^DATABASE_PASSWORD=$/DATABASE_PASSWORD=$(openssl rand -hex 24)/" \
-e "s/^AI_PASSWORD=$/AI_PASSWORD=$(openssl rand -hex 24)/" \
-e "s|^CONTACT_KEY=$|CONTACT_KEY=$(openssl rand -base64 32)|" .env.example >.env
