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
  Clock,
  Award,
  Bell,
} from 'lucide-react';
import PortalHeader from '../components/layout/PortalHeader.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Alert from '../components/ui/Alert.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import {
  adminService,
  studentService,
  courseService,
  noticeService,
} from '../services/api.js';

const ROLE_META = {
  Admin: {
    icon: Shield,
    heading: 'Office of the Registrar',
    summary:
      'Oversee institutional enrollment, departmental directories, and academic term schedules.',
  },
  Teacher: {
    icon: BookOpen,
    heading: 'Faculty Academic Portal',
    summary:
      'Manage your assigned courses, student rosters, attendance records, and evaluations.',
  },
  Student: {
    icon: GraduationCap,
    heading: 'Student Academic Portal',
    summary:
      'Access your semester enrollment, attendance percentage, assignments, and published results.',
  },
};

export default function DashboardPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';
  const isStudent = user?.role === 'Student';
  const isTeacher = user?.role === 'Teacher';

  const [adminStats, setAdminStats] = useState(null);
  const [studentDash, setStudentDash] = useState(null);
  const [teacherData, setTeacherData] = useState({ courses: [], notices: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    const loadDashboard = async () => {
      setLoading(true);
      setError('');
      try {
        if (isAdmin) {
          const data = await adminService.getStats();
          if (mounted) setAdminStats(data.stats);
        } else if (isStudent) {
          const data = await studentService.getMyDashboard();
          if (mounted) setStudentDash(data);
        } else if (isTeacher) {
          const [coursesRes, noticesRes] = await Promise.all([
            courseService.getAll({ limit: 10 }),
            noticeService.getAll(),
          ]);
          if (mounted) {
            setTeacherData({
              courses: coursesRes.courses || [],
              notices: (noticesRes.notices || []).slice(0, 5),
            });
          }
        }
      } catch (err) {
        if (mounted) {
          setError(
            err.response?.data?.message || 'Unable to load dashboard data.'
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadDashboard();
    return () => {
      mounted = false;
    };
  }, [isAdmin, isStudent, isTeacher]);

  const meta = ROLE_META[user?.role] || ROLE_META.Student;

  const adminCards = [
    {
      label: 'Total Students',
      value: adminStats?.totalStudents ?? 0,
      icon: Users,
      accent: 'bg-[#C76D4E]/12 text-[#C76D4E]',
    },
    {
      label: 'Active Students',
      value: adminStats?.activeStudents ?? 0,
      icon: UserCheck,
      accent: 'bg-[#89977A]/18 text-[#49553E]',
    },
    {
      label: 'Total Teachers',
      value: adminStats?.totalTeachers ?? 0,
      icon: BookOpen,
      accent: 'bg-[#D5AD61]/22 text-[#7A5B1F]',
    },
    {
      label: 'Total Courses',
      value: adminStats?.totalCourses ?? 0,
      icon: BookMarked,
      accent: 'bg-[#34372F]/10 text-[#34372F]',
    },
  ];

  const studentCards = [
    {
      label: 'Enrolled Courses',
      value: studentDash?.stats?.enrolledCourses ?? 0,
      icon: BookMarked,
      accent: 'bg-[#C76D4E]/12 text-[#C76D4E]',
    },
    {
      label: 'Attendance Rate',
      value: `${studentDash?.stats?.attendancePercentage ?? 0}%`,
      icon: CalendarDays,
      accent: 'bg-[#89977A]/18 text-[#49553E]',
    },
    {
      label: 'Pending Assignments',
      value: studentDash?.stats?.pendingAssignments ?? 0,
      icon: Clock,
      accent: 'bg-[#D5AD61]/22 text-[#7A5B1F]',
    },
    {
      label: 'Published Results',
      value: studentDash?.stats?.publishedResults ?? 0,
      icon: Award,
      accent: 'bg-[#34372F]/10 text-[#34372F]',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F4ED] text-[#252622]">
      <PortalHeader />

      <main className="max-w-6xl mx-auto px-6 py-10">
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
            <div className="flex flex-wrap gap-2.5">
              <Link to="/admin/students">
                <Button variant="primary" size="md">
                  Manage Students
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link to="/admin/analytics">
                <Button variant="outline" size="md">
                  View Analytics
                </Button>
              </Link>
            </div>
          )}

          {isTeacher && (
            <Link to="/attendance">
              <Button variant="primary" size="md">
                Mark Attendance
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          )}

          {isStudent && (
            <Link to="/assignments">
              <Button variant="primary" size="md">
                View Assignments
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          )}
        </div>

        {error && <Alert variant="error" message={error} className="mb-6" />}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            {[1, 2, 3, 4].map((item) => (
              <Card key={item} padding="p-6">
                <div className="flex items-center gap-3 text-[#6E6E66] text-sm">
                  <Loader2 className="h-4 w-4 animate-spin text-[#C76D4E]" />
                  <span>Loading...</span>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <>
            {(isAdmin || isStudent) && (
              <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                {(isAdmin ? adminCards : studentCards).map(
                  ({ label, value, icon: Icon, accent }) => (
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
                  )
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
                    <dd className="font-medium">
                      {user?.role === 'Teacher' ? 'Faculty' : user?.role}
                    </dd>
                  </div>
                  {isStudent && studentDash?.studentProfile && (
                    <div className="flex justify-between py-2 border-b border-[#E5E0D5]">
                      <dt className="text-[#6E6E66]">Roll Number</dt>
                      <dd className="font-mono font-medium">
                        {studentDash.studentProfile.rollNumber}
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between py-2">
                    <dt className="text-[#6E6E66]">Account Standing</dt>
                    <dd className="inline-flex items-center gap-1.5 font-medium text-[#49553E] capitalize">
                      <CheckCircle2
                        className="h-4 w-4 text-[#89977A]"
                        aria-hidden="true"
                      />
                      {user?.status}
                    </dd>
                  </div>
                </dl>
              </Card>

              {isStudent && (
                <Card>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Bell className="h-4 w-4 text-[#C76D4E]" />
                      <h2 className="text-base font-semibold">Latest Notices</h2>
                    </div>
                    <Link
                      to="/notices"
                      className="text-xs font-semibold text-[#C76D4E] hover:underline"
                    >
                      View all
                    </Link>
                  </div>
                  {studentDash?.latestNotices?.length > 0 ? (
                    <ul className="space-y-3 text-sm">
                      {studentDash.latestNotices.map((n) => (
                        <li
                          key={n._id}
                          className="pb-2.5 border-b border-[#E5E0D5] last:border-b-0 last:pb-0"
                        >
                          <p className="font-medium text-[#252622]">{n.title}</p>
                          <p className="text-xs text-[#6E6E66] mt-0.5">
                            {new Date(n.publishDate).toLocaleDateString('en-IN')}
                          </p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-[#6E6E66]">
                      No recent notices for your department.
                    </p>
                  )}
                </Card>
              )}

              {isTeacher && (
                <Card>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-[#C76D4E]" />
                      <h2 className="text-base font-semibold">
                        Assigned Courses ({teacherData.courses.length})
                      </h2>
                    </div>
                    <Link
                      to="/courses"
                      className="text-xs font-semibold text-[#C76D4E] hover:underline"
                    >
                      View all
                    </Link>
                  </div>
                  {teacherData.courses.length > 0 ? (
                    <ul className="space-y-2.5 text-sm">
                      {teacherData.courses.map((c) => (
                        <li key={c._id}>
                          <Link
                            to={`/courses/${c._id}`}
                            className="flex items-center justify-between p-2.5 rounded-xl border border-[#E5E0D5] hover:bg-[#F7F4ED]/60"
                          >
                            <span className="font-medium">{c.courseName}</span>
                            <span className="font-mono text-xs text-[#6E6E66]">
                              {c.courseCode}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-[#6E6E66]">
                      No courses assigned yet.
                    </p>
                  )}
                </Card>
              )}

              {isAdmin && (
                <Card>
                  <div className="flex items-center gap-2 mb-4">
                    <CalendarDays className="h-4 w-4 text-[#C76D4E]" />
                    <h2 className="text-base font-semibold">
                      Department Enrollment Overview
                    </h2>
                  </div>
                  {adminStats?.departmentBreakdown?.length > 0 ? (
                    <ul className="space-y-2.5 text-sm">
                      {adminStats.departmentBreakdown.map((item) => (
                        <li
                          key={item.department}
                          className="flex items-center justify-between py-2 border-b border-[#E5E0D5] last:border-b-0"
                        >
                          <span className="font-medium">{item.department}</span>
                          <span className="font-mono text-xs text-[#6E6E66]">
                            {item.count} students
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-[#6E6E66]">
                      Add student records to view department distribution.
                    </p>
                  )}
                </Card>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
