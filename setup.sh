#!/bin/bash
set -e

echo "LocShare Setup Script"
echo "====================="
echo ""

# Check prerequisites
command -v node >/dev/null 2>&1 || { echo "Node.js is required but not installed. Aborting."; exit 1; }
command -v npm >/dev/null 2>&1 || { echo "npm is required but not installed. Aborting."; exit 1; }
command -v docker >/dev/null 2>&1 || { echo "Docker is required but not installed. Aborting."; exit 1; }

echo "Starting PostgreSQL with Docker..."
docker-compose up -d db
echo "Waiting for database to be ready..."
sleep 5

echo "Setting up backend..."
cd backend
cp .env.example .env
echo "Please edit backend/.env with your configuration (JWT_SECRET, MAPBOX_ACCESS_TOKEN, etc.)"
npm install
npx prisma migrate dev --name init
npx prisma generate
echo "Backend setup complete!"
cd ..

echo "Setting up web frontend..."
cd web
cp .env.example .env 2>/dev/null || echo "REACT_APP_API_URL=http://localhost:4000/api\nREACT_APP_MAPBOX_TOKEN=" > .env
npm install
echo "Web frontend setup complete!"
cd ..

echo "Setting up mobile app..."
cd mobile
npm install
echo "Mobile app setup complete!"
cd ..

echo ""
echo "Setup complete!"
echo "====================="
echo "Next steps:"
echo "1. Edit backend/.env with your settings"
echo "2. Edit web/.env with your Mapbox token"
echo "3. Run: cd backend && npm run dev"
echo "4. Run: cd web && npm start"
echo "5. Run: cd mobile && npx expo start"
echo ""
echo "For push notifications, generate VAPID keys:"
echo "  npx web-push generate-vapid-keys"
echo ""
