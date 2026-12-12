# ⚡ ElectroMart - Full Stack MERN Electronics Store

A complete, production-grade electronics e-commerce platform built with MongoDB, Express.js, React.js, and Node.js.

---

## 🚀 Features

### 👤 User Features
- **JWT Authentication** — Register, Login, Profile Management
- **Product Browsing** — Filter by Category, Brand, Price Range, Search
- **Hero Slider** — Auto-rotating with smooth animations
- **Category Section** — 8 electronics categories with icons
- **Product Details** — Images, Specs, Reviews, Rating
- **Shopping Cart** — Add/Remove/Update with localStorage persistence
- **Checkout** — 2-step process (Address + Payment)
- **COD Payment** — Cash on Delivery option
- **Mock Card Payment** — Realistic credit/debit card form with processing animation
- **Order Tracking** — Visual step-by-step tracking timeline
- **Order History** — View and cancel orders
- **Product Reviews** — Star ratings + verified purchase badge

### 🔧 Admin Features
- **Dashboard** — Revenue, Orders, Products, Users stats
- **Product CRUD** — Add, Edit, Delete products with modal form
- **Order Management** — Update order status with dropdown
- **User Management** — View and delete users
- **Seed Data** — One-click to load 12 sample electronics products

---

## 📁 Project Structure

```
electromart/
├── backend/
│   ├── models/         # User, Product, Order, Review
│   ├── routes/         # auth, products, orders, reviews, admin, categories
│   ├── middleware/      # JWT auth, admin check
│   ├── server.js       # Express app entry
│   └── .env            # Environment variables
│
└── frontend/
    ├── public/
    └── src/
        ├── components/  # Navbar, Slider, ProductCard, Footer
        ├── pages/       # All pages + admin pages
        ├── context/     # Auth + Cart context
        ├── utils/       # API helper (axios)
        └── App.js       # Routes
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB (local or MongoDB Atlas)
- npm or yarn

---

### 1️⃣ Clone & Install

```bash
# Backend
cd electromart/backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2️⃣ Configure Environment

Edit `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/electromart
JWT_SECRET=your_secret_key_here
NODE_ENV=development
```

For MongoDB Atlas:
```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/electromart
```

### 3️⃣ Start the App

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm start
```

App runs at: **http://localhost:3000**
API runs at: **http://localhost:5000**

---

### 4️⃣ Create Admin & Seed Products

1. Register a new account at `/register`
2. Manually update role in MongoDB:
```js
// In MongoDB Compass or mongo shell:
db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "admin" } })
```
3. Login as admin → Go to Dashboard → Click **"Seed Sample Products"**

Or use the demo credentials (if seeded):
- **Admin:** admin@electromart.com / admin123
- **User:** user@test.com / user123

---

## 💳 Payment Methods

### Cash on Delivery (COD)
- No setup needed
- Payment collected at delivery

### Mock Card Payment
- Test with any card number (16 digits)
- Any future expiry date
- Any 3-digit CVV
- Shows realistic 2-second processing animation

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Context API |
| Styling | CSS-in-JS with Orbitron + Exo 2 fonts |
| HTTP Client | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (JSON Web Tokens) + bcryptjs |
| Notifications | React Toastify |
| Icons | Lucide React |

---

## 📱 Responsive Design
- ✅ Desktop (1280px+)
- ✅ Tablet (768px)
- ✅ Mobile (320px+)

---

## 🎨 Design Theme
- **Aesthetic:** Futuristic dark mode with cyan accent
- **Fonts:** Orbitron (headings) + Exo 2 (body)
- **Colors:** #00D4FF (primary), #FF6B35 (secondary), #FFD700 (prices)
- **Effects:** Glow effects, gradient text, smooth animations

---

Made with ❤️ | MERN Stack | ElectroMart 2024
