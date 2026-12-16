# ShopGenie — AI-Powered Full-Stack E-Commerce Platform

**Live Demo:** [https://shop-genie-ecommerce-website.vercel.app/](https://shop-genie-ecommerce-website.vercel.app/)  
**Backend API:** [https://shopgenie-ecommerce-website.onrender.com](https://shopgenie-ecommerce-website.onrender.com)

ShopGenie is a full-stack MERN e-commerce platform featuring multi-brand storefronts, an interactive **Shop Genie AI** shopping assistant (powered by Google Gemini, SSE streaming, Hindi & English voice/text support, and visual image search), advanced multi-collection product search, Google OAuth 2.0 + JWT authentication, Cash on Delivery (COD) checkout, and automated order confirmation emails via EmailJS.

---

## Key Features

- **AI Shopping Copilot (`Shop Genie AI`):**
  - Powered by **Google Gemini (`gemini-2.5-flash`)** with function calling (`search_products`, `compare_products`, `get_product_details`, `add_to_cart`, `build_bundle`, `get_user_orders`, `track_order`).
  - Bilingual **English & Hindi/Hinglish** text and voice (STT + TTS) support.
  - Real-time **SSE streaming** responses, side-by-side product comparison tables, *Complete the Look* bundles, visual image search (`/api/ai/vision`), conversation memory, and AI analytics.
- **Smart Multi-Brand Search & Autocomplete:**
  - Unified search across all MongoDB brand collections (`nike`, `adidas`, `puma`, `zara`, `hm`, `levis`, `samsung`, `sony`).
  - Multi-word matching, synonym expansion, fuzzy typo tolerance, price extraction (`under 3000`, `3000 के नीचे`), autocomplete suggestions, and search logging.
- **Brand Storefronts, Categories & Deals:**
  - Dedicated brand store pages with dynamic pagination, gender/price/size/rating/discount filters, and brand-specific image framing.
  - GSAP-animated welcome intro, Deals page, and Categories discovery page.
  - 5-angle interactive Quick View modal, Wishlist, and persistent Cart synced with MongoDB.
- **Authentication & Security:**
  - **Email & Password** signup/login (`bcryptjs` with 12 salt rounds, JWT + HttpOnly cookies) and **Google OAuth 2.0** (`passport-google-oauth20` & `google-auth-library`).
  - Login history & IST (`Asia/Kolkata`) event timestamps persisted in MongoDB.
- **Cash on Delivery (COD) Checkout & EmailJS:**
  - Authenticated checkout guard (preserves guest cart and redirects to login).
  - Indian **PIN Code Auto-Fill** via India Post API (`api.postalpincode.in`).
  - Saves COD orders (`paymentMethod: "COD"`, `paymentStatus: "Pending"`) to MongoDB and sends order confirmation emails to the logged-in user's email via **EmailJS**.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite 8, Lucide React, GSAP, Locomotive Scroll, EmailJS (`@emailjs/browser`) |
| **Backend** | Node.js, Express 4, Passport.js (`passport-google-oauth20`), JWT (`jsonwebtoken`), `bcryptjs` |
| **Database** | MongoDB Atlas & Mongoose 8 |
| **AI & APIs** | Google Gemini API (`gemini-2.5-flash`, `text-embedding-004`), Web Speech API, India Post PIN API |
| **Deployment** | Frontend on **Vercel**, Backend on **Render**, Database on **MongoDB Atlas** |

---

## Project Structure

```text
ShopGenie/
├── .gitignore
├── render.yaml                  # Render backend deployment config
├── ShopGenie/                   # React + Vite frontend
│   ├── public/images/           # Brand spotlight & campaign assets
│   ├── src/
│   │   ├── Components/          # Navbar, NewHomePage, CategoryPage, BrandStorePage,
│   │   │                        # DealsPage, SearchResultsPage, AICopilotModal,
│   │   │                        # ProductDetailModal, CartDrawer, CheckoutModal, AuthModal
│   │   ├── data/                # Brand metadata & fallback catalogs
│   │   ├── utils/sendOrderEmail.js
│   │   └── App.jsx
│   ├── .env.example
│   ├── vercel.json              # Vercel SPA + /api & /auth proxy rewrites
│   └── package.json
└── server/                      # Express + MongoDB backend
    ├── config/                  # db.js, passport.js
    ├── controllers/             # authController.js, emailOtpController.js
    ├── middleware/              # authMiddleware.js
    ├── models/                  # User, Order, Conversation, UserPreference, AiAnalytics, SearchLog
    ├── routes/                  # authRoutes, productRoutes, aiRoutes, searchRoutes, orderRoutes, userStateRoutes
    ├── services/                # aiAgentService, productSearchService, personalizationService, embeddingService
    ├── utils/                   # timeUtils.js (IST timestamps)
    ├── .env.example
    ├── server.js
    └── package.json
```

---

## Local Setup

### 1. Clone the Repository
```bash
git clone https://github.com/codewithaman23/ShopGenie-Ecommerce-Website.git
cd ShopGenie-Ecommerce-Website
```

### 2. Configure Environment Variables
- **Backend (`server/.env`):** Copy `server/.env.example` to `server/.env` and fill in:
  - `MONGO_URI` (your MongoDB Atlas or local `mongodb://127.0.0.1:27017/shopgenie` URI)
  - `JWT_SECRET`
  - `GEMINI_API_KEY`
  - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`
  - `CLIENT_URL` (`http://localhost:5173`)
- **Frontend (`ShopGenie/.env`):** Copy `ShopGenie/.env.example` to `ShopGenie/.env` and fill in:
  - `VITE_EMAILJS_SERVICE_ID`
  - `VITE_EMAILJS_TEMPLATE_ID`
  - `VITE_EMAILJS_PUBLIC_KEY`

### 3. Install & Run
```bash
# Terminal 1 — Backend (port 5000)
cd server
npm install
npm start

# Terminal 2 — Frontend (port 5173)
cd ShopGenie
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.
