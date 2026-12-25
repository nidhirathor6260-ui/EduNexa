import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, CalendarDays, GraduationCap } from 'lucide-react';

const HIGHLIGHTS = [
  {
    icon: GraduationCap,
    title: 'Course Registration & Records',
    description: 'Access semester enrollments, transcripts, and academic standing.',
  },
  {
    icon: BookOpen,
    title: 'Faculty & Departmental Hub',
    description: 'Syllabi, class rosters, attendance logs, and advising schedules.',
  },
  {
    icon: CalendarDays,
    title: 'Academic Calendar & Notices',
    description: 'Stay informed on examination dates, deadlines, and campus events.',
  },
];

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-[#F7F4ED] text-[#252622] flex flex-col lg:flex-row">
      {/* College Brand Panel */}
      <aside className="lg:w-[44%] xl:w-[42%] bg-[#34372F] text-[#F7F4ED] p-8 sm:p-12 lg:p-14 flex flex-col justify-between relative overflow-hidden">
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full border border-[#F7F4ED]/10"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-[#C76D4E]/10"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <div className="flex items-center justify-between gap-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="h-9 w-9 rounded-xl bg-[#C76D4E] text-[#FFFDF7] flex items-center justify-center font-bold text-xs font-[Manrope]">
                ABES
              </span>
              <div className="leading-tight">
                <span className="block text-base font-bold tracking-tight font-[Manrope] text-[#FFFDF7]">
                  ABES Engineering College
                </span>
                <span className="block text-[10px] uppercase tracking-[0.14em] text-[#F7F4ED]/65">
                  Ghaziabad &middot; Academic Portal
                </span>
              </div>
            </Link>

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs text-[#F7F4ED]/75 hover:text-[#D5AD61] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              College Home
            </Link>
          </div>

          <div className="mt-10 lg:mt-16 max-w-md">
            <p className="text-xs uppercase tracking-[0.2em] text-[#D5AD61] font-semibold mb-3">
              Student &amp; Faculty Gateway
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#FFFDF7] leading-[1.15]">
              Your campus academic life, in one place.
            </h1>
            <p className="mt-4 text-sm sm:text-base text-[#F7F4ED]/75 leading-relaxed">
              Sign in with your institutional credentials to view coursework,
              semester schedules, and official college notices.
            </p>
          </div>
        </div>

        <div className="relative z-10 mt-10 pt-8 border-t border-[#F7F4ED]/12 space-y-5 hidden sm:block">
          {HIGHLIGHTS.map(({ icon: Icon, title: itemTitle, description }) => (
            <div key={itemTitle} className="flex items-start gap-3.5">
              <div className="h-8 w-8 rounded-lg bg-[#252622]/60 border border-[#F7F4ED]/10 flex items-center justify-center shrink-0 text-[#D5AD61]">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-[#FFFDF7]">{itemTitle}</h2>
                <p className="text-xs text-[#F7F4ED]/70 mt-0.5">{description}</p>
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* Form Workspace */}
      <main className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-14">
        <div className="w-full max-w-md">
          <div className="mb-7">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#252622] tracking-tight">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-2 text-sm text-[#6E6E66]">{subtitle}</p>
            )}
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
