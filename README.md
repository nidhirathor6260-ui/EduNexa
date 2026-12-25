# EduNexa – Student Management System

EduNexa is a modern, full-stack MERN Student Management System designed to simplify academic administration with a calm, editorial SaaS interface.

## Overview

EduNexa provides role-based workspaces for academic institutions across three core roles:
- **Admin**: Institution-wide oversight, user management, and academic configuration.
- **Teacher**: Course management, attendance, grading, and student progress tracking.
- **Student**: Personal academic dashboard, enrollment overview, grades, and schedules.

## Tech Stack

### Frontend
- **React.js** (Vite)
- **Tailwind CSS**
- **React Router DOM**
- **Axios**
- **Lucide React**

### Backend
- **Node.js** & **Express.js**
- **MongoDB** & **Mongoose**
- **JWT** (HTTP-only cookie authentication) & **bcryptjs**
- **express-validator**

## Design System

EduNexa uses an editorial, warm neutral palette:
- **Warm Ivory**: `#F7F4ED` (Primary canvas)
- **Soft Cream**: `#FFFDF7` (Elevated cards & surfaces)
- **Deep Charcoal**: `#252622` (Primary text & high-contrast actions)
- **Dark Olive**: `#34372F` (Secondary dark surface)
- **Terracotta**: `#C76D4E` (Primary accent)
- **Sage Green**: `#89977A` (Positive & secondary accent)
- **Muted Mustard**: `#D5AD61` (Highlights & warnings)
- **Border**: `#E5E0D5` (Subtle dividers)

## Project Structure

```text
EduNexa/
├── frontend/          # React + Vite client application
├── backend/           # Node.js + Express + MongoDB REST API
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB (local instance or MongoDB Atlas)

### Setup
1. **Backend**:
   ```bash
   cd backend
   cp .env.example .env
   npm install
   npm run dev
   ```

2. **Frontend**:
   ```bash
   cd frontend
   cp .env.example .env
   npm install
   npm run dev
   ```
