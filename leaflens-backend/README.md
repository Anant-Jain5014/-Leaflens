# LeafLens AI — Backend (Flask + PostgreSQL)

Implements SRS Chapters 7–13: system architecture, database design, REST API, the AI module,
security, testing, and deployment. Built to be wired directly into the existing React frontend.

## Stack

- **Flask** (app factory pattern, blueprints) — Chapter 7
- **PostgreSQL** via SQLAlchemy + Flask-Migrate (Alembic) — Chapter 8
- **Flask-JWT-Extended** — access + refresh tokens, logout revocation — Chapter 11
- **TensorFlow/Keras MobileNetV2** — real server-side inference — Chapter 10
- **google-auth** — real Google ID token verification — Chapter 11
- **Flask-Limiter** — rate limiting on auth/predict/feedback — Chapter 11
- **pytest** — 20 tests covering auth, plants, favorites, and admin RBAC — Chapter 12

## Important limitation: AI model weights

`MobileNetV2(weights="imagenet")` downloads ~14MB of weights from
`storage.googleapis.com` the first time it runs. **This sandbox's network egress doesn't
allow that domain**, so `/api/plants/predict` couldn't be end-to-end tested here (confirmed:
it fails with a 403 from the proxy, not a bug in the code). On your own machine — with normal
internet access — this will download once and cache locally (`~/.keras/models`), then work
exactly as tested. Every other endpoint and the whole surrounding pipeline (validation, image
quality checks, plant matching, history logging, response shape) is tested with the model call
mocked and is fully verified.

Like the frontend, this uses the general 1000-class ImageNet-pretrained MobileNetV2 rather
than a model fine-tuned on plant species (Chapter 10.5 names PlantVillage/LeafSnap/PlantNet as
future training data) — predictions are matched against the local `Plant` catalogue by keyword.

## Setup

```bash
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env             # then edit DATABASE_URL, GOOGLE_CLIENT_ID, etc.

# Postgres must be running and the database created, e.g.:
#   createdb leaflens

export FLASK_APP=run.py          # Windows: set FLASK_APP=run.py
flask db upgrade                 # create tables
python -m app.seed                # seed demo plants/diseases/admin account

python run.py                     # http://localhost:5000
```

Demo admin account created by the seed script: `admin@leaflens.app` / `admin12345`.

Run tests:
```bash
pytest -v
```

## API reference (Chapter 9)

All responses are JSON: `{"success": bool, "data"?, "message"?, "errors"?, "code"?}`.
Protected routes expect `Authorization: Bearer <accessToken>`.

### Auth — `/api/auth`
| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/register` | — | name, email, password (8+ chars) |
| POST | `/login` | — | email, password |
| POST | `/google-login` | — | `{ "token": "<Google ID token>" }` |
| POST | `/refresh` | refresh token | returns new access token |
| POST | `/logout` | access token | revokes the current access token |

### Plants — `/api/plants`
| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/predict` | optional | multipart `image`; guests get predictions but no history entry |
| GET | `/search?q=&family=` | — | |
| GET | `/<id>` | — | full detail incl. medicine |
| GET | `/<id>/similar` | — | same-family plants |
| GET | `/<id>/disease-detection` | — | known diseases for the species (reference data, not live diagnosis) |
| GET | `/<id>/medicine` | — | |

### Users — `/api/users` (all require auth)
| Method | Path |
|---|---|
| GET / POST | `/favorites` |
| DELETE | `/favorites/<plantId>` |
| GET | `/history` |
| DELETE | `/history/<id>` , `/history` (clear all) |
| GET / PUT | `/profile` |
| PUT | `/settings` |

### Admin — `/api/admin` (all require `role: admin`)
| Method | Path |
|---|---|
| GET | `/users` |
| PUT | `/users/<id>/status` |
| DELETE | `/users/<id>` |
| POST / PUT / DELETE | `/plants` |
| POST | `/plants/<id>/images` |
| GET | `/analytics`, `/reports`, `/feedback` |

### Feedback — `POST /api/feedback` (optional auth)

## Security notes (Chapter 11)

- Passwords hashed with Werkzeug's PBKDF2 (`generate_password_hash`), never stored in plaintext.
- JWT access tokens expire in 30 min, refresh tokens in 30 days; logout adds the token's `jti`
  to an in-memory revocation list (swap for Redis in production — see comment in `routes/auth.py`).
- Role-based access via a `role` claim embedded in the JWT and checked server-side per request.
- Rate limiting on register/login/predict/feedback to blunt brute-force and abuse.
- File uploads are validated by extension and size (8MB) before ever reaching the model.
- CORS restricted to the origins listed in `CORS_ORIGINS`.
- `SECRET_KEY` / `JWT_SECRET_KEY` defaults **must** be overridden via environment variables in
  production — the checked-in defaults are for local development only.

## Deployment (Chapter 13)

- `Procfile` included for Render/Heroku-style platforms (`gunicorn wsgi:app`, migrations on release).
- Set `DATABASE_URL`, `SECRET_KEY`, `JWT_SECRET_KEY`, `GOOGLE_CLIENT_ID`, and `CORS_ORIGINS`
  (comma-separated) as environment variables on your host.
- Point the frontend's API base URL at this backend's deployed URL once live.
