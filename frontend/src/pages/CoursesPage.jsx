import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  UserCheck,
  Users,
  BookOpen,
  Loader2,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import PortalHeader from '../components/layout/PortalHeader.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import Select from '../components/ui/Select.jsx';
import Alert from '../components/ui/Alert.jsx';
import Modal from '../components/ui/Modal.jsx';
import {
  DEPARTMENT_OPTIONS,
  SEMESTER_OPTIONS,
} from '../components/students/StudentFormModal.jsx';
import CourseFormModal from '../components/courses/CourseFormModal.jsx';
import CourseAssignModal from '../components/courses/CourseAssignModal.jsx';
import { courseService } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const STATUS_BADGE = {
  Active: 'bg-[#89977A]/18 text-[#49553E]',
  Inactive: 'bg-[#D5AD61]/22 text-[#7A5B1F]',
  Archived: 'bg-[#34372F]/12 text-[#252622]',
};

export default function CoursesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';

  const [courses, setCourses] = useState([]);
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
  const [page, setPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [assignModal, setAssignModal] = useState({
    isOpen: false,
    course: null,
    mode: 'teachers',
  });
  const [deletingCourse, setDeletingCourse] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchCourses = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (department) params.department = department;
      if (semester) params.semester = semester;

      const data = await courseService.getAll(params);
      setCourses(data.courses || []);
      setPagination(
        data.pagination || { total: 0, page: 1, limit: 10, totalPages: 1 }
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load courses.');
    } finally {
      setIsLoading(false);
    }
  }, [page, debouncedSearch, department, semester]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const handleDelete = async () => {
    if (!deletingCourse) return;
    setIsDeleting(true);
    setDeleteError('');
    try {
      await courseService.remove(deletingCourse._id);
      setNotice(`Deleted course ${deletingCourse.courseCode}.`);
      setDeletingCourse(null);
      fetchCourses();
    } catch (err) {
      setDeleteError(
        err.response?.data?.message || 'Unable to delete course.'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const hasFilters = Boolean(searchInput || department || semester);

  return (
    <div className="min-h-screen bg-[#F7F4ED] text-[#252622]">
      <PortalHeader />

      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#89977A]">
              Academic Curriculum
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">
              {isAdmin ? 'Course Catalog' : 'My Courses'}
            </h1>
            <p className="mt-1.5 text-sm text-[#6E6E66]">
              {isAdmin
                ? 'Manage courses, faculty assignments, and student enrollments.'
                : 'Courses assigned to your ABES Engineering College schedule.'}
            </p>
          </div>

          {isAdmin && (
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                setEditingCourse(null);
                setIsFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Course
            </Button>
          )}
        </div>

        {notice && <Alert variant="success" message={notice} className="mb-6" />}
        {error && <Alert variant="error" message={error} className="mb-6" />}

        <Card padding="p-5" className="mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
            <div className="lg:col-span-6">
              <Input
                id="courseSearch"
                label="Search"
                placeholder="Search by course name or code..."
                icon={Search}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>
            <div className="lg:col-span-3">
              <Select
                id="filterCourseDept"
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
                id="filterCourseSem"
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
            <div className="lg:col-span-1 flex justify-end">
              <Button
                variant="outline"
                size="md"
                onClick={() => {
                  setSearchInput('');
                  setDebouncedSearch('');
                  setDepartment('');
                  setSemester('');
                  setPage(1);
                }}
                disabled={!hasFilters}
                title="Reset filters"
                className="w-full lg:w-auto px-3"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>

        <Card padding="p-0" className="overflow-hidden">
          {isLoading ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-[#6E6E66]">
              <Loader2 className="h-6 w-6 animate-spin text-[#C76D4E]" />
              <p className="text-sm">Loading courses...</p>
            </div>
          ) : courses.length === 0 ? (
            <div className="py-16 px-6 text-center">
              <div className="mx-auto h-11 w-11 rounded-2xl bg-[#F7F4ED] border border-[#E5E0D5] flex items-center justify-center text-[#6E6E66] mb-3">
                <BookOpen className="h-5 w-5" />
              </div>
              <h2 className="text-base font-semibold text-[#252622]">
                No courses found
              </h2>
              <p className="mt-1 text-sm text-[#6E6E66]">
                {hasFilters
                  ? 'Try adjusting your search or filters.'
                  : 'No courses are currently available.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E0D5] bg-[#F7F4ED]/65 text-[11px] font-semibold uppercase tracking-wider text-[#6E6E66]">
                    <th className="py-3.5 px-5">Course</th>
                    <th className="py-3.5 px-4">Code</th>
                    <th className="py-3.5 px-4">Dept &amp; Sem</th>
                    <th className="py-3.5 px-4">Faculty</th>
                    <th className="py-3.5 px-4">Enrolled</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E0D5] text-sm">
                  {courses.map((course) => (
                    <tr
                      key={course._id}
                      className="hover:bg-[#F7F4ED]/50 transition-colors"
                    >
                      <td className="py-3.5 px-5">
                        <div className="font-semibold text-[#252622]">
                          {course.courseName}
                        </div>
                        <div className="text-xs text-[#6E6E66] truncate max-w-xs">
                          {course.duration}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs font-medium">
                        {course.courseCode}
                      </td>
                      <td className="py-3.5 px-4 text-[#6E6E66]">
                        {course.department} &middot; Sem {course.semester}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#252622]">
                        {course.assignedTeachers?.length > 0
                          ? course.assignedTeachers.map((t) => t.fullName).join(', ')
                          : 'Unassigned'}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#6E6E66]">
                        {course.enrolledStudents?.length || 0} students
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            STATUS_BADGE[course.status] || STATUS_BADGE.Active
                          }`}
                        >
                          {course.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            to={`/courses/${course._id}`}
                            className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-[#6E6E66] hover:text-[#252622] hover:bg-[#F7F4ED]"
                            title="View course"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          {isAdmin && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  setAssignModal({
                                    isOpen: true,
                                    course,
                                    mode: 'teachers',
                                  })
                                }
                                className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-[#6E6E66] hover:text-[#49553E] hover:bg-[#89977A]/15 cursor-pointer"
                                title="Assign faculty"
                              >
                                <UserCheck className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setAssignModal({
                                    isOpen: true,
                                    course,
                                    mode: 'students',
                                  })
                                }
                                className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-[#6E6E66] hover:text-[#7A5B1F] hover:bg-[#D5AD61]/20 cursor-pointer"
                                title="Enroll students"
                              >
                                <Users className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCourse(course);
                                  setIsFormOpen(true);
                                }}
                                className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-[#6E6E66] hover:text-[#C76D4E] hover:bg-[#C76D4E]/10 cursor-pointer"
                                title="Edit course"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setDeleteError('');
                                  setDeletingCourse(course);
                                }}
                                className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-[#6E6E66] hover:text-[#9B492E] hover:bg-[#C76D4E]/12 cursor-pointer"
                                title="Delete course"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </>
                          )}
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
                Showing <strong className="text-[#252622]">{courses.length}</strong> of{' '}
                <strong className="text-[#252622]">{pagination.total}</strong> courses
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

      <CourseFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        course={editingCourse}
        onSuccess={(data) => {
          setNotice(data.message || 'Course saved.');
          fetchCourses();
        }}
      />

      <CourseAssignModal
        isOpen={assignModal.isOpen}
        onClose={() => setAssignModal({ isOpen: false, course: null, mode: 'teachers' })}
        course={assignModal.course}
        mode={assignModal.mode}
        onSuccess={(data) => {
          setNotice(data.message || 'Course assignments updated.');
          fetchCourses();
        }}
      />

      <Modal
        isOpen={Boolean(deletingCourse)}
        onClose={() => setDeletingCourse(null)}
        title="Delete Course"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <Alert variant="error" message={deleteError} />
          <p className="text-sm text-[#252622]">
            Are you sure you want to delete{' '}
            <strong>{deletingCourse?.courseName}</strong> (
            <span className="font-mono text-xs">{deletingCourse?.courseCode}</span>)?
          </p>
          <div className="pt-4 border-t border-[#E5E0D5] flex justify-end gap-3">
            <Button variant="outline" onClick={() => setDeletingCourse(null)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleDelete} isLoading={isDeleting}>
              Delete Course
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
