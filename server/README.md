# Backend Setup

## Requirements
- Node.js 20.19+ or 22.12+
- PostgreSQL 14+
- npm

## Install and configure
1. Run `npm install` inside `server`.
2. Copy `.env.example` to `.env`.
3. Set `DATABASE_URL`, a unique `JWT_SECRET` (32+ random characters), and `CLIENT_URL`.
4. Configure SMTP credentials if password-reset, quiz-published, result and certificate email notifications are required.

## Database and first Admin
```bash
npx prisma db push
npx prisma generate
```
Temporarily set `ADMIN_EMAIL`, `ADMIN_PASSWORD` (12+ characters), and `ADMIN_NAME` in `.env`, then:
```bash
npm run seed
```
Remove `ADMIN_PASSWORD` after seeding. Public registration always creates Student accounts.

## Run
```bash
npm run dev
```
Health endpoint: `http://localhost:5000/`

## Tests
```bash
npm test
```
The unit tests cover single/multiple choice, fill-in, code, matching and negative-marking scoring.

## Import
Admin quiz details supports CSV, XLS and XLSX imports. Use `../templates/question-import-template.csv` as a template. Imports are limited to 500 rows and 5 MB per file.
