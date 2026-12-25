import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Building2,
  Calendar,
  Cpu,
  GraduationCap,
  Landmark,
  Mail,
  MapPin,
  Settings,
  Users,
} from 'lucide-react';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';

const STATS = [
  { value: '2000', label: 'Year Established' },
  { value: 'NAAC A', label: 'Accredited Grade' },
  { value: 'AKTU', label: 'Lucknow Affiliated' },
  { value: 'NBA', label: 'Accredited Programs' },
];

const DEPARTMENTS = [
  {
    icon: Cpu,
    title: 'Computer Science & Engineering',
    programs: 'B.Tech (CSE, CSE-AIML, CSE-Data Science) & M.Tech (CSE)',
    accent: 'bg-[#C76D4E]/12 text-[#C76D4E]',
  },
  {
    icon: Building2,
    title: 'Electronics & Electrical Engineering',
    programs: 'B.Tech in ECE, Electrical & Computer Engineering & M.Tech (ECE)',
    accent: 'bg-[#89977A]/18 text-[#49553E]',
  },
  {
    icon: Settings,
    title: 'Mechanical Engineering',
    programs: 'B.Tech in Mechanical Engineering (NBA Accredited) & Applied Labs',
    accent: 'bg-[#D5AD61]/22 text-[#7A5B1F]',
  },
  {
    icon: Landmark,
    title: 'Computer Applications & Management',
    programs: 'BCA, MCA & Master of Business Administration (MBA)',
    accent: 'bg-[#34372F]/10 text-[#34372F]',
  },
];

