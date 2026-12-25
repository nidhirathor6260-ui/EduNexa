import { Link } from 'react-router-dom';
import { ArrowRight, BookOpenCheck, Users, Layers } from 'lucide-react';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#F7F4ED] text-[#252622] flex flex-col">
      <header className="border-b border-[#E5E0D5] bg-[#FFFDF7]/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-lg bg-[#C76D4E] text-[#FFFDF7] flex items-center justify-center font-bold font-[Manrope]">
              E
            </span>
            <span className="text-lg font-bold font-[Manrope] tracking-tight">
              EduNexa
            </span>
          </div>
          <nav className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm">
                Sign in
              </Button>
            </Link>
            <Link to="/register">
              <Button variant="primary" size="sm">
                Get started
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-16 sm:py-24">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#89977A]/15 text-[#49553E] text-xs font-semibold tracking-wide uppercase">
            Student Management System
          </span>
          <h1 className="mt-5 text-4xl sm:text-5xl font-bold tracking-tight text-[#252622] leading-[1.12]">
            Academic administration, thoughtfully organized.
          </h1>
          <p className="mt-5 text-base sm:text-lg text-[#6E6E66] leading-relaxed">
            EduNexa brings together administrators, teachers, and students in a
            calm, editorial workspace built for clarity and everyday reliability.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link to="/register">
              <Button variant="primary" size="lg">
                Create an account
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="outline" size="lg">
                Sign in to portal
              </Button>
            </Link>
          </div>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card padding="p-6">
            <div className="h-10 w-10 rounded-xl bg-[#C76D4E]/12 text-[#C76D4E] flex items-center justify-center mb-4">
              <Users className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-semibold">Role-Based Portals</h2>
            <p className="mt-2 text-sm text-[#6E6E66]">
              Dedicated views and access controls for Admins, Teachers, and Students.
            </p>
          </Card>

          <Card padding="p-6">
            <div className="h-10 w-10 rounded-xl bg-[#89977A]/18 text-[#49553E] flex items-center justify-center mb-4">
              <BookOpenCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-semibold">Editorial Clarity</h2>
            <p className="mt-2 text-sm text-[#6E6E66]">
              Warm neutral surfaces and crisp typography reduce visual fatigue.
            </p>
          </Card>

          <Card padding="p-6">
            <div className="h-10 w-10 rounded-xl bg-[#D5AD61]/20 text-[#7A5B1F] flex items-center justify-center mb-4">
              <Layers className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-semibold">Built to Scale</h2>
            <p className="mt-2 text-sm text-[#6E6E66]">
              Modular MERN architecture ready for courses, attendance, and grading.
            </p>
          </Card>
        </div>
      </main>
    </div>
  );
}
