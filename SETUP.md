# DrugShield — Complete Setup Guide

## Prerequisites

| Tool | Version | Download |
|---|---|---|
| Node.js | v18+ | https://nodejs.org |
| MongoDB | v6+ | https://www.mongodb.com/try/download/community |
| Python | v3.10+ | https://python.org |
| Git | any | https://git-scm.com |

---

## Step 1 — Install Dependencies

### Backend
```bash
cd backend
npm install
```

### Frontend
```bash
cd frontend
npm install
```

### AI Engine
```bash
cd ai-engine
pip install -r requirements.txt
```

---

## Step 2 — Configure Environment

### Backend (`backend/.env`)
```
MONGO_URI=mongodb://localhost:27017/drug-detection
JWT_SECRET=change_this_to_a_long_random_string
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password
FRONTEND_URL=http://localhost:5173
AI_ENGINE_URL=http://localhost:8000
AI_ENGINE_API_KEY=internal_secret_key_2024
```

> **Gmail App Password**: Google Account → Security → 2-Step Verification → App Passwords

### Frontend (`frontend/.env`)
```
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### AI Engine (`ai-engine/.env`)
```
AI_ENGINE_API_KEY=internal_secret_key_2024
```

---

## Step 3 — Seed Database

```bash
# Make sure MongoDB is running first!
cd database

# 1. Seed 10 states + 25 police stations
node seedStates.js

# 2. Create HQ Admin account
node seedHQAdmin.js
```

**HQ Admin Credentials (change after first login!):**
- Login ID: `HQ-ADMIN-001`
- Password: `Admin@DrugShield2024`

---

## Step 4 — Train AI Model

```bash
cd ai-engine
python training/train_model.py
```

This creates `ai-engine/model/drug_classifier.joblib`.

---

## Step 5 — Start Services

### Option A: All-in-one script
```bash
# Linux / Mac
chmod +x start-all.sh
./start-all.sh

# Windows
start-all.bat
```

### Option B: Separate terminals

**Terminal 1 — Backend:**
```bash
cd backend && npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd frontend && npm run dev
```

**Terminal 3 — AI Engine:**
```bash
cd ai-engine && uvicorn api:app --reload --port 8000
```

---

## Step 6 — Access the System

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:5000/api/health |
| AI Engine Docs | http://localhost:8000/docs |

---

## User Flows

### HQ Admin Flow
1. Login with `HQ-ADMIN-001` / `Admin@DrugShield2024`
2. Go to **Stations** tab → review pending registrations
3. Click **Approve** → credentials auto-emailed to station
4. Monitor **HQ Dashboard** for state-wise alerts
5. Use **Analytics** for trend analysis

### Station Registration Flow
1. Go to `/register` (public page)
2. Select State → select Police Station from dropdown
3. Fill officer details and submit
4. HQ calls the station to verify
5. On approval, login credentials arrive via email

### Station Admin Flow
1. Login with credentials received via email
2. **Change password** immediately
3. Monitor **Alerts** tab for real-time drug activity
4. Investigate suspects in **Suspects** tab
5. Block/flag suspects, add investigation notes
6. Generate **Reports** for official documentation

---

## API Reference

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/auth/register-station` | Submit station registration |
| POST | `/api/auth/change-password` | Change password |

### Alerts
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/alerts` | List alerts (filtered) |
| GET | `/api/alerts/:id` | Alert detail |
| PATCH | `/api/alerts/:id/acknowledge` | Acknowledge |
| PATCH | `/api/alerts/:id/resolve` | Resolve |

### Suspects
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/suspects` | List suspects |
| GET | `/api/suspects/:id` | Suspect detail |
| GET | `/api/suspects/:id/network` | Network graph data |
| POST | `/api/suspects/:id/block` | Block suspect |
| POST | `/api/suspects/:id/flag` | Flag suspect |
| POST | `/api/suspects/analyze` | Analyze text via AI |

### HQ (Admin only)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/hq/dashboard` | HQ overview |
| GET | `/api/hq/stations/pending` | Pending registrations |
| POST | `/api/hq/stations/:id/approve` | Approve + send credentials |
| POST | `/api/hq/stations/:id/reject` | Reject registration |

### AI Engine
| Method | Endpoint | Description |
|---|---|---|
| POST | `/analyze` | Analyze single message |
| POST | `/batch-analyze` | Analyze multiple messages |
| POST | `/risk-score` | Compute suspect risk score |

---

## Folder Structure

```
drug-detection-system/
├── backend/
│   ├── config/          # DB connection
│   ├── controllers/     # Route handlers
│   ├── middleware/       # Auth, error, validation
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Express routers
│   ├── services/        # Business logic (AI, email, socket, monitor)
│   ├── utils/           # Logger, helpers
│   └── server.js        # Entry point
│
├── frontend/
│   └── src/
│       ├── components/  # Reusable UI (charts, modals, common)
│       ├── context/     # Auth + Socket contexts
│       ├── hooks/       # Custom React hooks
│       ├── pages/       # Route pages
│       └── services/    # API + Socket client
│
├── ai-engine/
│   ├── detector.py      # NLP detection engine
│   ├── api.py           # FastAPI REST interface
│   ├── dataset/         # Training data CSVs
│   ├── model/           # Saved ML model (after training)
│   └── training/        # Training scripts
│
├── database/
│   ├── seedStates.js    # 10 states + 25 stations
│   └── seedHQAdmin.js   # HQ admin account
│
├── start-all.sh         # Linux/Mac startup
└── start-all.bat        # Windows startup
```

---

## Troubleshooting

**MongoDB not connecting:**
```bash
sudo systemctl start mongod    # Linux
brew services start mongodb-community  # Mac
```

**AI Engine offline:** The backend has a fallback keyword detector. The system works without the AI engine but with lower accuracy.

**Email not sending:** Use Gmail App Password (not regular password). Enable 2FA on Gmail first.

**Port conflicts:**
```bash
# Kill processes on ports
lsof -ti:5000 | xargs kill -9
lsof -ti:5173 | xargs kill -9
lsof -ti:8000 | xargs kill -9
```
