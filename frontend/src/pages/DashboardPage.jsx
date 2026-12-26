import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  BookOpen,
  GraduationCap,
  CheckCircle2,
  CalendarDays,
  Users,
  UserCheck,
  BookMarked,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import PortalHeader from '../components/layout/PortalHeader.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Alert from '../components/ui/Alert.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { adminService } from '../services/api.js';

const ROLE_META = {
  Admin: {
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
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';

  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(isAdmin);
  const [statsError, setStatsError] = useState('');

  useEffect(() => {
    if (!isAdmin) return;

    let isMounted = true;
    const fetchStats = async () => {
      setStatsLoading(true);
      setStatsError('');
      try {
        const data = await adminService.getStats();
        if (isMounted) setStats(data.stats);
      } catch (error) {
        if (isMounted) {
          setStatsError(
            error.response?.data?.message || 'Unable to load institutional statistics.'
          );
        }
      } finally {
        if (isMounted) setStatsLoading(false);
      }
    };

    fetchStats();
    return () => {
      isMounted = false;
    };
  }, [isAdmin]);

  const meta = ROLE_META[user?.role] || ROLE_META.Student;

  const statCards = [
    {
      label: 'Total Students',
      value: stats?.totalStudents ?? 0,
      icon: Users,
      accent: 'bg-[#C76D4E]/12 text-[#C76D4E]',
    },
    {
      label: 'Active Students',
      value: stats?.activeStudents ?? 0,
      icon: UserCheck,
      accent: 'bg-[#89977A]/18 text-[#49553E]',
    },
    {
      label: 'Total Teachers',
      value: stats?.totalTeachers ?? 0,
      icon: BookOpen,
      accent: 'bg-[#D5AD61]/22 text-[#7A5B1F]',
    },
    {
      label: 'Total Courses',
      value: stats?.totalCourses ?? 0,
      icon: BookMarked,
      accent: 'bg-[#34372F]/10 text-[#34372F]',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F4ED] text-[#252622]">
      <PortalHeader />

      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#89977A]">
              {meta.heading}
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">
              Welcome, {user?.fullName}
            </h1>
            <p className="mt-2 text-sm text-[#6E6E66]">{meta.summary}</p>
          </div>

          {isAdmin && (
            <Link to="/admin/students">
              <Button variant="primary" size="md">
                Manage Students
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          )}
        </div>

        {isAdmin && (
          <section className="mb-8" aria-label="Institutional Statistics">
            {statsError && <Alert variant="error" message={statsError} className="mb-6" />}

            {statsLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[1, 2, 3, 4].map((item) => (
                  <Card key={item} padding="p-6">
                    <div className="flex items-center gap-3 text-[#6E6E66] text-sm">
                      <Loader2 className="h-4 w-4 animate-spin text-[#C76D4E]" />
                      <span>Loading metric...</span>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {statCards.map(({ label, value, icon: Icon, accent }) => (
                  <Card key={label} padding="p-6">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#6E6E66]">
                        {label}
                      </span>
                      <div
                        className={`h-9 w-9 rounded-xl flex items-center justify-center ${accent}`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                    </div>
                    <p className="mt-3 text-3xl font-bold font-[Manrope] text-[#252622]">
                      {value}
                    </p>
                  </Card>
                ))}
              </div>
            )}
          </section>
        )}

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
                <dd className="font-medium">{user?.role === 'Teacher' ? 'Faculty' : user?.role}</dd>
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
