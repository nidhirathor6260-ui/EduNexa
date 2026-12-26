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
import StudentFormModal, {
  DEPARTMENT_OPTIONS,
  SEMESTER_OPTIONS,
  STATUS_OPTIONS,
} from '../components/students/StudentFormModal.jsx';
import DeleteStudentModal from '../components/students/DeleteStudentModal.jsx';
import { studentService } from '../services/api.js';

const STATUS_BADGE = {
  Active: 'bg-[#89977A]/18 text-[#49553E]',
  'On Leave': 'bg-[#D5AD61]/22 text-[#7A5B1F]',
  Graduated: 'bg-[#34372F]/12 text-[#252622]',
  Suspended: 'bg-[#C76D4E]/15 text-[#9B492E]',
};

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [semester, setSemester] = useState('');
  const [enrollmentStatus, setEnrollmentStatus] = useState('');
  const [page, setPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [deletingStudent, setDeletingStudent] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchStudents = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (department) params.department = department;
      if (semester) params.semester = semester;
      if (enrollmentStatus) params.enrollmentStatus = enrollmentStatus;

      const data = await studentService.getAll(params);
      setStudents(data.students || []);
      setPagination(
        data.pagination || { total: 0, page: 1, limit: 10, totalPages: 1 }
      );
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load student directory.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [page, debouncedSearch, department, semester, enrollmentStatus]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const handleResetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setDepartment('');
    setSemester('');
    setEnrollmentStatus('');
    setPage(1);
  };

  const handleOpenCreate = () => {
    setEditingStudent(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (student) => {
    setEditingStudent(student);
    setIsFormOpen(true);
  };

  const handleFormSuccess = (data) => {
    setNotice(data.message || 'Student record saved successfully.');
    fetchStudents();
  };

  const handleDeleted = (student) => {
    setNotice(`Removed ${student.fullName} (${student.rollNumber}) from directory.`);
    fetchStudents();
  };

  const hasFilters = Boolean(
    searchInput || department || semester || enrollmentStatus
  );

  return (
    <div className="min-h-screen bg-[#F7F4ED] text-[#252622]">
      <PortalHeader />

      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#89977A]">
              Office of the Registrar
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">
              Student Directory
            </h1>
            <p className="mt-1.5 text-sm text-[#6E6E66]">
              Manage enrolled students across ABES Engineering College departments.
            </p>
          </div>

          <Button variant="primary" size="md" onClick={handleOpenCreate}>
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            Add Student
          </Button>
        </div>

        {notice && (
          <Alert variant="success" message={notice} className="mb-6" />
        )}
        {error && <Alert variant="error" message={error} className="mb-6" />}

        {/* Search & Filter Bar */}
        <Card padding="p-5" className="mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
            <div className="lg:col-span-5">
              <Input
                id="studentSearch"
                label="Search"
                placeholder="Search by name, roll number, or email..."
                icon={Search}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>

            <div className="lg:col-span-2">
              <Select
                id="filterDepartment"
                label="Department"
                placeholder="All Depts"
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
                id="filterSemester"
                label="Semester"
                placeholder="All Semesters"
                options={SEMESTER_OPTIONS}
                value={semester}
                onChange={(e) => {
                  setSemester(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="lg:col-span-2">
              <Select
                id="filterStatus"
                label="Status"
                placeholder="All Statuses"
                options={STATUS_OPTIONS}
                value={enrollmentStatus}
                onChange={(e) => {
                  setEnrollmentStatus(e.target.value);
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

        {/* Student Table */}
        <Card padding="p-0" className="overflow-hidden">
          {isLoading ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-[#6E6E66]">
              <Loader2 className="h-6 w-6 animate-spin text-[#C76D4E]" />
              <p className="text-sm">Loading student records...</p>
            </div>
          ) : students.length === 0 ? (
            <div className="py-16 px-6 text-center">
              <div className="mx-auto h-11 w-11 rounded-2xl bg-[#F7F4ED] border border-[#E5E0D5] flex items-center justify-center text-[#6E6E66] mb-3">
                <Users className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="text-base font-semibold text-[#252622]">
                No students found
              </h2>
              <p className="mt-1 text-sm text-[#6E6E66]">
                {hasFilters
                  ? 'Try adjusting your search query or filters.'
                  : 'Get started by enrolling the first student record.'}
              </p>
              {!hasFilters && (
                <div className="mt-5">
                  <Button variant="primary" size="sm" onClick={handleOpenCreate}>
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                    Add Student
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E0D5] bg-[#F7F4ED]/65 text-[11px] font-semibold uppercase tracking-wider text-[#6E6E66]">
                    <th className="py-3.5 px-5">Student</th>
                    <th className="py-3.5 px-4">Roll No.</th>
                    <th className="py-3.5 px-4">Department</th>
                    <th className="py-3.5 px-4">Course &amp; Sem</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E0D5] text-sm">
                  {students.map((student) => (
                    <tr
                      key={student._id}
                      className="hover:bg-[#F7F4ED]/50 transition-colors"
                    >
                      <td className="py-3.5 px-5">
                        <div className="font-semibold text-[#252622]">
                          {student.fullName}
                        </div>
                        <div className="text-xs text-[#6E6E66]">
                          {student.email}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs font-medium text-[#252622]">
                        {student.rollNumber}
                      </td>
                      <td className="py-3.5 px-4 text-[#252622]">
                        {student.department}
                      </td>
                      <td className="py-3.5 px-4 text-[#6E6E66]">
                        {student.course} &middot; Sem {student.semester}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            STATUS_BADGE[student.enrollmentStatus] ||
                            STATUS_BADGE.Active
                          }`}
                        >
                          {student.enrollmentStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            to={`/admin/students/${student._id}`}
                            className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-[#6E6E66] hover:text-[#252622] hover:bg-[#F7F4ED] transition-colors"
                            title="View details"
                            aria-label={`View ${student.fullName}`}
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(student)}
                            className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-[#6E6E66] hover:text-[#C76D4E] hover:bg-[#C76D4E]/10 transition-colors cursor-pointer"
                            title="Edit student"
                            aria-label={`Edit ${student.fullName}`}
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingStudent(student)}
                            className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-[#6E6E66] hover:text-[#9B492E] hover:bg-[#C76D4E]/12 transition-colors cursor-pointer"
                            title="Delete student"
                            aria-label={`Delete ${student.fullName}`}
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

          {/* Pagination Footer */}
          {!isLoading && pagination.total > 0 && (
            <div className="px-5 py-4 border-t border-[#E5E0D5] bg-[#FFFDF7] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6E6E66]">
              <span>
                Showing{' '}
                <strong className="text-[#252622]">{students.length}</strong> of{' '}
                <strong className="text-[#252622]">{pagination.total}</strong>{' '}
                students
              </span>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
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
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          )}
        </Card>
      </main>

      <StudentFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        student={editingStudent}
        onSuccess={handleFormSuccess}
      />

      <DeleteStudentModal
        isOpen={Boolean(deletingStudent)}
        onClose={() => setDeletingStudent(null)}
        student={deletingStudent}
        onDeleted={handleDeleted}
      />
    </div>
  );
}
