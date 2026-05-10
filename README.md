# ✦ Heliora — Learn Without Boundaries

<div align="center">

A **professional-grade, full-stack Learning Management System** built with modern technologies.
Empowering teachers to create immersive courses and students to learn with real-time analytics,
gamification, and cross-platform accessibility.

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18+-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![MongoDB](https://img.shields.io/badge/MongoDB-7+-47A248?logo=mongodb&logoColor=white)](https://mongodb.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

</div>

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend (Web)** | React.js, Vite, Tailwind CSS v4 |
| **Mobile App** | React Native, Expo |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB (Mongoose ODM) |
| **Authentication** | JWT (access + refresh tokens), bcrypt |
| **File Storage** | AWS S3 (presigned URLs) |
| **Real-Time** | Socket.io (WebSockets) |
| **Testing** | Jest, Supertest, Postman |
| **Logging** | Winston |
| **Deployment** | Vercel (web), Expo (mobile) |

## 🎯 Features

### For Students
- 📚 Browse and search course catalog with filters
- 🎓 One-click enrollment with progress tracking
- 🎥 Video player, PDF viewer, and exercise submissions
- 🏆 Gamification with badges and milestones
- 📊 Visual progress tracking per course

### For Teachers
- ✏️ Create courses with drag-and-drop module builder
- 📁 Upload videos, documents, and exercises via AWS S3
- 📈 Real-time student analytics dashboard
- 🔔 Push notifications for student milestones
- 📤 Export student data to CSV

### For Admins
- 👥 User management (view, edit, delete)
- ✅ Course moderation queue (approve/reject)
- 📊 Platform-wide analytics dashboard

### Platform
- 🔐 JWT authentication with refresh tokens
- 🛡️ Role-based access control
- ⚡ Real-time updates via WebSockets
- 📱 Cross-platform (web + mobile)
- ♿ WCAG 2.1 accessibility compliance
- 🔒 Rate limiting, input sanitization, and security headers

## 📦 Project Structure

```
heliora/
├── backend/              # Node.js + Express API
│   ├── src/
│   │   ├── config/       # DB, S3 configuration
│   │   ├── controllers/  # Route handlers
│   │   ├── middleware/   # Auth, validation, error handling
│   │   ├── models/       # Mongoose schemas
│   │   ├── routes/       # Express routes
│   │   ├── socket/       # Socket.io handlers
│   │   └── utils/        # Logger, email, seeders
│   ├── tests/            # Jest unit tests
│   └── server.js         # Entry point
├── web/                  # React + Vite + Tailwind
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── pages/        # Route pages
│   │   ├── context/      # Auth, Socket context
│   │   └── services/     # API client
│   └── index.html
├── mobile/               # React Native + Expo
└── docs/                 # API docs, Postman collection
```

## 🛠️ Setup Instructions

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- AWS S3 bucket (for file uploads)

### Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your configuration
npm install
npm run dev
```

### Web Frontend Setup

```bash
cd web
npm install
npm run dev
```

The web app will be available at `http://localhost:5173` with API proxied to `http://localhost:5000`.

### Environment Variables

See `backend/.env.example` for all required environment variables:
- `MONGO_URI` — MongoDB connection string
- `JWT_SECRET` / `JWT_REFRESH_SECRET` — JWT signing keys
- `AWS_*` — AWS S3 credentials
- `SMTP_*` — Email service configuration

## 📡 API Documentation

API documentation is available via Swagger UI at `/api-docs` when the backend is running.

### Key Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| GET | `/api/courses` | List courses |
| POST | `/api/courses` | Create course (teacher) |
| POST | `/api/enrollments/:courseId` | Enroll in course |
| GET | `/api/admin/analytics` | Platform analytics |

## 🚀 Deployment

### Web (Vercel)
```bash
cd web
npx vercel
```

### Backend
Deploy to any Node.js hosting (Railway, Render, AWS EC2).

## 📄 License

MIT License — built for educational purposes.

---

<div align="center">
  <strong>Built with ❤️ by Sanchit</strong>
</div>
