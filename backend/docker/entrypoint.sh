#!/bin/sh
set -e
cd /var/www/html

# APP_KEY: kalau tidak diisi di .env, buat sekali & simpan di volume storage
if [ -z "$APP_KEY" ]; then
  KEYFILE=storage/app/.app_key
  [ -f "$KEYFILE" ] || php artisan key:generate --show > "$KEYFILE"
  export APP_KEY="$(cat $KEYFILE)"
fi

mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views storage/logs
chown -R www-data:www-data storage bootstrap/cache

echo "Menunggu database..."
until php -r 'try{new PDO("mysql:host=".getenv("DB_HOST").";port=".(getenv("DB_PORT")?:3306),getenv("DB_USERNAME"),getenv("DB_PASSWORD"));}catch(Exception $e){exit(1);}'; do sleep 2; done

php artisan migrate --force

# Seed data awal hanya sekali (role, admin, kategori, produk)
if [ ! -f storage/app/.seeded ]; then
  php artisan db:seed --force && touch storage/app/.seeded
fi

php artisan config:cache
php artisan route:cache
php artisan view:cache

exec "$@"
