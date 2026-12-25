import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Shield, BookOpen, GraduationCap, CheckCircle2 } from 'lucide-react';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const ROLE_META = {
  Admin: {
    badge: 'bg-[#C76D4E]/12 text-[#9B492E]',
    icon: Shield,
    heading: 'Administrator Workspace',
    summary: 'Institution-wide governance, user provisioning, and academic configuration.',
  },
  Teacher: {
    badge: 'bg-[#89977A]/18 text-[#49553E]',
    icon: BookOpen,
    heading: 'Faculty Workspace',
    summary: 'Manage assigned courses, attendance records, and student evaluations.',
  },
  Student: {
    badge: 'bg-[#D5AD61]/22 text-[#7A5B1F]',
    icon: GraduationCap,
    heading: 'Student Workspace',
    summary: 'View enrolled courses, academic progress, and upcoming schedules.',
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
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-lg bg-[#C76D4E] text-[#FFFDF7] flex items-center justify-center font-bold font-[Manrope]">
              E
            </span>
            <span className="text-lg font-bold font-[Manrope] tracking-tight">
              EduNexa
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${meta.badge}`}>
              <RoleIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {user?.role}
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
            <h2 className="text-base font-semibold">Account Profile</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-[#E5E0D5]">
                <dt className="text-[#6E6E66]">Full Name</dt>
                <dd className="font-medium">{user?.fullName}</dd>
              </div>
              <div className="flex justify-between py-2 border-b border-[#E5E0D5]">
                <dt className="text-[#6E6E66]">Email</dt>
                <dd className="font-medium">{user?.email}</dd>
              </div>
              <div className="flex justify-between py-2 border-b border-[#E5E0D5]">
                <dt className="text-[#6E6E66]">Role</dt>
                <dd className="font-medium">{user?.role}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-[#6E6E66]">Status</dt>
                <dd className="inline-flex items-center gap-1.5 font-medium text-[#49553E] capitalize">
                  <CheckCircle2 className="h-4 w-4 text-[#89977A]" aria-hidden="true" />
                  {user?.status}
                </dd>
              </div>
            </dl>
          </Card>

          <Card>
            <h2 className="text-base font-semibold">Day 1 Foundation Ready</h2>
            <p className="mt-2 text-sm text-[#6E6E66] leading-relaxed">
              Authentication, HTTP-only JWT session management, and role-based
              route guards are active. Role-specific modules will be built on top
              of this workspace in upcoming milestones.
            </p>
          </Card>
        </div>
      </main>
    </div>
  );
}
