import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Loader2,
  UserCheck,
  Users,
} from 'lucide-react';
import PortalHeader from '../components/layout/PortalHeader.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Alert from '../components/ui/Alert.jsx';
import CourseAssignModal from '../components/courses/CourseAssignModal.jsx';
import { courseService } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function CourseDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';

  const [course, setCourse] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [assignModal, setAssignModal] = useState({
    isOpen: false,
    mode: 'teachers',
  });

  const fetchCourse = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await courseService.getById(id);
      setCourse(data.course);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load course details.');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchCourse();
  }, [fetchCourse]);

  return (
    <div className="min-h-screen bg-[#F7F4ED] text-[#252622]">
      <PortalHeader />

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="mb-6">
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6E6E66] hover:text-[#252622]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Courses
          </Link>
        </div>

        {notice && <Alert variant="success" message={notice} className="mb-6" />}

        {isLoading ? (
          <Card className="py-16 flex flex-col items-center justify-center gap-3 text-[#6E6E66]">
            <Loader2 className="h-6 w-6 animate-spin text-[#C76D4E]" />
            <p className="text-sm">Loading course details...</p>
          </Card>
        ) : error ? (
          <Alert variant="error" message={error} />
        ) : course ? (
          <div className="space-y-6">
            <Card>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#89977A]/18 text-[#49553E] mb-2">
                    {course.department} &middot; Semester {course.semester} &middot;{' '}
                    {course.status}
                  </span>
                  <h1 className="text-2xl font-bold tracking-tight">
                    {course.courseName}
                  </h1>
                  <p className="mt-1 text-xs font-mono text-[#6E6E66]">
                    Code: {course.courseCode} &middot; Duration: {course.duration}
                  </p>
                  <p className="mt-3 text-sm text-[#6E6E66] leading-relaxed">
                    {course.description}
                  </p>
                </div>

                {isAdmin && (
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setAssignModal({ isOpen: true, mode: 'teachers' })
                      }
                    >
                      <UserCheck className="h-4 w-4" />
                      Assign Faculty
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() =>
                        setAssignModal({ isOpen: true, mode: 'students' })
                      }
                    >
                      <Users className="h-4 w-4" />
                      Enroll Students
                    </Button>
                  </div>
                )}
              </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <div className="flex items-center gap-2 mb-4">
                  <BookOpen className="h-4 w-4 text-[#C76D4E]" />
                  <h2 className="text-base font-semibold">
                    Assigned Faculty ({course.assignedTeachers?.length || 0})
                  </h2>
                </div>
                {course.assignedTeachers?.length > 0 ? (
                  <ul className="divide-y divide-[#E5E0D5] text-sm">
                    {course.assignedTeachers.map((t) => (
                      <li key={t._id} className="py-3 flex justify-between">
                        <div>
                          <p className="font-medium">{t.fullName}</p>
                          <p className="text-xs text-[#6E6E66]">{t.email}</p>
                        </div>
                        <span className="font-mono text-xs text-[#6E6E66]">
                          {t.employeeId}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-[#6E6E66]">
                    No faculty assigned yet.
                  </p>
                )}
              </Card>

              <Card>
                <div className="flex items-center gap-2 mb-4">
                  <Users className="h-4 w-4 text-[#89977A]" />
                  <h2 className="text-base font-semibold">
                    Enrolled Students ({course.enrolledStudents?.length || 0})
                  </h2>
                </div>
                {course.enrolledStudents?.length > 0 ? (
                  <ul className="divide-y divide-[#E5E0D5] text-sm max-h-72 overflow-y-auto">
                    {course.enrolledStudents.map((s) => (
                      <li key={s._id} className="py-3 flex justify-between">
                        <div>
                          <p className="font-medium">{s.fullName}</p>
                          <p className="text-xs text-[#6E6E66]">{s.email}</p>
                        </div>
                        <span className="font-mono text-xs text-[#6E6E66]">
                          {s.rollNumber}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-[#6E6E66]">
                    No students enrolled yet.
                  </p>
                )}
              </Card>
            </div>
          </div>
        ) : null}
      </main>

      <CourseAssignModal
        isOpen={assignModal.isOpen}
        onClose={() => setAssignModal({ isOpen: false, mode: 'teachers' })}
        course={course}
        mode={assignModal.mode}
        onSuccess={(data) => {
          setNotice(data.message || 'Updated successfully.');
          fetchCourse();
        }}
      />
    </div>
  );
}
