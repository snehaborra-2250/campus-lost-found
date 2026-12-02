# Campus Compass – Campus Lost & Found Portal

A full-stack project built with HTML5, CSS3, JavaScript ES modules, Node.js, Express and MongoDB.

## Included features
- Student registration/login; bcrypt password hashing; JWT-protected API routes
- Lost/found reports with optional photo upload
- Keyword, category, campus location and listing-type filters
- Newest/oldest sorting
- Similar-report warning (title/location heuristic)
- Claim submission, duplicate-claim prevention, approval/rejection
- Student dashboard for personal reports and claims
- Admin dashboard with statistics, claim review and listing management
- 10 sample records using the seed script

## Requirements
- Node.js LTS
- MongoDB local installation or MongoDB Atlas account
- VS Code and Live Server extension
- Postman for API tests

## Setup
1. Open this folder in VS Code.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Put your MongoDB connection string in `MONGO_URI` and create a long random `JWT_SECRET`.
5. Run `npm run seed` once to create sample records and an admin account.
6. Run `npm run dev` to start the API.
7. Open `frontend/index.html` with VS Code Live Server.

Demo student: `demo.student@campus.edu` / `DemoStudent123!`
Admin email/password: use the values in your `.env` file.

## API base
`http://localhost:5000/api`

## Main endpoints
- `POST /auth/register`, `POST /auth/login`, `GET /auth/me`
- `GET /items`, `GET /items/:id`, `GET /items/mine`
- `POST /items`, `PATCH /items/:id`, `DELETE /items/:id`
- `POST /claims/:itemId`, `GET /claims/mine`, `PATCH /claims/:id/review`
- `GET /claims` (admin)
- `GET /admin/stats`, `GET /admin/items`, `PATCH /admin/items/:id/status`, `DELETE /admin/items/:id`

## Postman
Import `postman/Campus-Compass.postman_collection.json`. Login first, copy the returned JWT into the collection variable `token`, and replace `itemId` / `claimId` with actual IDs from responses.

## Deployment checklist
- Deploy backend as a Render Web Service with build `npm install` and start `npm start`.
- Add `MONGO_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` environment variables in Render.
- Deploy `frontend/` as a Static Site.
- Update the API origin in `frontend/js/api.js` and the image origin in `frontend/js/home.js` to your backend URL.
- Restrict CORS to your deployed frontend domain; use HTTPS.
- Test login, image upload, reports and claims on the deployed URL.

## Security and academic note
This is an educational starter, not a production security audit. Before public release, add strict CORS allow-listing, rate limiting, stronger upload content validation, secure token handling, request validation and audit logs. Do not commit `.env`. Understand and disclose AI assistance according to your instructor's rules. Customize the design, labels, categories and feature logic yourself for your individual assessment.
