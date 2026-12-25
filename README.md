# ABES Engineering College — Academic Portal

Official web platform and student-faculty academic portal for **ABES Engineering College, Ghaziabad** (Affiliated to Dr. A.P.J. Abdul Kalam Technical University, Lucknow · NAAC 'A' Grade · AICTE Approved).

## Academic Portals

- **Student Portal**: Semester registration, AKTU examination schedules, attendance tracking, and academic records.
- **Faculty Portal**: Course management, class rosters, internal assessment, and student advising.
- **Administration & Registrar**: Institutional oversight, departmental administration, and academic calendar controls.

## Project Structure

```text
EduNexa/
├── frontend/          # ABES Engineering College website and portal UI
├── backend/           # Portal API and authentication services
├── .gitignore
└── README.md
```

## Local Development

### Portal API
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

### Website & Portal UI
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
