# Quiz Management & Online Assessment Platform

A full-stack role-based quiz platform built with React, Tailwind CSS, Node.js, Express and PostgreSQL/Prisma. The project follows the supplied 37-page internship specification.

## Main features

### Admin
- Admin-only account provisioning through the Prisma seed script (public registration always creates a Student).
- Dashboard statistics and recent activity.
- Student management, activation/deactivation and account administration.
- Quiz, category and question CRUD; distinct Draft, Published and Unpublished quiz states.
- Quiz question bank assignment, attempts/results review and analytics charts.
- Quiz scheduling, thumbnail URLs, question/option randomization and negative marking.
- CSV/Excel question import (up to 500 questions per upload; 5 MB file limit).
- Certificate PDF generation for passing students and SMTP email notifications.
- Global, category-wise, weekly/monthly and quiz-specific leaderboards.
- Dark mode for Admin and Student dashboards.
- Question types: single choice, multiple choice, true/false, fill in the blank, matching, image-based and code-based.

### Student
- Student registration, login and logout.
- Published quiz discovery and quiz details.
- Timed quiz attempts with question navigation and answer saving.
- Server-side scoring, pass/fail calculation and maximum-attempt enforcement.
- Result page, answer review, attempt history and performance summary.
- Password reset workflow (SMTP delivery when configured).

## Technology
- Frontend: React, Vite, Tailwind CSS, React Router, Axios, Recharts.
- Backend: Node.js, Express, JWT, bcryptjs, express-validator, Helmet and express-rate-limit.
- Database: PostgreSQL with Prisma ORM.

## Requirements
- Node.js 20.19+ or 22.12+
- npm
- PostgreSQL 14+

## Setup

### 1. Backend
```bash
cd server
npm install
copy .env.example .env
```
On macOS/Linux use `cp .env.example .env`.

Edit `server/.env`:
- `DATABASE_URL`: PostgreSQL connection string.
- `JWT_SECRET`: long random secret (at least 32 characters).
- `JWT_EXPIRES_IN`: token lifetime, e.g. `1d`.
- `CLIENT_URL`: frontend origin.
- Optional SMTP settings to deliver password-reset, quiz-published, result and certificate notifications.

Create/update database schema and generate Prisma Client:
```bash
npx prisma db push
npx prisma generate
```

Create the first administrator securely:
```bash
# Add these temporary values to server/.env:
# ADMIN_EMAIL=admin@example.com
# ADMIN_PASSWORD=use-a-long-unique-password
# ADMIN_NAME=Platform Admin
npm run seed
```
Remove the ADMIN_PASSWORD from `.env` after seeding. Do not create Admin accounts through the public registration form.

Start backend:
```bash
npm run dev
```
API health check: `http://localhost:5000/`

### 2. Frontend
```bash
cd client
npm install
copy .env.example .env
npm run dev
```
Set `VITE_API_URL` in `client/.env` to the deployed API base URL (for example `https://your-api.example.com/api`). Open the Vite URL shown in the terminal.

### 3. Production
- Set production-only secrets in the hosting provider's environment configuration.
- Use a managed PostgreSQL database and run `npx prisma db push` before starting the API. This repository uses the Prisma schema as the database source of truth; it does not ship a misleading partial migration history. Before adopting migration-based production releases, create and review a full baseline with `npx prisma migrate dev --name init` in a disposable development database.
- Set `NODE_ENV=production`, `JWT_SECRET`, `DATABASE_URL`, `CLIENT_URL`, `JWT_EXPIRES_IN`, and SMTP variables.
- Build the client with `npm run build` and deploy `client/dist`.
- Deploy the server using `npm start`.
- Never commit `.env` files, database credentials, reset tokens, or JWT secrets.

## API overview

All protected routes require `Authorization: Bearer {{token}}`.

