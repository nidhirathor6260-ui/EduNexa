import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  GraduationCap,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Trash2,
  User,
} from 'lucide-react';
import PortalHeader from '../components/layout/PortalHeader.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Alert from '../components/ui/Alert.jsx';
import StudentFormModal from '../components/students/StudentFormModal.jsx';
import DeleteStudentModal from '../components/students/DeleteStudentModal.jsx';
import { studentService } from '../services/api.js';

const formatDate = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export default function StudentDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const fetchStudent = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await studentService.getById(id);
      setStudent(data.student);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load student profile.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchStudent();
  }, [fetchStudent]);

  return (
    <div className="min-h-screen bg-[#F7F4ED] text-[#252622]">
      <PortalHeader />

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="mb-6">
          <Link
            to="/admin/students"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6E6E66] hover:text-[#252622] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Student Directory
          </Link>
        </div>

        {notice && (
          <Alert variant="success" message={notice} className="mb-6" />
        )}

        {isLoading ? (
          <Card className="py-16 flex flex-col items-center justify-center gap-3 text-[#6E6E66]">
            <Loader2 className="h-6 w-6 animate-spin text-[#C76D4E]" />
            <p className="text-sm">Loading student details...</p>
          </Card>
        ) : error ? (
          <Alert variant="error" message={error} />
        ) : student ? (
          <div className="space-y-6">
            <Card>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  {student.profileImage ? (
                    <img
                      src={student.profileImage}
                      alt={student.fullName}
                      className="h-16 w-16 rounded-2xl object-cover border border-[#E5E0D5]"
                    />
                  ) : (
                    <div className="h-16 w-16 rounded-2xl bg-[#34372F] text-[#FFFDF7] flex items-center justify-center text-xl font-bold font-[Manrope]">
                      {student.fullName
                        .split(' ')
                        .map((part) => part[0])
                        .slice(0, 2)
                        .join('')
                        .toUpperCase()}
                    </div>
                  )}
                  <div>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#89977A]/18 text-[#49553E] mb-1.5">
                      {student.enrollmentStatus}
                    </span>
                    <h1 className="text-2xl font-bold tracking-tight">
                      {student.fullName}
                    </h1>
                    <p className="text-sm text-[#6E6E66] font-mono">
                      Roll No: {student.rollNumber}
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
                  <GraduationCap
                    className="h-4 w-4 text-[#C76D4E]"
                    aria-hidden="true"
                  />
                  <h2 className="text-base font-semibold">Academic Information</h2>
                </div>
                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between py-2 border-b border-[#E5E0D5]">
                    <dt className="text-[#6E6E66]">Department</dt>
                    <dd className="font-medium">{student.department}</dd>
                  </div>
                  <div className="flex justify-between py-2 border-b border-[#E5E0D5]">
                    <dt className="text-[#6E6E66]">Course</dt>
                    <dd className="font-medium">{student.course}</dd>
                  </div>
                  <div className="flex justify-between py-2 border-b border-[#E5E0D5]">
                    <dt className="text-[#6E6E66]">Current Semester</dt>
                    <dd className="font-medium">Semester {student.semester}</dd>
                  </div>
                  <div className="flex justify-between py-2">
                    <dt className="text-[#6E6E66]">Admission Date</dt>
                    <dd className="font-medium">
                      {formatDate(student.admissionDate)}
                    </dd>
                  </div>
                </dl>
              </Card>

              <Card>
                <div className="flex items-center gap-2 mb-4">
                  <User className="h-4 w-4 text-[#89977A]" aria-hidden="true" />
                  <h2 className="text-base font-semibold">Personal &amp; Contact</h2>
                </div>
                <dl className="space-y-3 text-sm">
                  <div className="flex items-center justify-between py-2 border-b border-[#E5E0D5] gap-4">
                    <dt className="text-[#6E6E66] inline-flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      Email
                    </dt>
                    <dd className="font-medium truncate">{student.email}</dd>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-[#E5E0D5]">
                    <dt className="text-[#6E6E66] inline-flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                      Phone
                    </dt>
                    <dd className="font-medium">{student.phone}</dd>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-[#E5E0D5]">
                    <dt className="text-[#6E6E66] inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      Date of Birth
                    </dt>
                    <dd className="font-medium">
                      {formatDate(student.dateOfBirth)} ({student.gender})
                    </dd>
                  </div>
                  <div className="flex items-start justify-between py-2 gap-4">
                    <dt className="text-[#6E6E66] inline-flex items-center gap-1.5 shrink-0">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      Address
                    </dt>
                    <dd className="font-medium text-right">{student.address}</dd>
                  </div>
                </dl>
              </Card>
            </div>
          </div>
        ) : null}
      </main>

      <StudentFormModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        student={student}
        onSuccess={(data) => {
          setStudent(data.student);
          setNotice(data.message || 'Student profile updated.');
        }}
      />

      <DeleteStudentModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        student={student}
        onDeleted={() => navigate('/admin/students', { replace: true })}
      />
    </div>
  );
}
