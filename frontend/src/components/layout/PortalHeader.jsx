import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LogOut,
  Shield,
  BookOpen,
  GraduationCap,
  ArrowLeft,
} from 'lucide-react';
import Button from '../ui/Button.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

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

export default function PortalHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const badgeMeta = ROLE_BADGES[user?.role] || ROLE_BADGES.Student;
  const RoleIcon = badgeMeta.icon;

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="border-b border-[#E5E0D5] bg-[#FFFDF7]">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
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
          {user?.role === 'Admin' && (
            <nav className="hidden md:flex items-center gap-4 mr-2 text-sm font-medium text-[#6E6E66]">
              <Link to="/admin" className="hover:text-[#252622] transition-colors">
                Dashboard
              </Link>
              <Link to="/admin/students" className="hover:text-[#252622] transition-colors">
                Students
              </Link>
            </nav>
          )}
          <span className="hidden lg:inline-block text-xs text-[#6E6E66] mr-1">
            Fall 2026 Term
          </span>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${badgeMeta.badge}`}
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
            Sign out
          </Button>
        </div>
      </div>
    </header>
  );
}
