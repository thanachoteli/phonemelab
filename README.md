# PhonemeLab

A full-stack web app that converts Thai words into phoneme sequences using a grapheme-to-phoneme (G2P) model I trained from scratch in PyTorch.

**Live demo:** https://phonemelab.thanachoteli-2006.workers.dev
**API docs:** https://phonemelab.onrender.com/docs

> The backend runs on a free tier and sleeps when idle, so the first request after a pause can take up to a minute.

## Features

- Convert a Thai word into its phoneme sequence (onset, vowel + tone, coda)
- One-click copy of the result
- User registration and login with JWT authentication
- Passwords hashed with argon2, never stored in plain text
- PostgreSQL database with versioned migrations (Alembic)

## How it works

```
React (Cloudflare)  ──fetch/JSON──►  FastAPI (Render)  ──►  PyTorch G2P model (in memory)
                                          │
                                          ▼
                                   PostgreSQL (Render)
```

### The model

A sequence-to-sequence network trained on Thai word → phoneme pairs:

- **Encoder:** character embeddings + a 2-layer bidirectional LSTM
- **Attention:** Bahdanau (additive) attention over the encoder outputs
- **Decoder:** LSTM that predicts one phoneme token at a time (greedy decoding)

| Metric | Result |
|---|---|
| Training data | 50,625 words |
| Word accuracy (test set) | 82.30% |
| Phoneme error rate (PER) | 4.86% |

<!-- Fill these in from your notebook's final results. Only include numbers you measured. -->

Example output format: `k-o1-k^|m-aa3-j^|` (syllables separated by `|`, components joined by `-`).

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS, React Router |
| Backend | Python, FastAPI, Pydantic |
| ML | PyTorch (CPU inference) |
| Database | PostgreSQL, SQLAlchemy 2.0, Alembic |
| Auth | argon2 (pwdlib), JWT (PyJWT) |
| Hosting | Cloudflare (frontend), Render (API + database) |

## API

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/convert` | No | Convert text to phonemes |
| POST | `/api/auth/register` | No | Create an account |
| POST | `/api/auth/login` | No | Log in, returns a JWT |
| GET | `/api/auth/me` | Bearer token | Get the current user |
| GET | `/api/health/db` | No | Database health check |

Interactive docs are available at `/docs` when the server is running.

## Project structure

```
phonemelab/
├── my-react-app/            # React frontend
│   └── src/
│       ├── api.ts           # fetch helper, attaches the auth token
│       ├── AuthContext.tsx  # current user + login/logout
│       ├── components/      # Navbar, ProtectedRoute
│       └── pages/           # Home, Login, Register
└── backend/
    ├── main.py              # app setup, CORS, /api/convert, model loading
    ├── model.py             # encoder, attention, decoder
    ├── auth_routes.py       # register, login, /me
    ├── security.py          # password hashing, JWT helpers
    ├── schemas.py           # request/response validation
    ├── models.py            # SQLAlchemy tables
    ├── database.py          # engine and session
    ├── config.py            # settings from environment variables
    ├── migrations/          # Alembic migrations
    └── g2p_model.pt         # trained checkpoint
```

## Run it locally

### Prerequisites

Python 3.11+, Node.js 20+, Docker

### 1. Database

```bash
docker run --name phonemelab-db -e POSTGRES_PASSWORD=devpass \
  -e POSTGRES_DB=phonemelab -p 5432:5432 -d postgres:16
```

### 2. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Create `backend/.env`:

```
DATABASE_URL=postgresql+psycopg://postgres:devpass@localhost:5432/phonemelab
SECRET_KEY=<generate with: python -c "import secrets; print(secrets.token_hex(32))">
```

Place the trained checkpoint at `backend/g2p_model.pt`, then:

```bash
alembic upgrade head              # create the tables
uvicorn main:app --reload --port 8000
```

### 3. Frontend

```bash
cd my-react-app
npm install
npm run dev
```

Open http://localhost:5173. In development the frontend calls `http://localhost:8000` automatically.

## Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `DATABASE_URL` | backend | SQLAlchemy connection string (`postgresql+psycopg://...`) |
| `SECRET_KEY` | backend | Signs JWTs. Keep private, use a different value in production |
| `VITE_API_URL` | frontend (build time) | Backend URL for production builds |

## Deployment

- **Frontend:** built with `npm run build` and served by Cloudflare. `VITE_API_URL` is baked in at build time.
- **Backend:** FastAPI on Render with `uvicorn main:app --host 0.0.0.0 --port $PORT`, using a Render PostgreSQL instance.
- **Migrations:** run `alembic upgrade head` against the production database after any schema change.
- **CORS:** the deployed frontend origin is allow-listed in `main.py`.

## Design decisions

- **Model loaded once at startup**, not per request, so inference stays fast.
- **Same error for wrong password and unknown email**, to avoid revealing which emails are registered.
- **JWT in the `Authorization` header**, because the frontend and backend are on different domains. The token is kept in `localStorage`, which is simple but exposed if the site ever has an XSS bug. An `httpOnly` cookie on a shared domain would be safer.
- **Alembic migrations** so every environment can be brought to the same schema.

## Known limitations

- The model was trained on single words, so full sentences are not supported well.
- Characters outside the training vocabulary are treated as unknown.
- Greedy decoding only; beam search could improve accuracy.
- Free-tier hosting means slow cold starts.

## Roadmap

- [ ] Save conversion history per user (`GET /api/history`, `DELETE /api/history/{id}`)
- [ ] Backend tests (pytest) and frontend tests (Vitest, React Testing Library)
- [ ] CI with GitHub Actions
- [ ] Rate limiting on login and register
- [ ] Beam search decoding