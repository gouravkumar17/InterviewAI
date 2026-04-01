# ✦ InterviewAI — AI-Powered Interview Preparation Platform

A production-level, full-stack interview prep platform with a beautiful dim-light glossy UI, powered by Google Gemini AI.

---

## 🎨 Design Highlights
- **Theme**: Dim-light glossy dark with glass morphism
- **Fonts**: Syne (display) + DM Sans (body)
- **Animations**: Float, fade-up, pulse-glow, smooth transitions
- **Colors**: Deep navy backgrounds, violet/blue accents, gradient glows
- **UI Style**: Stripe/Linear/Notion-inspired — minimal, premium

---

## 🗂 Folder Structure

```
interview-platform/
├── backend/
│   ├── config/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── interviewController.js
│   │   ├── aiController.js
│   │   ├── adminController.js
│   │   └── leaderboardController.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Interview.js
│   │   └── Analytics.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── user.js
│   │   ├── interview.js
│   │   ├── ai.js
│   │   ├── admin.js
│   │   └── leaderboard.js
│   ├── services/
│   │   └── geminiService.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Layout.js
    │   │   ├── Loader.js
    │   │   ├── Sidebar.js
    │   │   └── Timer.js
    │   ├── context/
    │   │   └── AuthContext.js
    │   ├── pages/
    │   │   ├── Login.js
    │   │   ├── Register.js
    │   │   ├── Dashboard.js
    │   │   ├── Interview.js
    │   │   ├── ChatInterview.js
    │   │   ├── Result.js
    │   │   ├── Profile.js
    │   │   ├── History.js
    │   │   ├── Leaderboard.js
    │   │   └── Admin.js
    │   ├── styles/
    │   │   └── global.css
    │   ├── utils/
    │   │   └── api.js
    │   ├── App.js
    │   └── index.js
    └── package.json
```

---

## ⚙️ Setup Instructions

### 1. Clone / Extract the Project
```bash
cd interview-platform
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create your `.env` file:
```bash
cp .env.example .env
```

Edit `.env` and fill in:
```env
PORT=5000
MONGO_URI=mongodb+srv://USERNAME:PASSWORD@cluster.mongodb.net/interview_platform?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_key_at_least_32_chars
GEMINI_API_KEY=your_google_gemini_api_key
CLIENT_URL=http://localhost:3000
```

Start backend:
```bash
# Development
npm run dev

# Production
npm start
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
npm start
```

App runs at: **http://localhost:3000**

---

## 🔑 Getting API Keys

### MongoDB Atlas
1. Go to https://cloud.mongodb.com
2. Create free cluster
3. Get connection string → paste in MONGO_URI

### Gemini API Key
1. Go to https://aistudio.google.com/app/apikey
2. Create API key → paste in GEMINI_API_KEY

---

## 🚀 Features

| Feature | Status |
|---------|--------|
| JWT Authentication | ✅ |
| User Registration (2-step) | ✅ |
| Dashboard with Charts | ✅ |
| AI Question Generation (Gemini) | ✅ |
| Answer Evaluation (Gemini) | ✅ |
| Standard Interview Mode | ✅ |
| Chat Interview Mode | ✅ |
| Timer per Question | ✅ |
| Detailed Results Page | ✅ |
| Score Progress Charts | ✅ |
| Skill Radar Chart | ✅ |
| Interview History | ✅ |
| Leaderboard | ✅ |
| Profile Management | ✅ |
| Resume AI Analysis | ✅ |
| Skill Selection | ✅ |
| Notifications | ✅ |
| Admin Panel | ✅ |
| Streak System | ✅ |
| Responsive Design | ✅ |

---

## 📡 API Endpoints

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |

### Interview
| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/interview/start | Start interview |
| POST | /api/interview/submit-answer | Submit + evaluate answer |
| POST | /api/interview/complete | Complete interview |
| GET | /api/interview/history | Interview history |
| GET | /api/interview/:id | Get single interview |

### AI
| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/ai/generate-question | Generate questions |
| POST | /api/ai/evaluate-answer | Evaluate answer |
| POST | /api/ai/chat | Chat interview message |

### User
| Method | Route | Description |
|--------|-------|-------------|
| GET | /api/user/profile | Get profile + analytics |
| PUT | /api/user/profile | Update profile |
| POST | /api/user/analyze-resume | AI resume analysis |
| GET | /api/user/notifications | Get notifications |

### Leaderboard & Admin
| Method | Route | Description |
|--------|-------|-------------|
| GET | /api/leaderboard | Get rankings |
| GET | /api/admin/stats | Admin stats |
| GET | /api/admin/users | All users |
| DELETE | /api/admin/users/:id | Delete user |

---

## 🔐 Making a User Admin

In MongoDB Atlas, find your user document and update:
```json
{ "role": "admin" }
```

---

## 🛠 Tech Stack

**Backend**: Node.js, Express.js, MongoDB, Mongoose, JWT, bcryptjs, Multer, Google Generative AI SDK

**Frontend**: React 18, React Router v6, Axios, Recharts, react-hot-toast

**AI**: Google Gemini 1.5 Flash

**Design**: Custom CSS with glass morphism, CSS variables, Syne + DM Sans fonts

---

## 💡 Tips

- Gemini API has rate limits on free tier — add delay between calls if needed
- Use MongoDB Atlas free tier (512MB is plenty)
- The JWT token expires in 7 days
- All routes except auth are protected — token is auto-attached via Axios interceptor
- Resume analysis works with plain text — copy-paste from PDF

---

Built with ✦ by InterviewAI Platform
