@echo off
echo LocShare Setup Script
echo =====================
echo.

where node >nul 2>&1
if %errorlevel% neq 0 (
    echo Node.js is required but not installed. Aborting.
    exit /b 1
)

where npm >nul 2>&1
if %errorlevel% neq 0 (
    echo npm is required but not installed. Aborting.
    exit /b 1
)

echo Starting PostgreSQL with Docker...
docker-compose up -d db
echo Waiting for database to be ready...
timeout /t 5 /nobreak >nul

echo Setting up backend...
cd backend
copy .env.example .env >nul 2>&1
echo Please edit backend\.env with your configuration
call npm install
call npx prisma migrate dev --name init
call npx prisma generate
echo Backend setup complete!
cd ..

echo Setting up web frontend...
cd web
echo REACT_APP_API_URL=http://localhost:4000/api > .env
echo REACT_APP_MAPBOX_TOKEN= >> .env
call npm install
echo Web frontend setup complete!
cd ..

echo Setting up mobile app...
cd mobile
call npm install
echo Mobile app setup complete!
cd ..

echo.
echo Setup complete!
echo =====================
echo Next steps:
echo 1. Edit backend\.env with your settings
echo 2. Edit web\.env with your Mapbox token
echo 3. Run: cd backend ^&^& npm run dev
echo 4. Run: cd web ^&^& npm start
echo 5. Run: cd mobile ^&^& npx expo start
echo.
echo For push notifications, generate VAPID keys:
echo   npx web-push generate-vapid-keys
echo.
pause
