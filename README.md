# Syntecxhub E-Commerce Store (MERN)

Features: JWT auth (user/admin), product listing with search/filter/sort/pagination,
cart, checkout (Cash on Delivery), order history, admin dashboard (products CRUD + order status).

## Run locally
```bash
npm run setup   # install everything (once)
npm run seed    # sample products + admin user
npm run dev     # backend :5000 + frontend :5173
```
Open http://localhost:5173 — Admin: admin@example.com / admin123

## Deploy
- Database: MongoDB Atlas -> set MONGO_URI
- Backend (Render): root `backend`, build `npm install`, start `npm start`, env: MONGO_URI, JWT_SECRET
- Frontend (Vercel): root `frontend`, env `VITE_API_URL=https://<your-render-url>`
