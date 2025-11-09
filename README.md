# PrimetradeAI — Fullstack Web App

A fullstack assignment project. It delivers a responsive dashboard with authentication and CRUD for posts (image + caption), powered by a React + Tailwind frontend and a Node.js + Express + MongoDB backend. Images are uploaded via Multer to AWS S3. The app uses JWT for auth, bcrypt for password hashing, and includes protected routes and robust error handling.

## 🚀 Project Overview
- Users can register, log in, and manage session state.
- Authenticated users can create, read, update, and delete posts with an image and caption.
- Dashboard UI features responsive design and protected routes.
- Backend exposes RESTful APIs with JWT-based authentication and authorization.
- Images are uploaded to AWS S3 via Multer; metadata stored in MongoDB.

## 🧰 Tech Stack
- Frontend: React, React Router, Axios, TailwindCSS, React-Toastify
- Backend: Node.js, Express, MongoDB, Mongoose, Multer, JSON Web Tokens (JWT), bcrypt
- Storage/Infra: AWS S3 (image upload)
- Tooling: Nodemon (dev), ESLint/Prettier (optional), Vite or CRA (React build tool)

## ⚙️ Features
- Authentication: register, login, logout, JWT-based session handling
- Protected routes: dashboard and post actions gated by auth state
- Posts CRUD: create, fetch, update, delete posts (image + caption)
- File upload: Multer middleware to AWS S3
- Validation & errors: centralized error handling with consistent responses
- Security: password hashing with bcrypt, JWT validation middleware
- UX: responsive UI, toast notifications, loading and error states

## 📂 Folder Structure
```
primetradeai/
├─ frontend/
│  ├─ src/
│  │  ├─ components/        # Reusable UI components (Navbar, PostCard, Form)
│  │  ├─ pages/             # Route pages (Login, Register, Dashboard, PostEditor)
│  │  ├─ routes/            # ProtectedRoute wrappers
│  │  ├─ services/          # Axios instance, API helpers
│  │  ├─ context/ or store/ # Auth context or state management
│  │  ├─ hooks/             # Custom hooks (useAuth, usePosts)
│  │  ├─ styles/            # Tailwind base/styles
│  │  └─ main.jsx           # App entry
│  ├─ public/
│  ├─ index.html
│  ├─ tailwind.config.js
│  ├─ postcss.config.js
│  └─ vite.config.js (or CRA equivalents)
└─ backend/
   ├─ src/
   │  ├─ config/            # DB connection, AWS SDK config
   │  ├─ controllers/       # Auth, Post controllers
   │  ├─ middleware/        # auth JWT, error handler, multer
   │  ├─ models/            # User, Post schemas
   │  ├─ routes/            # /auth, /posts
   │  ├─ utils/             # helpers (tokens, response helpers)
   │  └─ server.js          # Express app bootstrap
   ├─ package.json
   └─ .env (local only)
```

## 🔑 Environment Variables
Create `.env` files in `backend/` and `frontend/`:

Backend `.env`:
```
PORT=5000
MONGO_URI=<your_mongodb_connection_string>
JWT_SECRET=<your_jwt_secret>
JWT_EXPIRES_IN=7d

# CORS / Client
CLIENT_URL=http://localhost:5173

# AWS (S3)
AWS_ACCESS_KEY_ID=<your_access_key_id>
AWS_SECRET_ACCESS_KEY=<your_secret_access_key>
AWS_REGION=<your_region>              # e.g., us-east-1
AWS_S3_BUCKET=<your_bucket_name>
```

Frontend `.env` (Vite):
```
VITE_API_BASE_URL=http://localhost:5000/api
```

If using Create React App, use:
```
REACT_APP_API_BASE_URL=http://localhost:5000/api
```

## 🧩 API Endpoints
Base URL: `/api`

Auth
- POST `/auth/register` — Create a new user
  - Body: `{ name, email, password }`
  - Response: `{ user: { id, name, email }, token }` (or sets httpOnly cookie)
- POST `/auth/login` — Authenticate user
  - Body: `{ email, password }`
  - Response: `{ user, token }` (or sets httpOnly cookie)
- POST `/auth/logout` — Invalidate session (clears cookie if used)

Posts (protected)
- GET `/posts` — List all posts for current user or feed
- GET `/posts/:id` — Get a single post
- POST `/posts` — Create a post
  - Multipart Form Data: `image` (file), `caption` (text)
- PUT `/posts/:id` — Update caption or replace image
  - Multipart Form Data: optional `image` (file), `caption` (text)
- DELETE `/posts/:id` — Delete a post

Notes
- Auth via `Authorization: Bearer <token>` or httpOnly cookie (recommended).
- Image uploads handled by Multer, stored in AWS S3, URL saved in MongoDB.

## 🖥️ Setup & Installation
Prerequisites
- Node.js ≥ 18, npm or yarn
- MongoDB (Atlas or local)
- AWS S3 bucket + credentials

1) Clone the repository
```
git clone <repo-url> primetradeai
cd primetradeai
```

2) Backend setup
```
cd backend
cp .env.example .env   # if provided, else create .env with keys above
npm install
npm run dev            # or: npm start
```
- Server runs on `http://localhost:5000`.

3) Frontend setup
```
cd ../frontend
cp .env.example .env   # if provided, else create .env with keys above
npm install
npm run dev
```
- App runs on `http://localhost:5173` (Vite default). Make sure `CLIENT_URL` matches.

4) CORS and cookies (if using httpOnly cookies)
- In backend, set CORS to allow `CLIENT_URL` and `credentials: true`.
- In frontend Axios, set `withCredentials: true` for auth calls.

## 🧑‍💻 Usage
- Register: go to `/register`, submit name, email, password.
- Login: go to `/login`, submit credentials.
- Dashboard: after login, access `/home` (protected).
- Create post: open “New Post”, upload an image and add a caption; submit.
- Edit post: open a post detail or card menu, update caption or image.
- Delete post: use delete action on a post card or detail page.
- Logout: click logout in the navbar/profile menu.

Frontend behaviors
- ProtectedRoute redirects unauthenticated users to `/login`.
- Toasts show success/error messages for actions (React-Toastify).
- Axios instance preconfigures base URL and interceptors for auth.

## 🔐 Security
- Passwords hashed with `bcrypt` before saving to MongoDB.
- JWTs issued on login; verified by auth middleware on protected routes.
- Recommended: store JWT in httpOnly, secure cookies to mitigate XSS.
- Backend validates inputs and uses centralized error handling.
- CORS restricted to known client origin in development.

## 📈 Scalability
- Frontend: code-splitting (React.lazy), CDN for static assets, image lazy-load.
- Backend: stateless JWT enables horizontal scaling behind a load balancer; run with PM2 or containers; health checks and structured logging.
- Database: MongoDB Atlas with proper indexes on user/post fields; use TTL for session blacklists if required; consider read replicas for scale.
- Files: AWS S3 for durable storage; serve via CloudFront CDN; background processing for heavy image tasks (e.g., thumbnails) with queues.
- Observability: central logs, metrics, and alerts (e.g., CloudWatch/OpenTelemetry).


