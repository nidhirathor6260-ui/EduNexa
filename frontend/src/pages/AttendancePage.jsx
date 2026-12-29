import { useCallback, useEffect, useState } from 'react';
import { CalendarCheck, Loader2, CheckCircle2 } from 'lucide-react';
import PortalHeader from '../components/layout/PortalHeader.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import Select from '../components/ui/Select.jsx';
import Alert from '../components/ui/Alert.jsx';
import { attendanceService, courseService } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const STATUS_BADGE = {
  Present: 'bg-[#89977A]/18 text-[#49553E]',
  Late: 'bg-[#D5AD61]/22 text-[#7A5B1F]',
  Absent: 'bg-[#C76D4E]/15 text-[#9B492E]',
};

export default function AttendancePage() {
  const { user } = useAuth();
  const isStaff = user?.role === 'Admin' || user?.role === 'Teacher';

  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0]
  );

  const [enrolledStudents, setEnrolledStudents] = useState([]);
  const [attendanceMap, setAttendanceMap] = useState({});
  const [history, setHistory] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    present: 0,
    late: 0,
    absent: 0,
    percentage: 0,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadInitial = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      if (isStaff) {
        const courseData = await courseService.getAll({ limit: 50 });
        const list = courseData.courses || [];
        setCourses(list);
        if (list.length > 0) {
          setSelectedCourseId((prev) => prev || list[0]._id);
        }
      } else {
        const attData = await attendanceService.getAll();
        setHistory(attData.records || []);
        setSummary(
          attData.summary || {
            total: 0,
            present: 0,
            late: 0,
            absent: 0,
            percentage: 0,
          }
        );
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load attendance.');
    } finally {
      setIsLoading(false);
    }
  }, [isStaff]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  const loadCourseRosterAndAttendance = useCallback(async () => {
    if (!isStaff || !selectedCourseId) return;
    setError('');
    try {
      const [courseRes, attRes] = await Promise.all([
        courseService.getById(selectedCourseId),
        attendanceService.getByCourse(selectedCourseId, { date: selectedDate }),
      ]);

      const students = courseRes.course?.enrolledStudents || [];
      setEnrolledStudents(students);

      const existingMap = {};
      for (const rec of attRes.records || []) {
        const sid = rec.student?._id || rec.student;
        existingMap[sid] = {
          status: rec.status,
          remarks: rec.remarks || '',
        };
      }

      const initialMap = {};
      for (const s of students) {
        initialMap[s._id] = existingMap[s._id] || {
          status: 'Present',
          remarks: '',
        };
      }
      setAttendanceMap(initialMap);

      const histRes = await attendanceService.getByCourse(selectedCourseId);
      setHistory(histRes.records || []);
      setSummary(
        histRes.summary || {
          total: 0,
          present: 0,
          late: 0,
          absent: 0,
          percentage: 0,
        }
      );
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load course attendance.'
      );
    }
  }, [isStaff, selectedCourseId, selectedDate]);

  useEffect(() => {
    loadCourseRosterAndAttendance();
  }, [loadCourseRosterAndAttendance]);

  const handleStatusChange = (studentId, status) => {
    setAttendanceMap((prev) => ({
      ...prev,
      [studentId]: { ...(prev[studentId] || {}), status },
    }));
  };

  const handleRemarksChange = (studentId, remarks) => {
    setAttendanceMap((prev) => ({
      ...prev,
      [studentId]: { ...(prev[studentId] || { status: 'Present' }), remarks },
    }));
  };

  const handleSubmitAttendance = async (e) => {
    e.preventDefault();
    if (!selectedCourseId || enrolledStudents.length === 0) return;

    setIsSaving(true);
    setError('');
    setNotice('');
    try {
      const records = enrolledStudents.map((s) => ({
        studentId: s._id,
        status: attendanceMap[s._id]?.status || 'Present',
        remarks: attendanceMap[s._id]?.remarks || '',
      }));

      const data = await attendanceService.mark({
        courseId: selectedCourseId,
        date: selectedDate,
        records,
      });
      setNotice(data.message || 'Attendance submitted successfully.');
      loadCourseRosterAndAttendance();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to save attendance records.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F4ED] text-[#252622]">
      <PortalHeader />

      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#89977A]">
            Academic Attendance
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            {isStaff ? 'Attendance Management' : 'My Attendance'}
          </h1>
          <p className="mt-1.5 text-sm text-[#6E6E66]">
            {isStaff
              ? 'Mark daily attendance for enrolled students and review course history.'
              : 'Review your course-wise attendance records and overall percentage.'}
          </p>
        </div>

        {notice && <Alert variant="success" message={notice} className="mb-6" />}
        {error && <Alert variant="error" message={error} className="mb-6" />}

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card padding="p-5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6E6E66]">
              Attendance Rate
            </span>
            <p className="mt-2 text-2xl font-bold font-[Manrope] text-[#252622]">
              {summary.percentage}%
            </p>
          </Card>
          <Card padding="p-5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6E6E66]">
              Present
            </span>
            <p className="mt-2 text-2xl font-bold font-[Manrope] text-[#49553E]">
              {summary.present}
            </p>
          </Card>
          <Card padding="p-5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6E6E66]">
              Late
            </span>
            <p className="mt-2 text-2xl font-bold font-[Manrope] text-[#7A5B1F]">
              {summary.late}
            </p>
          </Card>
          <Card padding="p-5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6E6E66]">
              Absent
            </span>
            <p className="mt-2 text-2xl font-bold font-[Manrope] text-[#9B492E]">
              {summary.absent}
            </p>
          </Card>
        </div>

        {isLoading ? (
          <Card className="py-16 flex flex-col items-center justify-center gap-3 text-[#6E6E66]">
            <Loader2 className="h-6 w-6 animate-spin text-[#C76D4E]" />
            <p className="text-sm">Loading attendance data...</p>
          </Card>
        ) : (
          <div className="space-y-8">
            {isStaff && (
              <Card>
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E5E0D5]">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1 max-w-xl">
                    <Select
                      id="attCourse"
                      label="Select Course"
                      options={courses.map((c) => ({
                        value: c._id,
                        label: `${c.courseCode} — ${c.courseName}`,
                      }))}
                      placeholder={
                        courses.length === 0 ? 'No courses assigned' : undefined
                      }
                      value={selectedCourseId}
                      onChange={(e) => setSelectedCourseId(e.target.value)}
                    />
                    <Input
                      id="attDate"
                      type="date"
                      label="Attendance Date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                    />
                  </div>
                </div>

                {enrolledStudents.length === 0 ? (
                  <p className="py-10 text-center text-sm text-[#6E6E66]">
                    No students enrolled in the selected course yet.
                  </p>
                ) : (
                  <form onSubmit={handleSubmitAttendance} className="mt-5">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-[#E5E0D5] text-[11px] font-semibold uppercase tracking-wider text-[#6E6E66]">
                            <th className="py-3 pr-4">Student</th>
                            <th className="py-3 px-4">Roll No.</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 pl-4">Remarks</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E0D5] text-sm">
                          {enrolledStudents.map((s) => {
                            const current = attendanceMap[s._id] || {
                              status: 'Present',
                              remarks: '',
                            };
                            return (
                              <tr key={s._id}>
                                <td className="py-3 pr-4 font-medium">
                                  {s.fullName}
                                </td>
                                <td className="py-3 px-4 font-mono text-xs text-[#6E6E66]">
                                  {s.rollNumber}
                                </td>
                                <td className="py-3 px-4">
                                  <div className="inline-flex rounded-lg border border-[#E5E0D5] overflow-hidden">
                                    {['Present', 'Late', 'Absent'].map((st) => (
                                      <button
                                        key={st}
                                        type="button"
                                        onClick={() =>
                                          handleStatusChange(s._id, st)
                                        }
                                        className={[
                                          'px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                                          current.status === st
                                            ? 'bg-[#34372F] text-[#FFFDF7]'
                                            : 'bg-[#FFFDF7] text-[#6E6E66] hover:bg-[#F7F4ED]',
                                        ].join(' ')}
                                      >
                                        {st}
                                      </button>
                                    ))}
                                  </div>
                                </td>
                                <td className="py-3 pl-4">
                                  <input
                                    type="text"
                                    placeholder="Optional remarks..."
                                    value={current.remarks}
                                    onChange={(e) =>
                                      handleRemarksChange(s._id, e.target.value)
                                    }
                                    className="w-full h-9 rounded-lg border border-[#E5E0D5] bg-[#FFFDF7] px-3 text-xs focus:outline-none focus:border-[#C76D4E]"
                                  />
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#E5E0D5] flex justify-end">
                      <Button
                        type="submit"
                        variant="primary"
                        isLoading={isSaving}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Save Attendance
                      </Button>
                    </div>
                  </form>
                )}
              </Card>
            )}

            <Card padding="p-0" className="overflow-hidden">
              <div className="px-6 py-4 border-b border-[#E5E0D5] flex items-center gap-2">
                <CalendarCheck className="h-4 w-4 text-[#C76D4E]" />
                <h2 className="text-base font-semibold">Attendance History</h2>
              </div>
              {history.length === 0 ? (
                <p className="py-12 text-center text-sm text-[#6E6E66]">
                  No attendance records recorded yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-[#E5E0D5] bg-[#F7F4ED]/65 text-[11px] font-semibold uppercase tracking-wider text-[#6E6E66]">
                        <th className="py-3 px-5">Date</th>
                        {isStaff ? (
                          <th className="py-3 px-4">Student</th>
                        ) : (
                          <th className="py-3 px-4">Course</th>
                        )}
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-5">Remarks</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E0D5]">
                      {history.map((rec) => (
                        <tr key={rec._id}>
                          <td className="py-3 px-5 font-mono text-xs">
                            {new Date(rec.date).toLocaleDateString('en-IN')}
                          </td>
                          <td className="py-3 px-4">
                            {isStaff ? (
                              <span>
                                {rec.student?.fullName}{' '}
                                <span className="font-mono text-xs text-[#6E6E66]">
                                  ({rec.student?.rollNumber})
                                </span>
                              </span>
                            ) : (
                              <span>
                                {rec.course?.courseCode} — {rec.course?.courseName}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                STATUS_BADGE[rec.status] || STATUS_BADGE.Present
                              }`}
                            >
                              {rec.status}
                            </span>
                          </td>
                          <td className="py-3 px-5 text-xs text-[#6E6E66]">
                            {rec.remarks || '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
