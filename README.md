# Codelingo Backend 🧠

Node.js + Express backend for the Thinking-First AI Learning App.

## Tech Stack
- **Runtime**: Node.js + Express
- **Database**: MongoDB Atlas (Mongoose ODM)
- **AI**: OpenAI GPT-4 / GPT-3.5-turbo
- **Auth**: JWT (jsonwebtoken + bcryptjs)
- **Deployment**: Railway / Render

---

## Quick Start (Local)

```bash
# 1. Install dependencies
npm install

# 2. Set up environment variables
cp .env.example .env
# Fill in your MONGODB_URI, JWT_SECRET, OPENAI_API_KEY

# 3. Seed the database with sample problems
npm run seed

# 4. Start dev server
npm run dev
```

Server runs at `http://localhost:5000`

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login + get JWT token |
| GET | `/api/auth/me` | Get current user (requires auth) |

### Thinking Lock™ (Core Feature)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/thinking/evaluate` | AI evaluates user's approach & reasoning |

**Request body:**
```json
{
  "problemId": "...",
  "selectedApproach": "Hash Map",
  "reasoning": "I would use a hash map because..."
}
```

**Response:**
```json
{
  "score": 85,
  "passed": true,
  "feedback": "Great thinking! You correctly identified...",
  "codeEditorUnlocked": true
}
```

### Problems
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/problems` | Get problems (filter by type/topic/difficulty) |
| GET | `/api/problems/:id` | Get single problem |
| POST | `/api/problems/:id/submit` | Submit answer |
| POST | `/api/problems/generate` | AI generates new problem |

### AI Features
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ai/explain` | Get AI concept explanation |
| POST | `/api/ai/analyze-code` | AI finds bugs in user code |
| POST | `/api/ai/feedback` | AI explains why answer was wrong |
| POST | `/api/ai/learning-path` | Generate personalized path |

### Gamification
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/gamification/leaderboard` | Weekly/all-time leaderboard |
| GET | `/api/gamification/my-stats` | User's XP, streak, badges |
| POST | `/api/gamification/award-badge` | Award a skill badge |
| POST | `/api/gamification/update-league` | Check/update league status |

### Lessons
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/lessons/next` | Get AI-recommended next lesson |
| GET | `/api/lessons` | All lessons |
| GET | `/api/lessons/:id` | Single lesson with problems |
| POST | `/api/lessons/:id/complete` | Mark lesson complete, earn XP |

### User
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/user/profile` | Get user profile |
| PATCH | `/api/user/profile` | Update preferences, onboarding |
| POST | `/api/user/refill-hearts` | Refill hearts to 5 |

---

## How to Connect from Lovable Frontend

In your Lovable app, when making API calls:

```javascript
const API_URL = 'https://your-backend.railway.app'; // or localhost:5000

// Example: Login
const response = await fetch(`${API_URL}/api/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password })
});
const { token, user } = await response.json();

// Store token and use for protected routes
localStorage.setItem('token', token);

// Example: Evaluate Thinking Lock
const thinkingResponse = await fetch(`${API_URL}/api/thinking/evaluate`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  },
  body: JSON.stringify({ problemId, selectedApproach, reasoning })
});
```

---

## Deploy to Railway (Recommended for Hackathon)

1. Push your backend to a GitHub repo
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Add environment variables in Railway dashboard:
   - `MONGODB_URI` (from MongoDB Atlas)
   - `JWT_SECRET` (any random string)
   - `OPENAI_API_KEY`
   - `NODE_ENV=production`
4. Railway auto-detects Node.js and deploys!
5. Get your URL: `https://codelingo-backend-production.railway.app`

## Deploy to Render (Alternative)

1. Push to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect GitHub repo
4. Set: Build Command: `npm install`, Start Command: `node src/index.js`
5. Add environment variables
6. Deploy!

---

## MongoDB Atlas Setup

1. Go to [cloud.mongodb.com](https://cloud.mongodb.com)
2. Create free cluster (M0)
3. Create database user
4. Whitelist IP `0.0.0.0/0` (allow all, fine for hackathon)
5. Get connection string → paste in `.env`

---

## Project Structure

```
codelingo-backend/
├── src/
│   ├── index.js              # Entry point
│   ├── config/
│   │   ├── db.js             # MongoDB connection
│   │   └── openai.js         # OpenAI client
│   ├── models/
│   │   ├── User.js           # User schema
│   │   ├── Problem.js        # Problem schema (MCQ, Parsons, Debug, etc.)
│   │   ├── Lesson.js         # Lesson schema
│   │   └── Progress.js       # Progress tracking
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── thinkingController.js   # 🔑 Thinking Lock™ AI evaluation
│   │   ├── problemController.js    # Problem solving + AI generation
│   │   ├── aiController.js         # Explain, analyze code, feedback
│   │   ├── lessonController.js
│   │   └── gamificationController.js
│   ├── routes/               # Express routers
│   └── middleware/
│       └── auth.js           # JWT middleware
└── scripts/
    └── seed.js               # Sample data seeder
```

---

## AI Cost Optimization

- Uses **GPT-3.5-turbo** for: explanations, mistake feedback, learning paths (~10x cheaper)
- Uses **GPT-4** for: Thinking Lock evaluation, code analysis (needs precision)
- Rate limiting: 100 AI requests per 15 min per user
- Consider adding Redis caching for repeated AI calls (same concept explanations)

---

## Health Check

```
GET /health
→ { "status": "ok", "timestamp": "2024-..." }
```
