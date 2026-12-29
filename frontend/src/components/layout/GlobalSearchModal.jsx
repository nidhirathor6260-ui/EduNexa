import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Users,
  BookOpen,
  FileText,
  Bell,
  GraduationCap,
  Loader2,
} from 'lucide-react';
import Modal from '../ui/Modal.jsx';
import Input from '../ui/Input.jsx';
import { searchService } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

export default function GlobalSearchModal({ isOpen, onClose }) {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setResults(null);
      return;
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults(null);
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const data = await searchService.query(trimmed);
        setResults(data.results || null);
      } catch {
        setResults(null);
      } finally {
        setIsLoading(false);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [query, isOpen]);

  const totalHits = results
    ? (results.students?.length || 0) +
      (results.teachers?.length || 0) +
      (results.courses?.length || 0) +
      (results.assignments?.length || 0) +
      (results.notices?.length || 0)
    : 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Global Campus Search"
      subtitle="Search students, faculty, courses, assignments, and notices."
      maxWidth="max-w-xl"
    >
      <div className="space-y-4">
        <Input
          id="globalSearchInput"
          placeholder="Type at least 2 characters (e.g. CSE, roll number, exam)..."
          icon={Search}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
        />

        {isLoading ? (
          <div className="py-10 flex items-center justify-center gap-2 text-sm text-[#6E6E66]">
            <Loader2 className="h-4 w-4 animate-spin text-[#C76D4E]" />
            <span>Searching institutional records...</span>
          </div>
        ) : query.trim().length < 2 ? (
          <p className="text-xs text-[#6E6E66] text-center py-6">
            Results are automatically filtered to your {user?.role} permissions.
          </p>
        ) : totalHits === 0 ? (
          <p className="text-sm text-[#6E6E66] text-center py-8">
            No matching records found for &ldquo;{query.trim()}&rdquo;.
          </p>
        ) : (
          <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
            {results.students?.length > 0 && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E66] mb-2 flex items-center gap-1.5">
                  <GraduationCap className="h-3.5 w-3.5 text-[#C76D4E]" />
                  Students
                </p>
                <div className="space-y-1.5">
                  {results.students.map((s) => (
                    <Link
                      key={s._id}
                      to={user?.role === 'Admin' ? `/admin/students/${s._id}` : '/attendance'}
                      onClick={onClose}
                      className="flex items-center justify-between px-3 py-2 rounded-xl border border-[#E5E0D5] bg-[#F7F4ED]/50 hover:bg-[#F7F4ED] text-sm"
                    >
                      <span className="font-medium text-[#252622]">{s.fullName}</span>
                      <span className="text-xs text-[#6E6E66] font-mono">
                        {s.rollNumber} &middot; {s.department}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {results.teachers?.length > 0 && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E66] mb-2 flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-[#89977A]" />
                  Faculty
                </p>
                <div className="space-y-1.5">
                  {results.teachers.map((t) => (
                    <Link
                      key={t._id}
                      to={`/admin/teachers/${t._id}`}
                      onClick={onClose}
                      className="flex items-center justify-between px-3 py-2 rounded-xl border border-[#E5E0D5] bg-[#F7F4ED]/50 hover:bg-[#F7F4ED] text-sm"
                    >
                      <span className="font-medium text-[#252622]">{t.fullName}</span>
                      <span className="text-xs text-[#6E6E66] font-mono">
                        {t.employeeId} &middot; {t.department}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {results.courses?.length > 0 && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E66] mb-2 flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5 text-[#D5AD61]" />
                  Courses
                </p>
                <div className="space-y-1.5">
                  {results.courses.map((c) => (
                    <Link
                      key={c._id}
                      to={`/courses/${c._id}`}
                      onClick={onClose}
                      className="flex items-center justify-between px-3 py-2 rounded-xl border border-[#E5E0D5] bg-[#F7F4ED]/50 hover:bg-[#F7F4ED] text-sm"
                    >
                      <span className="font-medium text-[#252622]">{c.courseName}</span>
                      <span className="text-xs text-[#6E6E66] font-mono">
                        {c.courseCode} &middot; Sem {c.semester}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {results.assignments?.length > 0 && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E66] mb-2 flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-[#C76D4E]" />
                  Assignments
                </p>
                <div className="space-y-1.5">
                  {results.assignments.map((a) => (
                    <Link
                      key={a._id}
                      to="/assignments"
                      onClick={onClose}
                      className="flex items-center justify-between px-3 py-2 rounded-xl border border-[#E5E0D5] bg-[#F7F4ED]/50 hover:bg-[#F7F4ED] text-sm"
                    >
                      <span className="font-medium text-[#252622]">{a.title}</span>
                      <span className="text-xs text-[#6E6E66]">
                        {a.course?.courseCode}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {results.notices?.length > 0 && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E66] mb-2 flex items-center gap-1.5">
                  <Bell className="h-3.5 w-3.5 text-[#89977A]" />
                  Notices
                </p>
                <div className="space-y-1.5">
                  {results.notices.map((n) => (
                    <Link
                      key={n._id}
                      to="/notices"
                      onClick={onClose}
                      className="flex items-center justify-between px-3 py-2 rounded-xl border border-[#E5E0D5] bg-[#F7F4ED]/50 hover:bg-[#F7F4ED] text-sm"
                    >
                      <span className="font-medium text-[#252622]">{n.title}</span>
                      <span className="text-xs text-[#6E6E66]">{n.targetRole}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
