# LeafLens AI — Frontend (Chapters 1–4, wired to the real backend)

React (Vite) frontend for LeafLens AI. Originally built with mock data; now fully wired to the
Flask + PostgreSQL backend (see `../leaflens-backend`) for auth, plant data, favorites, history,
recognition, and admin.

## Running against the backend

1. Start the backend first (see `leaflens-backend/README.md`) — it should be listening on
   `http://localhost:5000`.
2. Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` if the backend isn't on the default.
3. `npm install && npm run dev`.

## What's real now

Everything. Plant recognition, search, plant detail, favorites, history, auth (register/login/
logout/token refresh), profile settings, contact/feedback, and the admin dashboard all call the
real backend over REST (`src/lib/api.js`). There is no more mock/localStorage data layer for any
of this — `AuthContext` and `AppDataContext` are thin wrappers around the API client.

## Known gaps

- **Google Sign-In**: the backend can verify a real Google ID token (`/api/auth/google-login`),
  but this build doesn't include the Google Identity Services JS SDK on the frontend to obtain
  that token — the button was removed until that's wired up (needs a `GOOGLE_CLIENT_ID` and the
  `<script src="https://accounts.google.com/gsi/client">` + button render flow).
- **Recognition depends on the backend being up.** Since inference moved server-side
  (Chapter 10), the Recognize page will show a clear error if it can't reach the API — there's
  no offline/client-side fallback anymore.

## Structure

```
src/
  components/   Navbar, Footer, PlantCard, ScanUploader, SpecimenLabel, Layout,
                ProtectedRoute, Breadcrumbs, PageTransition, ScrollReveal,
                Skeleton, AnimatedCursor
  context/      ThemeContext, AuthContext (backend-backed), AppDataContext (backend-backed)
  lib/          api.js (REST client: auth header injection, token refresh, error shape)
  pages/        Home, Recognition, Search, PlantDetail, Favorites, History,
                Login, Register, Profile, Contact, Admin, NotFound
```

## Getting started

```bash
npm install
npm run dev       # local dev server (expects backend on :5000)
npm run build     # production build
npm run preview   # preview the production build
```
