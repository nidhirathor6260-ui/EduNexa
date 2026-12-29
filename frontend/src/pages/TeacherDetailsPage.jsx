import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  Calendar,
  Loader2,
  Mail,
  Pencil,
  Phone,
  Trash2,
} from 'lucide-react';
import PortalHeader from '../components/layout/PortalHeader.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Alert from '../components/ui/Alert.jsx';
import TeacherFormModal from '../components/teachers/TeacherFormModal.jsx';
import DeleteTeacherModal from '../components/teachers/DeleteTeacherModal.jsx';
import { teacherService } from '../services/api.js';

const formatDate = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export default function TeacherDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [teacher, setTeacher] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const fetchTeacher = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await teacherService.getById(id);
      setTeacher(data.teacher);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load faculty profile.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchTeacher();
  }, [fetchTeacher]);

  return (
    <div className="min-h-screen bg-[#F7F4ED] text-[#252622]">
      <PortalHeader />

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="mb-6">
          <Link
            to="/admin/teachers"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6E6E66] hover:text-[#252622] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Faculty Directory
          </Link>
        </div>

        {notice && <Alert variant="success" message={notice} className="mb-6" />}

        {isLoading ? (
          <Card className="py-16 flex flex-col items-center justify-center gap-3 text-[#6E6E66]">
            <Loader2 className="h-6 w-6 animate-spin text-[#C76D4E]" />
            <p className="text-sm">Loading faculty profile...</p>
          </Card>
        ) : error ? (
          <Alert variant="error" message={error} />
        ) : teacher ? (
          <div className="space-y-6">
            <Card>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-2xl bg-[#34372F] text-[#FFFDF7] flex items-center justify-center text-xl font-bold font-[Manrope]">
                    {teacher.fullName
                      .split(' ')
                      .map((part) => part[0])
                      .slice(0, 2)
                      .join('')
                      .toUpperCase()}
                  </div>
                  <div>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#89977A]/18 text-[#49553E] mb-1.5">
                      {teacher.employmentStatus}
                    </span>
                    <h1 className="text-2xl font-bold tracking-tight">
                      {teacher.fullName}
                    </h1>
                    <p className="text-sm text-[#6E6E66] font-mono">
                      Employee ID: {teacher.employeeId}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditOpen(true)}
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                    Edit
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setIsDeleteOpen(true)}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Delete
                  </Button>
                </div>
              </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <div className="flex items-center gap-2 mb-4">
                  <Briefcase className="h-4 w-4 text-[#C76D4E]" aria-hidden="true" />
                  <h2 className="text-base font-semibold">Faculty Details</h2>
                </div>
                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between py-2 border-b border-[#E5E0D5]">
                    <dt className="text-[#6E6E66]">Department</dt>
                    <dd className="font-medium">{teacher.department}</dd>
                  </div>
                  <div className="flex justify-between py-2 border-b border-[#E5E0D5]">
                    <dt className="text-[#6E6E66]">Qualification</dt>
                    <dd className="font-medium">{teacher.qualification}</dd>
                  </div>
                  <div className="flex justify-between py-2 border-b border-[#E5E0D5]">
                    <dt className="text-[#6E6E66]">Experience</dt>
                    <dd className="font-medium">{teacher.experience} years</dd>
                  </div>
                  <div className="flex justify-between py-2 border-b border-[#E5E0D5]">
                    <dt className="text-[#6E6E66] inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" /> Joining Date
                    </dt>
                    <dd className="font-medium">{formatDate(teacher.joiningDate)}</dd>
                  </div>
                  <div className="flex justify-between py-2 border-b border-[#E5E0D5]">
                    <dt className="text-[#6E6E66] inline-flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5" /> Email
                    </dt>
                    <dd className="font-medium">{teacher.email}</dd>
                  </div>
                  <div className="flex justify-between py-2">
                    <dt className="text-[#6E6E66] inline-flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5" /> Phone
                    </dt>
                    <dd className="font-medium">{teacher.phone}</dd>
                  </div>
                </dl>
              </Card>

              <Card>
                <div className="flex items-center gap-2 mb-4">
                  <BookOpen className="h-4 w-4 text-[#89977A]" aria-hidden="true" />
                  <h2 className="text-base font-semibold">Assigned Courses</h2>
                </div>
                {teacher.assignedCourses?.length > 0 ? (
                  <ul className="space-y-2.5">
                    {teacher.assignedCourses.map((course) => (
                      <li key={course._id}>
                        <Link
                          to={`/courses/${course._id}`}
                          className="flex items-center justify-between p-3 rounded-xl border border-[#E5E0D5] bg-[#F7F4ED]/50 hover:bg-[#F7F4ED] text-sm transition-colors"
                        >
                          <span className="font-medium">{course.courseName}</span>
                          <span className="font-mono text-xs text-[#6E6E66]">
                            {course.courseCode} &middot; Sem {course.semester}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-[#6E6E66]">
                    No courses assigned to this faculty member yet.
                  </p>
                )}
              </Card>
            </div>
          </div>
        ) : null}
      </main>

      <TeacherFormModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        teacher={teacher}
        onSuccess={(data) => {
          setTeacher(data.teacher);
          setNotice(data.message || 'Faculty profile updated.');
        }}
      />

      <DeleteTeacherModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        teacher={teacher}
        onDeleted={() => navigate('/admin/teachers', { replace: true })}
      />
    </div>
  );
}
