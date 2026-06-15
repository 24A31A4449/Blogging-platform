# Inkwell — Full-Stack Blog Platform

A complete blog platform with user authentication, post management, and a comment system.

## Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | React 18, React Router v6, Vite     |
| Backend   | Node.js, Express 4                  |
| Database  | SQLite via better-sqlite3           |
| Auth      | JWT (jsonwebtoken) + bcryptjs       |
| Validation| express-validator                   |

---

## Project Structure

```
inkwell/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js          # SQLite connection singleton
│   │   │   ├── migrate.js     # Creates tables
│   │   │   └── seed.js        # Demo data
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── postsController.js
│   │   │   ├── commentsController.js
│   │   │   └── usersController.js
│   │   ├── middleware/
│   │   │   ├── auth.js        # JWT protect / optionalAuth
│   │   │   ├── errorHandler.js
│   │   │   └── validate.js
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── posts.js
│   │   │   ├── comments.js
│   │   │   └── users.js
│   │   └── server.js          # Express app entry
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── api/client.js       # All API calls in one place
    │   ├── context/
    │   │   └── AuthContext.jsx # Global auth state + token storage
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   ├── PostCard.jsx
    │   │   └── UI.jsx          # Shared: Button, Input, Alert, Avatar...
    │   ├── pages/
    │   │   ├── Home.jsx        # Feed with search + tag filter + pagination
    │   │   ├── PostDetail.jsx  # Post + comments
    │   │   ├── WritePost.jsx   # Create / edit post
    │   │   ├── Auth.jsx        # Login + Register
    │   │   └── Profile.jsx     # Public profile + edit own
    │   ├── App.jsx             # Router + AuthProvider
    │   └── main.jsx
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## Quick Start

### 1. Backend setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment file and configure
cp .env.example .env

# Create the database schema
node src/config/migrate.js

# (Optional) Seed with demo data
node src/config/seed.js

# Start development server
npm run dev
# API running at http://localhost:4000
```

### 2. Frontend setup

```bash
cd frontend

# Install dependencies
npm install

# Start Vite dev server
npm run dev
# App running at http://localhost:5173
```

The Vite proxy forwards `/api/*` to the backend automatically — no CORS issues in dev.

---

## REST API Reference

### Auth
| Method | Endpoint         | Auth | Description         |
|--------|-----------------|------|---------------------|
| POST   | /api/auth/register | —  | Create account      |
| POST   | /api/auth/login    | —  | Sign in → JWT token |
| GET    | /api/auth/me       | ✅ | Get current user    |
| PATCH  | /api/auth/me       | ✅ | Update profile      |

### Posts
| Method | Endpoint              | Auth    | Description                      |
|--------|-----------------------|---------|----------------------------------|
| GET    | /api/posts            | —       | List posts (tag, search, page)   |
| GET    | /api/posts/tags       | —       | All unique tags                  |
| GET    | /api/posts/:slug      | —       | Single post + comments           |
| POST   | /api/posts            | ✅      | Create post                      |
| PATCH  | /api/posts/:slug      | ✅ owner| Update post                      |
| DELETE | /api/posts/:slug      | ✅ owner| Delete post                      |

### Comments
| Method | Endpoint                     | Auth      | Description     |
|--------|------------------------------|-----------|-----------------|
| POST   | /api/posts/:slug/comments    | ✅        | Add comment     |
| PATCH  | /api/comments/:id            | ✅ owner  | Edit comment    |
| DELETE | /api/comments/:id            | ✅ owner  | Delete comment  |

### Users
| Method | Endpoint            | Auth | Description            |
|--------|---------------------|------|------------------------|
| GET    | /api/users/:username | —   | Public profile + posts |

---

## Demo Accounts (after seeding)

| Email            | Password | Name       |
|------------------|----------|------------|
| alex@demo.com    | demo123  | Alex Chen  |
| priya@demo.com   | demo123  | Priya Rao  |

---

## Production Notes

- Replace `JWT_SECRET` in `.env` with a long random string (32+ chars)
- For PostgreSQL: swap `better-sqlite3` for `pg` and update query syntax
- Add `FRONTEND_URL` in `.env` to restrict CORS to your domain
- Build frontend: `cd frontend && npm run build` → serves from `dist/`
- Consider adding rate limiting (`express-rate-limit`) and Redis session store
