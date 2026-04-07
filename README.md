# Drug Trafficking Detection & Police Monitoring System

A full-stack AI-powered real-time drug trafficking detection system with multi-level police monitoring.

## Tech Stack
- **Frontend**: React 18 + Vite + TailwindCSS
- **Backend**: Node.js + Express.js
- **Database**: MongoDB + Mongoose
- **AI Engine**: Python 3.10+ (NLP + ML)
- **Auth**: JWT + bcrypt + OTP
- **Real-time**: Socket.IO

## Quick Start

### 1. Clone & Install
```bash
# Backend
cd backend && npm install

# Frontend
cd frontend && npm install

# AI Engine
cd ai-engine && pip install -r requirements.txt
```

### 2. Environment Variables
```bash
# backend/.env
MONGO_URI=mongodb://localhost:27017/drug-detection
JWT_SECRET=your_secret_here
EMAIL_HOST=smtp.gmail.com
EMAIL_USER=your@email.com
EMAIL_PASS=yourpassword
AI_ENGINE_URL=http://localhost:8000
PORT=5000

# frontend/.env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### 3. Seed Database
```bash
cd database && node seedStates.js
```

### 4. Run All Services
```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend  
cd frontend && npm run dev

# Terminal 3 - AI Engine
cd ai-engine && uvicorn api:app --reload --port 8000
```

## System Architecture

```
┌─────────────────────────────────────────────────────┐
│                   React Frontend                     │
│  HQ Dashboard | Station Dashboard | Investigation   │
└──────────────────────┬──────────────────────────────┘
                       │ REST API + WebSocket
┌──────────────────────▼──────────────────────────────┐
│              Node.js + Express Backend               │
│    Auth | Stations | Alerts | Reports | Users       │
└──────────┬───────────────────────────┬──────────────┘
           │                           │
┌──────────▼──────────┐   ┌───────────▼──────────────┐
│      MongoDB         │   │     Python AI Engine      │
│  Users, Suspects,   │   │  NLP + ML Drug Detection  │
│  Alerts, Stations   │   │  FastAPI REST Interface   │
└─────────────────────┘   └──────────────────────────┘
```

## User Roles
1. **HQ Admin** - Full system access, approve stations, view all reports
2. **Station Admin** - Station-level dashboard, manage local alerts
3. **Investigator** - View suspects, generate reports

## Features
- Real-time drug activity detection across social platforms
- NLP-based slang and coded language detection
- Multi-level hierarchy (HQ → State → Station)
- Risk scoring system (0-100)
- Network graph of dealer/buyer connections
- Automated alert system with email notifications
- Investigation report generation
