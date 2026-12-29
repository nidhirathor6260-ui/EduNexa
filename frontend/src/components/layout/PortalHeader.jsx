import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LogOut,
  Shield,
  BookOpen,
  GraduationCap,
  Search,
  Menu,
  X,
  UserCircle,
} from 'lucide-react';
import Button from '../ui/Button.jsx';
import GlobalSearchModal from './GlobalSearchModal.jsx';
import { useAuth, getDashboardPathForRole } from '../../context/AuthContext.jsx';

export const ROLE_BADGES = {
  Admin: {
    badge: 'bg-[#C76D4E]/12 text-[#9B492E]',
    label: 'Administration',
    icon: Shield,
  },
  Teacher: {
    badge: 'bg-[#89977A]/18 text-[#49553E]',
    label: 'Faculty',
    icon: BookOpen,
  },
  Student: {
    badge: 'bg-[#D5AD61]/22 text-[#7A5B1F]',
    label: 'Student',
    icon: GraduationCap,
  },
};

const NAV_BY_ROLE = {
  Admin: [
    { to: '/admin', label: 'Dashboard' },
    { to: '/admin/students', label: 'Students' },
    { to: '/admin/teachers', label: 'Teachers' },
    { to: '/courses', label: 'Courses' },
    { to: '/attendance', label: 'Attendance' },
    { to: '/assignments', label: 'Assignments' },
    { to: '/exams', label: 'Exams' },
    { to: '/admin/analytics', label: 'Analytics' },
    { to: '/notices', label: 'Notices' },
  ],
  Teacher: [
    { to: '/teacher', label: 'Dashboard' },
    { to: '/courses', label: 'My Courses' },
    { to: '/attendance', label: 'Attendance' },
    { to: '/assignments', label: 'Assignments' },
    { to: '/exams', label: 'Exams' },
    { to: '/notices', label: 'Notices' },
  ],
  Student: [
    { to: '/student', label: 'Dashboard' },
    { to: '/courses', label: 'My Courses' },
    { to: '/attendance', label: 'Attendance' },
    { to: '/assignments', label: 'Assignments' },
    { to: '/exams', label: 'Results' },
    { to: '/notices', label: 'Notices' },
  ],
};

export default function PortalHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const badgeMeta = ROLE_BADGES[user?.role] || ROLE_BADGES.Student;
  const RoleIcon = badgeMeta.icon;
  const navLinks = NAV_BY_ROLE[user?.role] || NAV_BY_ROLE.Student;

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
      <header className="border-b border-[#E5E0D5] bg-[#FFFDF7] sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 shrink-0">
            <Link
              to={getDashboardPathForRole(user?.role)}
              className="flex items-center gap-2.5"
            >
              <span className="h-8 w-8 rounded-lg bg-[#C76D4E] text-[#FFFDF7] flex items-center justify-center font-bold font-[Manrope] text-xs">
                ABES
              </span>
              <span className="text-base sm:text-lg font-bold font-[Manrope] tracking-tight hidden sm:inline">
                ABES Engineering College
              </span>
            </Link>
          </div>

          <nav className="hidden lg:flex items-center gap-1 text-xs font-medium">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/admin' || item.to === '/teacher' || item.to === '/student'}
                className={({ isActive }) =>
                  [
                    'px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap',
                    isActive
                      ? 'bg-[#34372F] text-[#FFFDF7]'
                      : 'text-[#6E6E66] hover:text-[#252622] hover:bg-[#F7F4ED]',
                  ].join(' ')
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="h-9 px-2.5 rounded-lg border border-[#E5E0D5] bg-[#F7F4ED]/60 hover:bg-[#F7F4ED] text-[#6E6E66] hover:text-[#252622] inline-flex items-center gap-1.5 text-xs transition-colors cursor-pointer"
              title="Global Search"
              aria-label="Global Search"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Search</span>
            </button>

            <Link
              to="/profile"
              className="h-9 w-9 rounded-lg border border-[#E5E0D5] bg-[#FFFDF7] hover:bg-[#F7F4ED] flex items-center justify-center text-[#6E6E66] hover:text-[#252622] transition-colors"
              title="My Profile"
              aria-label="My Profile"
            >
              <UserCircle className="h-4 w-4" aria-hidden="true" />
            </Link>

            <span
              className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${badgeMeta.badge}`}
            >
              <RoleIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {badgeMeta.label}
            </span>

            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              isLoading={isLoggingOut}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Sign out</span>
            </Button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden h-9 w-9 rounded-lg border border-[#E5E0D5] flex items-center justify-center text-[#252622] cursor-pointer"
              aria-label="Toggle navigation"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-[#E5E0D5] bg-[#FFFDF7] px-4 py-3 flex flex-wrap gap-1.5">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/admin' || item.to === '/teacher' || item.to === '/student'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  [
                    'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                    isActive
                      ? 'bg-[#34372F] text-[#FFFDF7]'
                      : 'text-[#6E6E66] bg-[#F7F4ED]/60 hover:text-[#252622]',
                  ].join(' ')
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        )}
      </header>

      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </>
  );
}
