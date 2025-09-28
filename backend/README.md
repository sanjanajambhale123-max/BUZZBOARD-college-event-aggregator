# BUZZBOARD Backend

## Setup
1. Install dependencies: `npm install`
2. Start MongoDB service
3. Run development server: `npm run dev`

## API Endpoints
- POST /api/auth/signup - User registration
- POST /api/auth/login - User login
- GET /api/events - Get all events
- POST /api/events - Create event (auth required)
- PUT /api/events/:id - Update event (auth required)
- DELETE /api/events/:id - Delete event (auth required)