| Area | Endpoints |
|---|---|
| Authentication | `POST /api/auth/register`, `/login`, `/logout`, `/forgot-password`, `/reset-password`; `GET /api/auth/profile` |
| Users (Admin) | `GET /api/users`, `GET /api/users/:id`, `PUT /api/users/:id`, `DELETE /api/users/:id`, `PATCH /api/users/:id/status` |
| Categories | `GET /api/categories`, `GET /api/categories/:id`; Admin: `POST`, `PUT /:id`, `DELETE /:id` |
| Quizzes | `GET /api/quizzes`, `GET /api/quizzes/:id`; Admin: `POST /api/quizzes`, `PUT /:id`, `DELETE /:id`, `PATCH /:id/publish`, `PATCH /:id/unpublish` |
| Quiz questions (Admin) | `GET/POST /api/quizzes/:quizId/questions`, `POST /api/quizzes/:quizId/questions/import`; `GET/POST /api/questions`, `GET/PUT/DELETE /api/questions/:id` |
| Quiz attempts (Student) | `POST /api/quizzes/:quizId/start`, `POST /api/quizzes/:quizId/submit`, `GET /api/attempts`, `GET /api/attempts/summary`, `GET /api/attempts/:id`; `POST /api/answers` |
| Admin reporting | `GET /api/admin/dashboard`, `/api/admin/attempts`, `/api/admin/attempts/:id`, `/api/admin/analytics` |
| Leaderboards | `GET /api/leaderboard?period=all|month|week&sort=average|highest|completed&categoryId=:id`, `GET /api/leaderboards/quiz/:quizId`; Admin: `POST /api/leaderboards/quiz/:quizId/generate` |
| Certificates | `GET /api/certificates/:attemptId/download` (owner or Admin) |


## Security notes
- Public registration cannot choose the Admin role.
- Passwords are hashed with bcryptjs.
- JWT authentication checks the current account and active status.
- Admin routes use role-based middleware.
- Student quiz responses do not include correct-answer flags or expected text/matching answers.
- The backend verifies attempt ownership, quiz membership, attempt state and expiry before saving answers.
- Score and pass/fail calculations are performed on the server.
- Quiz maximum attempts are enforced by the backend.
- Helmet security headers, CORS allow-list and API rate limiting are enabled.
- Prisma uses parameterized database queries; React renders text safely rather than injecting untrusted HTML.
- Authentication uses Authorization Bearer tokens rather than cookie-based sessions, so CSRF cookie attacks are not applicable to this auth flow; CORS and token checks still apply.
- Password reset tokens are stored as hashes and expire after 30 minutes.

## Important configuration notes
- `maxAttempts = 0` means unlimited attempts.
- SMTP is required for production password-reset delivery. In local development, the reset token is returned by the API and also logged by the server.
- The supplied Prisma schema uses PostgreSQL. The app needs a running database before API operations can work.
- The project cannot be considered production-deployed until database configuration, SMTP, environment variables, and hosting settings are supplied and tested.

## Question import format

Use `templates/question-import-template.csv` as a starting point. Required columns include `questionText`, `questionType`, `difficulty`, `marks`, `optionA` through `optionF`, and `correctAnswer`. For text-answer types, use `correctAnswerText` or `expectedAnswer`. For matching questions, use JSON `matchPairs` and `matchItems` columns in the upload. CSV, XLS and XLSX files are accepted. The admin imports a file from the quiz details page.

## Advanced quiz rules

- Scheduling: optional `startsAt` and `endsAt` timestamps determine when students can start the quiz.
- Randomization: question and option orders are saved on each attempt, so a refresh keeps that attempt's order.
- Negative marking: incorrect submitted answers deduct the configured `negativeMarks`; skipped questions receive zero.
- Certificates: passing attempts receive a unique certificate number and can download a PDF from the result page.
- Email: configure SMTP to send result/certificate emails and quiz-published notifications. Notification preferences are stored per user.
- Matching question JSON example: `matchItems = {"left":["HTML","CSS"],"right":["Markup","Styles"]}` and `matchPairs = {"HTML":"Markup","CSS":"Styles"}`.
