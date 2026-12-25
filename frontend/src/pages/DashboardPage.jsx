import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LogOut,
  Shield,
  BookOpen,
  GraduationCap,
  CheckCircle2,
  CalendarDays,
  ArrowLeft,
} from 'lucide-react';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const ROLE_META = {
  Admin: {
    badge: 'bg-[#C76D4E]/12 text-[#9B492E]',
    label: 'Administration',
    icon: Shield,
    heading: 'Office of the Registrar',
    summary:
      'Oversee institutional enrollment, departmental directories, and academic term schedules.',
    checklist: [
      'Fall 2026 enrollment verification is active through August 30.',
      'Departmental course catalog updates are open for review.',
      'Faculty advising assignments are synchronized for incoming cohorts.',
    ],
  },
  Teacher: {
    badge: 'bg-[#89977A]/18 text-[#49553E]',
    label: 'Faculty',
    icon: BookOpen,
    heading: 'Faculty Academic Portal',
    summary:
      'Manage your assigned courses, student rosters, attendance records, and advising hours.',
    checklist: [
      'Submit Fall 2026 course syllabi to your department chair.',
      'Review advisee registration requests prior to Orientation Week.',
      'Confirm seminar room allocations with the Registrar Office.',
    ],
  },
  Student: {
    badge: 'bg-[#D5AD61]/22 text-[#7A5B1F]',
    label: 'Student',
    icon: GraduationCap,
    heading: 'Student Academic Portal',
    summary:
      'Access your semester enrollment, academic standing, advising appointments, and campus notices.',
    checklist: [
      'Fall 2026 course registration is open through September 5.',
      'Schedule your departmental advising session before classes begin.',
      'Campus library and laboratory credentials are active for the term.',
    ],
  },
};

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const meta = ROLE_META[user?.role] || ROLE_META.Student;
  const RoleIcon = meta.icon;

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F7F4ED] text-[#252622]">
      <header className="border-b border-[#E5E0D5] bg-[#FFFDF7]">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="h-8 w-8 rounded-lg bg-[#C76D4E] text-[#FFFDF7] flex items-center justify-center font-bold font-[Manrope] text-xs">
                ABES
              </span>
              <span className="text-lg font-bold font-[Manrope] tracking-tight">
                ABES Engineering College
              </span>
            </Link>
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1 text-xs text-[#6E6E66] hover:text-[#252622] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              College Website
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline-block text-xs text-[#6E6E66] mr-1">
              Fall 2026 Term
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${meta.badge}`}
            >
              <RoleIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {meta.label}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              isLoading={isLoggingOut}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#89977A]">
            {meta.heading}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            Welcome, {user?.fullName}
          </h1>
          <p className="mt-2 text-sm text-[#6E6E66]">{meta.summary}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <h2 className="text-base font-semibold">Institutional Profile</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-[#E5E0D5]">
                <dt className="text-[#6E6E66]">Full Name</dt>
                <dd className="font-medium">{user?.fullName}</dd>
              </div>
              <div className="flex justify-between py-2 border-b border-[#E5E0D5]">
                <dt className="text-[#6E6E66]">Institutional Email</dt>
                <dd className="font-medium">{user?.email}</dd>
              </div>
              <div className="flex justify-between py-2 border-b border-[#E5E0D5]">
                <dt className="text-[#6E6E66]">Portal Role</dt>
                <dd className="font-medium">{meta.label}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-[#6E6E66]">Account Standing</dt>
                <dd className="inline-flex items-center gap-1.5 font-medium text-[#49553E] capitalize">
                  <CheckCircle2 className="h-4 w-4 text-[#89977A]" aria-hidden="true" />
                  {user?.status}
                </dd>
              </div>
            </dl>
          </Card>

          <Card>
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-[#C76D4E]" aria-hidden="true" />
              <h2 className="text-base font-semibold">Academic Term Advisories</h2>
            </div>
            <ul className="mt-4 space-y-3 text-sm text-[#6E6E66]">
              {meta.checklist.map((item) => (
                <li key={item} className="flex items-start gap-2.5 leading-relaxed">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C76D4E] mt-2 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </main>
    </div>
  );
}
