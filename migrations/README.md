Apply migrations to your Postgres database using psql.

Example:

  export DATABASE_URL="postgres://postgres:password@localhost:5432/kag_tiles_db"
  psql "$DATABASE_URL" -f migrations/001_init.sql
  psql "$DATABASE_URL" -f migrations/002_seeds.sql

Note: The migrations use gen_random_uuid() which requires extension pgcrypto. The SQL file creates the extension.