const NOTICES = [
  {
    date: 'Aug 15, 2026',
    category: 'AKTU / Admissions',
    title: 'B.Tech, MCA & MBA Fall 2026 Reporting & Document Verification',
  },
  {
    date: 'Sep 02, 2026',
    category: 'Academic Calendar',
    title: 'Odd Semester Orientation & Departmental Induction Program',
  },
  {
    date: 'Sep 18, 2026',
    category: 'Research & Innovation',
    title: 'ABES Annual Technical & Engineering Project Symposium',
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#F7F4ED] text-[#252622] flex flex-col">
      {/* Top Academic Notice Strip */}
      <div className="bg-[#34372F] text-[#F7F4ED] text-xs py-2 px-4 text-center tracking-wide">
        Affiliated to Dr. A.P.J. Abdul Kalam Technical University (AKTU), Lucknow &middot; AICTE Approved &middot;{' '}
        <Link to="/login" className="underline decoration-[#D5AD61] underline-offset-4 hover:text-[#D5AD61]">
          ABES Academic Portal
        </Link>
      </div>

      {/* College Header */}
      <header className="border-b border-[#E5E0D5] bg-[#FFFDF7]/90 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <span className="h-9 w-9 rounded-xl bg-[#C76D4E] text-[#FFFDF7] flex items-center justify-center font-bold font-[Manrope] text-sm tracking-tight">
              ABES
            </span>
            <div className="leading-tight">
              <span className="block text-base font-bold font-[Manrope] tracking-tight text-[#252622]">
                ABES Engineering College
              </span>
              <span className="block text-[10px] uppercase tracking-[0.14em] text-[#6E6E66]">
                Ghaziabad &middot; Est. 2000
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#6E6E66]">
            <a href="#academics" className="hover:text-[#252622] transition-colors">
              Departments
            </a>
            <a href="#admissions" className="hover:text-[#252622] transition-colors">
              Admissions
            </a>
            <a href="#notices" className="hover:text-[#252622] transition-colors">
              Notices
            </a>
            <a href="#contact" className="hover:text-[#252622] transition-colors">
              Campus
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link to="/login">
              <Button variant="ghost" size="sm">
                Portal Sign In
              </Button>
            </Link>
            <Link to="/register">
              <Button variant="primary" size="sm">
                Student / Faculty Register
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-6 py-16 sm:py-22">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#89977A]/16 text-[#49553E] text-xs font-semibold tracking-wide uppercase">
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                NAAC &apos;A&apos; Grade &middot; NBA Accredited Programs
              </span>
              <h1 className="mt-5 text-4xl sm:text-5xl lg:text-[3.25rem] font-bold tracking-tight text-[#252622] leading-[1.1]">
                Engineering excellence rooted in innovation and discipline.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-[#6E6E66] leading-relaxed max-w-xl">
                Located along NH-09 in Ghaziabad, ABES Engineering College
                nurtures industry-ready engineers, researchers, and management
                professionals under Dr. A.P.J. Abdul Kalam Technical University.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link to="/login">
                  <Button variant="primary" size="lg">
                    Access ABES Portal
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Link>
                <a href="#academics">
                  <Button variant="outline" size="lg">
                    Explore Departments
                  </Button>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-[#34372F] text-[#F7F4ED] rounded-2xl p-8 border border-[#252622] shadow-[0_12px_32px_-8px_rgba(37,38,34,0.18)]">
                <p className="text-xs uppercase tracking-[0.18em] text-[#D5AD61] font-semibold">
                  Institution Highlights
                </p>
                <h2 className="mt-2 text-2xl font-bold text-[#FFFDF7]">
                  ABES Engineering College
                </h2>
                <p className="mt-3 text-sm text-[#F7F4ED]/75 leading-relaxed">
                  Students and faculty members can sign in to access semester
                  enrollments, departmental circulars, and academic records.
                </p>
                <div className="mt-6 pt-6 border-t border-[#F7F4ED]/12 grid grid-cols-2 gap-5">
                  {STATS.map((item) => (
                    <div key={item.label}>
                      <div className="text-2xl font-bold font-[Manrope] text-[#FFFDF7]">
                        {item.value}
                      </div>
                      <div className="text-xs text-[#F7F4ED]/70 mt-0.5">
                        {item.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Academic Departments */}
        <section id="academics" className="border-t border-[#E5E0D5] bg-[#FFFDF7]/60 py-16 sm:py-20">
          <div className="max-w-6xl mx-auto px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C76D4E]">
                Academic Departments
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight">
                Undergraduate &amp; Postgraduate Programs
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#6E6E66]">
                AICTE-approved engineering, computer applications, and management
                programs focused on technical rigor and practical problem solving.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
              {DEPARTMENTS.map(({ icon: Icon, title, programs, accent }) => (
                <Card key={title} padding="p-6">
                  <div className="flex items-start gap-4">
                    <div className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${accent}`}>
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-[#252622]">{title}</h3>
                      <p className="mt-1.5 text-sm text-[#6E6E66] leading-relaxed">
                        {programs}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Admissions & Campus Notices */}
        <section id="admissions" className="border-t border-[#E5E0D5] py-16 sm:py-20">
          <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#89977A]">
                Admissions &amp; Campus Portal
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight">
                Join ABES Engineering College
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#6E6E66] leading-relaxed">
                Incoming students and faculty members can activate their
                institutional portal account to access semester timetables,
                departmental notices, and academic resources.
              </p>
              <div className="mt-6 flex items-center gap-3">
                <Link to="/register">
                  <Button variant="secondary" size="md">
                    Activate Portal Account
                  </Button>
                </Link>
                <Link to="/login">
                  <Button variant="outline" size="md">
                    Faculty &amp; Student Login
                  </Button>
                </Link>
              </div>
            </div>

            <div id="notices" className="lg:col-span-7">
              <Card>
                <div className="flex items-center justify-between pb-4 border-b border-[#E5E0D5]">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-[#C76D4E]" aria-hidden="true" />
                    <h3 className="text-base font-semibold">Campus Circulars &amp; Dates</h3>
                  </div>
                  <span className="text-xs text-[#6E6E66]">Registrar Office</span>
                </div>
                <ul className="divide-y divide-[#E5E0D5]">
                  {NOTICES.map((notice) => (
                    <li
                      key={notice.title}
                      className="py-4 first:pt-4 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#C76D4E]">
                          {notice.category}
                        </span>
                        <p className="text-sm font-medium text-[#252622] mt-0.5">
                          {notice.title}
                        </p>
                      </div>
                      <span className="text-xs font-medium text-[#6E6E66] shrink-0">
                        {notice.date}
                      </span>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
          </div>
        </section>
      </main>

      {/* College Footer */}
      <footer id="contact" className="border-t border-[#E5E0D5] bg-[#34372F] text-[#F7F4ED]">
        <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="h-8 w-8 rounded-lg bg-[#C76D4E] text-[#FFFDF7] flex items-center justify-center font-bold font-[Manrope] text-xs">
                ABES
              </span>
              <span className="text-lg font-bold font-[Manrope] text-[#FFFDF7]">
                ABES Engineering College
              </span>
            </div>
            <p className="mt-3 text-xs text-[#F7F4ED]/70 leading-relaxed max-w-xs">
              Affiliated to Dr. A.P.J. Abdul Kalam Technical University (AKTU),
              Lucknow. Accredited with NAAC &apos;A&apos; Grade.
            </p>
          </div>

          <div className="text-xs space-y-2.5 text-[#F7F4ED]/80">
            <p className="font-semibold text-[#FFFDF7] uppercase tracking-wider text-[11px]">
              Campus Address &amp; Registrar
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-[#D5AD61] shrink-0" aria-hidden="true" />
              19th KM Stone, NH-09, Ghaziabad, Uttar Pradesh
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 text-[#D5AD61] shrink-0" aria-hidden="true" />
              admissions@abes.ac.in
            </p>
            <p className="flex items-center gap-2">
              <Users className="h-3.5 w-3.5 text-[#D5AD61] shrink-0" aria-hidden="true" />
              Office Hours: Mon – Sat, 9:00 AM – 5:00 PM
            </p>
          </div>

          <div className="text-xs space-y-2 text-[#F7F4ED]/80">
            <p className="font-semibold text-[#FFFDF7] uppercase tracking-wider text-[11px]">
              Quick Links
            </p>
            <div className="flex flex-col gap-1.5">
              <a href="#academics" className="hover:text-[#D5AD61] transition-colors">
                Academic Departments
              </a>
              <Link to="/login" className="hover:text-[#D5AD61] transition-colors">
                Student &amp; Faculty Portal
              </Link>
              <Link to="/register" className="hover:text-[#D5AD61] transition-colors">
                Portal Registration
              </Link>
            </div>
          </div>
        </div>
        <div className="border-t border-[#F7F4ED]/10 py-4 px-6 text-center text-[11px] text-[#F7F4ED]/60">
          &copy; {new Date().getFullYear()} ABES Engineering College, Ghaziabad. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
