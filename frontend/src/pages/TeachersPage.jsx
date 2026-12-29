import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  UserPlus,
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Users,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import PortalHeader from '../components/layout/PortalHeader.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import Select from '../components/ui/Select.jsx';
import Alert from '../components/ui/Alert.jsx';
import { DEPARTMENT_OPTIONS } from '../components/students/StudentFormModal.jsx';
import TeacherFormModal, {
  EMPLOYMENT_STATUS_OPTIONS,
} from '../components/teachers/TeacherFormModal.jsx';
import DeleteTeacherModal from '../components/teachers/DeleteTeacherModal.jsx';
import { teacherService } from '../services/api.js';

const STATUS_BADGE = {
  Active: 'bg-[#89977A]/18 text-[#49553E]',
  'On Leave': 'bg-[#D5AD61]/22 text-[#7A5B1F]',
  Resigned: 'bg-[#C76D4E]/15 text-[#9B492E]',
};

export default function TeachersPage() {
  const [teachers, setTeachers] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [employmentStatus, setEmploymentStatus] = useState('');
  const [page, setPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [deletingTeacher, setDeletingTeacher] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchTeachers = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (department) params.department = department;
      if (employmentStatus) params.employmentStatus = employmentStatus;

      const data = await teacherService.getAll(params);
      setTeachers(data.teachers || []);
      setPagination(
        data.pagination || { total: 0, page: 1, limit: 10, totalPages: 1 }
      );
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load faculty directory.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [page, debouncedSearch, department, employmentStatus]);

  useEffect(() => {
    fetchTeachers();
  }, [fetchTeachers]);

  const handleResetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setDepartment('');
    setEmploymentStatus('');
    setPage(1);
  };

  const hasFilters = Boolean(searchInput || department || employmentStatus);

  return (
    <div className="min-h-screen bg-[#F7F4ED] text-[#252622]">
      <PortalHeader />

      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#89977A]">
              Academic Administration
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">
              Faculty Directory
            </h1>
            <p className="mt-1.5 text-sm text-[#6E6E66]">
              Manage faculty profiles, qualifications, and course assignments.
            </p>
          </div>

          <Button
            variant="primary"
            size="md"
            onClick={() => {
              setEditingTeacher(null);
              setIsFormOpen(true);
            }}
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            Add Faculty
          </Button>
        </div>

        {notice && <Alert variant="success" message={notice} className="mb-6" />}
        {error && <Alert variant="error" message={error} className="mb-6" />}

        <Card padding="p-5" className="mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
            <div className="lg:col-span-6">
              <Input
                id="teacherSearch"
                label="Search"
                placeholder="Search by name, employee ID, or email..."
                icon={Search}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>

            <div className="lg:col-span-3">
              <Select
                id="filterTeacherDept"
                label="Department"
                placeholder="All Departments"
                options={DEPARTMENT_OPTIONS}
                value={department}
                onChange={(e) => {
                  setDepartment(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="lg:col-span-2">
              <Select
                id="filterTeacherStatus"
                label="Status"
                placeholder="All Statuses"
                options={EMPLOYMENT_STATUS_OPTIONS}
                value={employmentStatus}
                onChange={(e) => {
                  setEmploymentStatus(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="lg:col-span-1 flex justify-end">
              <Button
                variant="outline"
                size="md"
                onClick={handleResetFilters}
                disabled={!hasFilters}
                title="Reset filters"
                className="w-full lg:w-auto px-3"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </Card>

        <Card padding="p-0" className="overflow-hidden">
          {isLoading ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-[#6E6E66]">
              <Loader2 className="h-6 w-6 animate-spin text-[#C76D4E]" />
              <p className="text-sm">Loading faculty records...</p>
            </div>
          ) : teachers.length === 0 ? (
            <div className="py-16 px-6 text-center">
              <div className="mx-auto h-11 w-11 rounded-2xl bg-[#F7F4ED] border border-[#E5E0D5] flex items-center justify-center text-[#6E6E66] mb-3">
                <Users className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="text-base font-semibold text-[#252622]">
                No faculty members found
              </h2>
              <p className="mt-1 text-sm text-[#6E6E66]">
                {hasFilters
                  ? 'Try adjusting your search or department filter.'
                  : 'Add your first faculty member to begin.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E0D5] bg-[#F7F4ED]/65 text-[11px] font-semibold uppercase tracking-wider text-[#6E6E66]">
                    <th className="py-3.5 px-5">Faculty</th>
                    <th className="py-3.5 px-4">Employee ID</th>
                    <th className="py-3.5 px-4">Department</th>
                    <th className="py-3.5 px-4">Qualification &amp; Exp</th>
                    <th className="py-3.5 px-4">Courses</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E0D5] text-sm">
                  {teachers.map((teacher) => (
                    <tr
                      key={teacher._id}
                      className="hover:bg-[#F7F4ED]/50 transition-colors"
                    >
                      <td className="py-3.5 px-5">
                        <div className="font-semibold text-[#252622]">
                          {teacher.fullName}
                        </div>
                        <div className="text-xs text-[#6E6E66]">
                          {teacher.email}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs font-medium">
                        {teacher.employeeId}
                      </td>
                      <td className="py-3.5 px-4">{teacher.department}</td>
                      <td className="py-3.5 px-4 text-[#6E6E66]">
                        {teacher.qualification} &middot; {teacher.experience} yrs
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#6E6E66]">
                        {teacher.assignedCourses?.length || 0} assigned
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            STATUS_BADGE[teacher.employmentStatus] ||
                            STATUS_BADGE.Active
                          }`}
                        >
                          {teacher.employmentStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            to={`/admin/teachers/${teacher._id}`}
                            className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-[#6E6E66] hover:text-[#252622] hover:bg-[#F7F4ED] transition-colors"
                            title="View details"
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTeacher(teacher);
                              setIsFormOpen(true);
                            }}
                            className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-[#6E6E66] hover:text-[#C76D4E] hover:bg-[#C76D4E]/10 transition-colors cursor-pointer"
                            title="Edit faculty"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingTeacher(teacher)}
                            className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-[#6E6E66] hover:text-[#9B492E] hover:bg-[#C76D4E]/12 transition-colors cursor-pointer"
                            title="Delete faculty"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!isLoading && pagination.total > 0 && (
            <div className="px-5 py-4 border-t border-[#E5E0D5] bg-[#FFFDF7] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6E6E66]">
              <span>
                Showing{' '}
                <strong className="text-[#252622]">{teachers.length}</strong> of{' '}
                <strong className="text-[#252622]">{pagination.total}</strong>{' '}
                faculty members
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <span className="px-2 font-medium text-[#252622]">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() =>
                    setPage((p) => Math.min(pagination.totalPages, p + 1))
                  }
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </Card>
      </main>

      <TeacherFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        teacher={editingTeacher}
        onSuccess={(data) => {
          setNotice(data.message || 'Faculty record saved.');
          fetchTeachers();
        }}
      />

      <DeleteTeacherModal
        isOpen={Boolean(deletingTeacher)}
        onClose={() => setDeletingTeacher(null)}
        teacher={deletingTeacher}
        onDeleted={(t) => {
          setNotice(`Removed ${t.fullName} (${t.employeeId}).`);
          fetchTeachers();
        }}
      />
    </div>
  );
}
