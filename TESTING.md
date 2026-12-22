# Manual QA Checklist

Use a local PostgreSQL database and separate Admin/Student accounts.

## Authentication and authorization
- [ ] Register a new Student; verify the submitted role cannot create an Admin.
- [ ] Seed an Admin using `npm run seed`; log in with both roles.
- [ ] Verify a Student cannot access Admin routes or question-bank APIs.
- [ ] Deactivate a Student and verify the next authenticated request is rejected.
- [ ] Request a password reset; test the development token or configured SMTP link; verify expired/used tokens are rejected.

## Admin workflow
- [ ] Create, edit and delete categories.
- [ ] Create a quiz with duration, passing percentage and max attempts.
- [ ] Create questions from the quiz detail flow and verify they are attached to that quiz.
- [ ] Publish a quiz; verify publishing an empty quiz is rejected.
- [ ] Verify dashboard counts, average score, pass/fail totals and recent records.
- [ ] Open Admin Quiz Attempts; search students/quizzes, open individual result reviews and verify certificate downloads are limited to passed attempts.
- [ ] Verify user details include attempt history and performance.
- [ ] Verify analytics charts and global/quiz leaderboards.

## Student workflow
- [ ] Confirm only published quizzes appear.
- [ ] Search and filter quizzes by category, difficulty and duration; sort by recently added/popularity.
- [ ] Open quiz details and start an assessment.
- [ ] Select answers, navigate forward/backward and directly between questions.
- [ ] Refresh during an active attempt; verify answers and remaining time are restored.
- [ ] Attempt to save an answer after the server-side expiry; verify it is rejected.
- [ ] Submit early and allow the timer to expire; verify the attempt is submitted.
- [ ] Verify score, correct/incorrect/unanswered counts, percentage, pass/fail and time taken.
- [ ] Review selected/correct answers and explanations.
- [ ] Verify history and student dashboard performance statistics.
- [ ] Verify maximum-attempt limits are enforced; `0` means unlimited.

## Deployment checks
- [ ] Configure production `DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL` and SMTP credentials.
- [ ] Run `npx prisma db push` and `npx prisma generate`.
- [ ] Build the frontend with `npm run build` on the target platform.
- [ ] Test frontend-to-backend CORS, login, quiz submission and reset email in production.

## Advanced features
- [ ] Schedule a quiz in the future and verify students cannot start it before `startsAt`.
- [ ] Set `endsAt` in the past and verify it is hidden/unavailable to students.
- [ ] Enable question randomization and confirm the attempt question order survives refresh.
- [ ] Enable option randomization and confirm each attempt retains its option order after refresh.
- [ ] Enable negative marking; confirm a wrong answer deducts the configured fraction and skipped questions receive zero.
- [ ] Create and attempt SINGLE_CHOICE, MULTIPLE_CHOICE, TRUE_FALSE, FILL_BLANK, MATCHING, IMAGE_BASED and CODE_BASED questions.
- [ ] Pass a quiz and download the generated PDF certificate; verify a different student cannot download it.
- [ ] Configure SMTP and verify quiz-published and result/certificate emails; disable notification preferences and verify no email is sent.
- [ ] Import the supplied CSV template and an XLSX copy; verify all rows are attached to the selected quiz.
- [ ] Switch Admin and Student portals between light and dark mode; refresh and verify the preference persists.
- [ ] Check global, category-wise, weekly, monthly, highest-score, average-score and completed-quiz leaderboard filters.
