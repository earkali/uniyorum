# Uniyorum

Uniyorum is a serverless university and department review platform built for students in Turkey to browse institutions, compare programs, and share reviews.

> Note: This project is archived and no longer actively maintained. The original production deployment (`uniyorum.org`) and Firebase backend are offline; the repository is public for portfolio purposes.

## Tech Stack

- **Frontend:** React 18, Vite 5, React Router, Tailwind CSS, Framer Motion
- **Backend & Hosting:** Firebase (Authentication, Cloud Firestore, Firebase Storage, Firebase Hosting)

## Architecture & Features

- Client-side SPA backed directly by Firebase services, with read/write permissions enforced via `firestore.rules`.
- Search across universities, undergraduate departments (`departments`), associate degree programs (`associatePrograms`), and user profiles (`@username`).
- Email/password and Google OAuth authentication, email verification checks before posting reviews, and username selection on first Google login.
- Moderated review workflow where submitted university and department reviews start in `PENDING` status until approved or rejected.
- Role-based admin panel (`/admin`) for review moderation, university and department management, blog posts, and form submissions (contact, feedback, bug reports).
- Client-side input sanitization (`frontend/src/utils/sanitize.js`) and in-memory rate limiting (`frontend/src/utils/rateLimit.js`).

## Local Setup

Requires Node.js 18+ and a Firebase project with Authentication (Email/Password and Google providers) and Cloud Firestore enabled.

1. Install frontend dependencies:

```bash
cd frontend
npm install
```

2. Create your local environment file from the example template and fill in your Firebase web app config:

```bash
cp .env.example .env
```

3. (Optional) Update `.firebaserc` with your Firebase project ID and deploy the security rules:

```bash
firebase deploy --only firestore:rules
```

4. Start the development server:

```bash
npm run dev
```

The dev server starts on `http://localhost:3000`.

To build for production:

```bash
npm run build
```

## Environment Variables

Configured in `frontend/.env` (see `frontend/.env.example`):

| Variable | Description |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | Firebase web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase Auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase Storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID |
| `VITE_FIREBASE_APP_ID` | Firebase web app ID |
| `VITE_APP_URL` | Optional base URL used for password reset redirects (defaults to `window.location.origin`) |
