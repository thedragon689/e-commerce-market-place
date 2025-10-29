#!/bin/bash

# Database initialization script for Artistic E-commerce
# This script creates the database schema and seeds it with artistic products

echo "🎨 Initializing Artistic E-commerce Database..."

# Database configuration
DB_NAME="artistic_ecommerce"
DB_USER="postgres"
DB_HOST="localhost"
DB_PORT="5432"

# Check if PostgreSQL is running
if ! pg_isready -h $DB_HOST -p $DB_PORT -U $DB_USER > /dev/null 2>&1; then
    echo "❌ PostgreSQL is not running. Please start PostgreSQL first."
    exit 1
fi

# Create database if it doesn't exist
echo "📦 Creating database..."
createdb -h $DB_HOST -p $DB_PORT -U $DB_USER $DB_NAME 2>/dev/null || echo "Database already exists"

# Run schema creation
echo "🏗️ Creating database schema..."
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f database/schema.sql

if [ $? -eq 0 ]; then
    echo "✅ Schema created successfully"
else
    echo "❌ Error creating schema"
    exit 1
fi

# Run data seeding
echo "🌱 Seeding database with artistic products..."
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f database/seed.sql

if [ $? -eq 0 ]; then
    echo "✅ Data seeded successfully"
else
    echo "❌ Error seeding data"
    exit 1
fi

# Verify data
echo "🔍 Verifying data..."
PRODUCT_COUNT=$(psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -t -c "SELECT COUNT(*) FROM products;")
CATEGORY_COUNT=$(psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -t -c "SELECT COUNT(*) FROM categories;")
ARTIST_COUNT=$(psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -t -c "SELECT COUNT(*) FROM artists;")

echo "📊 Database Summary:"
echo "   - Products: $PRODUCT_COUNT"
echo "   - Categories: $CATEGORY_COUNT"
echo "   - Artists: $ARTIST_COUNT"

echo ""
echo "🎉 Database initialization completed successfully!"
echo "🚀 You can now start the application with: npm run dev"
echo ""
echo "📋 Available products:"
echo "   001 - Vaso Raku 'Nebbia' (€45.00)"
echo "   002 - Quadro 'Sussurri d'Inchiostro' (€120.00)"
echo "   003 - Bracciale in lino e rame (€28.00)"
echo "   004 - Ciotola 'Terra di Siena' (€32.00) - Esaurito"
echo "   005 - Mobiletto intagliato 'Radici' (€250.00)"
echo ""
echo "👥 Artists:"
echo "   - Atelier TerraViva (Firenze)"
echo "   - Studio Inkspire (Milano)"
echo "   - Officina Nomade (Bologna)"
echo "   - Ceramiche Milli (Prato)"
echo "   - Nexsite Design Lab (Prato)"
