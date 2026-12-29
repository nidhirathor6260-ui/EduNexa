# EduNexa — ABES Engineering College Student Management System

**EduNexa** is a full-stack Student Management System and Academic Portal built for **ABES Engineering College, Ghaziabad** (Affiliated to Dr. A.P.J. Abdul Kalam Technical University, Lucknow).

---

## Features by Role

### Administration (Registrar / Admin)
- **Live Institutional Dashboard**: Real-time counts of students, active enrollments, faculty, courses, and department-wise distribution.
- **Student & Faculty Management**: Full CRUD, search, multi-filter, pagination, and detailed academic profiles.
- **Course & Assignment Workflows**: Create courses, assign faculty members, and enroll students.
- **Analytics & Reporting**: Interactive Recharts visualizations (department distribution, attendance breakdown & trends, grade distribution) with **CSV** and printable **PDF** exports.
- **Notice Board**: Publish, edit, archive, and target circulars by role and department.

### Faculty (Teacher)
- **Assigned Courses**: View assigned courses and enrolled student rosters.
- **Attendance Management**: Mark daily Present / Late / Absent status with remarks and review history.
- **Assignments & Evaluation**: Publish assignments with attachments, review student submissions, and assign marks & feedback.
- **Examinations & Marks**: Schedule exams, enter student marks, and publish results.

### Student
- **Student Academic Dashboard**: Live attendance percentage, enrolled courses, pending assignments, published results, and latest campus notices.
- **Coursework & Submissions**: View instructions, download attachments, and upload assignment submissions.
- **Attendance & Results**: Course-wise attendance breakdown and published examination transcripts.
- **Profile & Global Search**: Update personal contact details, upload profile avatar, and search across permitted campus records.

---

## Technology Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, React Router DOM, Axios, Lucide React, Recharts
- **Backend**: Node.js, Express.js, Mongoose, JWT (HTTP-only cookies), bcryptjs, express-validator, Multer
- **Database**: MongoDB / MongoDB Atlas
- **Deployment**: Vercel (Frontend), Render (Backend), MongoDB Atlas (Database)

---

## Architecture

```text
EduNexa/
├── backend/
│   ├── src/
│   │   ├── config/          # MongoDB connection & health status
│   │   ├── constants/       # Shared ABES departments, courses, statuses
│   │   ├── controllers/     # MVC business logic per module
│   │   ├── middleware/      # Auth, RBAC, validation, Multer uploads, errors
│   │   ├── models/          # User, Student, Teacher, Course, Attendance, Assignment, Submission, Examination, Result, Notice
│   │   ├── routes/          # Express REST API routers
│   │   └── app.js
│   ├── server.js
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable UI, layout, route guards, modals
│   │   ├── context/         # AuthContext
│   │   ├── pages/           # Role dashboards & module pages
│   │   ├── services/        # Axios API clients
│   │   └── styles/          # ABES / EduNexa warm editorial theme
│   ├── vercel.json
│   └── .env.example
├── render.yaml
└── README.md
```

---

## Local Installation & Setup

### 1. Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

---

## Environment Variables

### Backend (`backend/.env`)
| Variable | Description | Example |
|---|---|---|
| `PORT` | Express server port | `5000` |
| `NODE_ENV` | Environment mode | `development` / `production` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/edunexa` |
| `JWT_SECRET` | Secret key for signing JWTs | `your_secure_random_secret` |
| `JWT_EXPIRES_IN` | Token expiration window | `7d` |
| `CLIENT_URL` | Allowed CORS frontend origin | `http://localhost:5173` |

### Frontend (`frontend/.env`)
| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Backend API base URL | `http://localhost:5000/api` |

---

## Key API Endpoints

- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- **Admin**: `GET /api/admin/stats`, `GET /api/admin/analytics`, `GET /api/admin/reports/:type`
- **Students**: `GET /api/students/me/dashboard`, `CRUD /api/students`
- **Teachers**: `CRUD /api/teachers`
- **Courses**: `CRUD /api/courses`, `PUT /api/courses/:id/assign-teachers`, `PUT /api/courses/:id/enroll-students`
- **Attendance**: `POST /api/attendance`, `GET /api/attendance`, `GET /api/attendance/student/:studentId`, `GET /api/attendance/course/:courseId`, `PUT /api/attendance/:id`
- **Assignments**: `CRUD /api/assignments`, `POST /api/assignments/:id/submit`, `GET /api/assignments/:id/submissions`, `PUT /api/assignments/submissions/:submissionId/evaluate`
- **Exams & Results**: `GET/POST /api/exams`, `PUT /api/exams/:id/publish`, `GET/POST /api/exams/:id/results`, `GET /api/exams/my-results`
- **Notices**: `CRUD /api/notices`
- **Profile**: `GET/PUT /api/profile`, `POST /api/profile/avatar`
- **Search**: `GET /api/search?q=...`

---

## Production Deployment

1. **MongoDB Atlas**: Create a cluster, whitelist Render IPs (or `0.0.0.0/0` for dynamic Render IPs), and copy the `MONGO_URI`.
2. **Backend (Render)**: Deploy using [render.yaml](render.yaml) with `rootDir: backend`, set `MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`, and `CLIENT_URL` (your Vercel URL).
3. **Frontend (Vercel)**: Import `frontend/` as the root directory, set `VITE_API_URL=https://<your-render-app>.onrender.com/api`, and deploy (`vercel.json` handles SPA routing).
