# College Management System

MERN app for admins, faculty and students, with a focus on securing it.

Based on the MIT-licensed project by Krish Jotaniya (see LICENSE).

## Security features
- HTTPS with a local certificate
- JWT login with TOTP multi-factor authentication, rate-limited verification
- Role-based access control
- Security headers (Helmet) and a restricted CORS origin
- AES-256-GCM encryption of sensitive fields in the database
- k-anonymity script for student data (k = 5)

## Stack
React, Tailwind, Node.js, Express, MongoDB, Python

## Run locally
1. Copy `backend/.env.sample` to `backend/.env` and `frontend/.env.sample` to `frontend/.env`, then fill in your values. `FIELD_ENCRYPTION_KEY` is 32 random bytes in base64 (`openssl rand -base64 32`).
2. Create a local certificate (for example with `mkcert`) and point `TLS_CERT` and `TLS_KEY` to it.
3. Backend: `cd backend && npm install && npm run seed && npm run dev`
4. Frontend: `cd frontend && npm install && npm start`
