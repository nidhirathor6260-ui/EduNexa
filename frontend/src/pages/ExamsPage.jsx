import { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Plus,
  Trash2,
  ClipboardList,
  Loader2,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import PortalHeader from '../components/layout/PortalHeader.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import Select from '../components/ui/Select.jsx';
import Modal from '../components/ui/Modal.jsx';
import Alert from '../components/ui/Alert.jsx';
import { SEMESTER_OPTIONS } from '../components/students/StudentFormModal.jsx';
import { examService, courseService } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const EXAM_TYPES = ['Mid-Term', 'End-Term', 'Practical', 'Quiz', 'Internal'];

export default function ExamsPage() {
  const { user } = useAuth();
  const isStaff = user?.role === 'Admin' || user?.role === 'Teacher';
  const isAdmin = user?.role === 'Admin';

  const [exams, setExams] = useState([]);
  const [myResults, setMyResults] = useState([]);
  const [mySummary, setMySummary] = useState({ total: 0, avgPercentage: 0 });
  const [courses, setCourses] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Create Exam Modal
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [examForm, setExamForm] = useState({
    examName: '',
    courseId: '',
    subject: '',
    examType: 'Mid-Term',
    examDate: '',
    maxMarks: '100',
    semester: '1',
  });
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  // Marks Entry Modal
  const [marksTarget, setMarksTarget] = useState(null);
  const [roster, setRoster] = useState([]);
  const [marksDrafts, setMarksDrafts] = useState({});
  const [marksSummary, setMarksSummary] = useState(null);
  const [marksLoading, setMarksLoading] = useState(false);
  const [isSavingMarks, setIsSavingMarks] = useState(false);
  const [marksError, setMarksError] = useState('');

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      if (isStaff) {
        const [examRes, courseRes] = await Promise.all([
          examService.getAll(),
          courseService.getAll({ limit: 50 }),
        ]);
        setExams(examRes.exams || []);
        const courseList = courseRes.courses || [];
        setCourses(courseList);
        if (courseList.length > 0 && !examForm.courseId) {
          setExamForm((p) => ({ ...p, courseId: courseList[0]._id }));
        }
      } else {
        const res = await examService.getMyResults();
        setMyResults(res.results || []);
        setMySummary(res.summary || { total: 0, avgPercentage: 0 });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load examination data.');
    } finally {
      setIsLoading(false);
    }
  }, [isStaff, examForm.courseId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateExam = async (e) => {
    e.preventDefault();
    if (!examForm.examName.trim() || !examForm.courseId || !examForm.subject.trim() || !examForm.examDate) {
      setCreateError('Please complete all required examination fields.');
      return;
    }

    setIsCreating(true);
    setCreateError('');
    try {
      const data = await examService.create({
        ...examForm,
        maxMarks: Number(examForm.maxMarks),
        semester: Number(examForm.semester),
      });
      setNotice(data.message || 'Examination created.');
      setIsCreateOpen(false);
      setExamForm((p) => ({ ...p, examName: '', subject: '', examDate: '' }));
      loadData();
    } catch (err) {
      setCreateError(err.response?.data?.message || 'Failed to create exam.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleTogglePublish = async (exam) => {
    try {
      const data = await examService.togglePublish(exam._id, !exam.isPublished);
      setNotice(data.message);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update publish status.');
    }
  };

  const handleDeleteExam = async (id) => {
    try {
      await examService.remove(id);
      setNotice('Examination deleted.');
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete examination.');
    }
  };

  const openMarksModal = async (exam) => {
    setMarksTarget(exam);
    setMarksLoading(true);
    setMarksError('');
    try {
      const [courseRes, resData] = await Promise.all([
        courseService.getById(exam.course?._id || exam.course),
        examService.getResults(exam._id),
      ]);
      const students = courseRes.course?.enrolledStudents || [];
      setRoster(students);
      setMarksSummary(resData.summary || null);

      const existingMap = {};
      for (const r of resData.results || []) {
        const sid = r.student?._id || r.student;
        existingMap[sid] = {
          obtainedMarks: String(r.obtainedMarks),
          remarks: r.remarks || '',
          grade: r.grade,
        };
      }

      const drafts = {};
      for (const s of students) {
        drafts[s._id] = existingMap[s._id] || {
          obtainedMarks: '',
          remarks: '',
          grade: '',
        };
      }
      setMarksDrafts(drafts);
    } catch (err) {
      setMarksError(err.response?.data?.message || 'Unable to load marks sheet.');
    } finally {
      setMarksLoading(false);
    }
  };

  const handleSaveMarks = async (e) => {
    e.preventDefault();
    if (!marksTarget) return;

    const entries = roster
      .filter((s) => marksDrafts[s._id]?.obtainedMarks !== '')
      .map((s) => ({
        studentId: s._id,
        obtainedMarks: Number(marksDrafts[s._id].obtainedMarks),
        remarks: marksDrafts[s._id].remarks || '',
      }));

    if (entries.length === 0) {
      setMarksError('Enter marks for at least one student.');
      return;
    }

    setIsSavingMarks(true);
    setMarksError('');
    try {
      const data = await examService.saveResults(marksTarget._id, entries);
      setNotice(data.message || 'Marks saved.');
      setMarksTarget(null);
      loadData();
    } catch (err) {
      setMarksError(err.response?.data?.message || 'Failed to save marks.');
    } finally {
      setIsSavingMarks(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F4ED] text-[#252622]">
      <PortalHeader />

      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#89977A]">
              Academic Assessments
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">
              {isStaff ? 'Examinations & Results' : 'My Examination Results'}
            </h1>
            <p className="mt-1.5 text-sm text-[#6E6E66]">
              {isStaff
                ? 'Schedule examinations, record student marks, and publish official results.'
                : 'View your published subject-wise marks, percentages, and grades.'}
            </p>
          </div>

          {isStaff && (
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                setCreateError('');
                setIsCreateOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Create Examination
            </Button>
          )}
        </div>

        {notice && <Alert variant="success" message={notice} className="mb-6" />}
        {error && <Alert variant="error" message={error} className="mb-6" />}

        {isLoading ? (
          <Card className="py-16 flex flex-col items-center justify-center gap-3 text-[#6E6E66]">
            <Loader2 className="h-6 w-6 animate-spin text-[#C76D4E]" />
            <p className="text-sm">Loading examination records...</p>
          </Card>
        ) : isStaff ? (
          exams.length === 0 ? (
            <Card className="py-16 text-center">
              <Award className="h-8 w-8 mx-auto text-[#6E6E66] mb-3" />
              <h2 className="text-base font-semibold">No examinations scheduled</h2>
              <p className="mt-1 text-sm text-[#6E6E66]">
                Create an examination to begin recording marks.
              </p>
            </Card>
          ) : (
            <Card padding="p-0" className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#E5E0D5] bg-[#F7F4ED]/65 text-[11px] font-semibold uppercase tracking-wider text-[#6E6E66]">
                      <th className="py-3.5 px-5">Examination</th>
                      <th className="py-3.5 px-4">Course &amp; Subject</th>
                      <th className="py-3.5 px-4">Date</th>
                      <th className="py-3.5 px-4">Max Marks</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E0D5]">
                    {exams.map((exam) => (
                      <tr key={exam._id} className="hover:bg-[#F7F4ED]/50">
                        <td className="py-3.5 px-5">
                          <div className="font-semibold">{exam.examName}</div>
                          <div className="text-xs text-[#6E6E66]">
                            {exam.examType} &middot; Sem {exam.semester}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-medium">
                            {exam.course?.courseCode}
                          </div>
                          <div className="text-xs text-[#6E6E66]">
                            {exam.subject}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs">
                          {new Date(exam.examDate).toLocaleDateString('en-IN')}
                        </td>
                        <td className="py-3.5 px-4">{exam.maxMarks}</td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              exam.isPublished
                                ? 'bg-[#89977A]/18 text-[#49553E]'
                                : 'bg-[#D5AD61]/22 text-[#7A5B1F]'
                            }`}
                          >
                            {exam.isPublished ? (
                              <>
                                <CheckCircle2 className="h-3 w-3" /> Published
                              </>
                            ) : (
                              'Draft'
                            )}
                          </span>
                        </td>
                        <td className="py-3.5 px-5">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openMarksModal(exam)}
                            >
                              <ClipboardList className="h-3.5 w-3.5" />
                              Marks
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleTogglePublish(exam)}
                            >
                              {exam.isPublished ? 'Unpublish' : 'Publish'}
                            </Button>
                            {isAdmin && (
                              <button
                                type="button"
                                onClick={() => handleDeleteExam(exam._id)}
                                className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-[#6E6E66] hover:text-[#9B492E] hover:bg-[#C76D4E]/12 cursor-pointer"
                                title="Delete exam"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Card padding="p-5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6E6E66]">
                  Published Assessments
                </span>
                <p className="mt-2 text-2xl font-bold font-[Manrope]">
                  {mySummary.total}
                </p>
              </Card>
              <Card padding="p-5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6E6E66]">
                  Overall Average
                </span>
                <p className="mt-2 text-2xl font-bold font-[Manrope] text-[#49553E]">
                  {mySummary.avgPercentage}%
                </p>
              </Card>
            </div>

            {myResults.length === 0 ? (
              <Card className="py-14 text-center">
                <Award className="h-8 w-8 mx-auto text-[#6E6E66] mb-3" />
                <h2 className="text-base font-semibold">No published results yet</h2>
                <p className="mt-1 text-sm text-[#6E6E66]">
                  Results appear here once published by your faculty or registrar.
                </p>
              </Card>
            ) : (
              <Card padding="p-0" className="overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-[#E5E0D5] bg-[#F7F4ED]/65 text-[11px] font-semibold uppercase tracking-wider text-[#6E6E66]">
                        <th className="py-3.5 px-5">Examination</th>
                        <th className="py-3.5 px-4">Course &amp; Subject</th>
                        <th className="py-3.5 px-4">Marks</th>
                        <th className="py-3.5 px-4">Percentage</th>
                        <th className="py-3.5 px-4">Grade</th>
                        <th className="py-3.5 px-5">Remarks</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E0D5]">
                      {myResults.map((r) => (
                        <tr key={r._id}>
                          <td className="py-3.5 px-5 font-semibold">
                            {r.examination?.examName}
                          </td>
                          <td className="py-3.5 px-4">
                            {r.examination?.course?.courseCode} &middot;{' '}
                            {r.examination?.subject}
                          </td>
                          <td className="py-3.5 px-4 font-mono">
                            {r.obtainedMarks} / {r.maxMarks}
                          </td>
                          <td className="py-3.5 px-4">{r.percentage}%</td>
                          <td className="py-3.5 px-4">
                            <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#89977A]/18 text-[#49553E]">
                              {r.grade}
                            </span>
                          </td>
                          <td className="py-3.5 px-5 text-xs text-[#6E6E66]">
                            {r.remarks || '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}
          </div>
        )}
      </main>

      {/* Create Examination Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Create Examination"
        subtitle="Schedule an assessment for an ABES Engineering College course"
      >
        <form onSubmit={handleCreateExam} className="space-y-4">
          <Alert variant="error" message={createError} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              id="examName"
              label="Examination Name"
              placeholder="e.g. Mid-Semester Exam Fall 2026"
              value={examForm.examName}
              onChange={(e) =>
                setExamForm((p) => ({ ...p, examName: e.target.value }))
              }
            />
            <Input
              id="examSubject"
              label="Subject"
              placeholder="e.g. Data Structures"
              value={examForm.subject}
              onChange={(e) =>
                setExamForm((p) => ({ ...p, subject: e.target.value }))
              }
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              id="examCourse"
              label="Course"
              options={courses.map((c) => ({
                value: c._id,
                label: `${c.courseCode} — ${c.courseName}`,
              }))}
              value={examForm.courseId}
              onChange={(e) =>
                setExamForm((p) => ({ ...p, courseId: e.target.value }))
              }
            />
            <Select
              id="examType"
              label="Examination Type"
              options={EXAM_TYPES}
              value={examForm.examType}
              onChange={(e) =>
                setExamForm((p) => ({ ...p, examType: e.target.value }))
              }
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              id="examDate"
              type="date"
              label="Exam Date"
              value={examForm.examDate}
              onChange={(e) =>
                setExamForm((p) => ({ ...p, examDate: e.target.value }))
              }
            />
            <Input
              id="examMaxMarks"
              type="number"
              min="1"
              max="1000"
              label="Max Marks"
              value={examForm.maxMarks}
              onChange={(e) =>
                setExamForm((p) => ({ ...p, maxMarks: e.target.value }))
              }
            />
            <Select
              id="examSemester"
              label="Semester"
              options={SEMESTER_OPTIONS}
              value={examForm.semester}
              onChange={(e) =>
                setExamForm((p) => ({ ...p, semester: e.target.value }))
              }
            />
          </div>

          <div className="pt-4 border-t border-[#E5E0D5] flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isCreating}>
              Create Examination
            </Button>
          </div>
        </form>
      </Modal>

      {/* Marks Entry Modal */}
      <Modal
        isOpen={Boolean(marksTarget)}
        onClose={() => setMarksTarget(null)}
        title="Enter Examination Marks"
        subtitle={
          marksTarget
            ? `${marksTarget.examName} (Max ${marksTarget.maxMarks} marks)`
            : ''
        }
      >
        {marksLoading ? (
          <div className="py-10 flex items-center justify-center gap-2 text-sm text-[#6E6E66]">
            <Loader2 className="h-4 w-4 animate-spin text-[#C76D4E]" />
            <span>Loading enrolled students...</span>
          </div>
        ) : (
          <form onSubmit={handleSaveMarks} className="space-y-4">
            <Alert variant="error" message={marksError} />

            {marksTarget?.isPublished && !isAdmin && (
              <Alert
                variant="warning"
                message="Results are published and locked. Only an Administrator can modify published marks."
              />
            )}

            {marksSummary && marksSummary.total > 0 && (
              <div className="flex flex-wrap gap-4 text-xs bg-[#F7F4ED] p-3 rounded-xl">
                <span>
                  Graded: <strong>{marksSummary.total}</strong>
                </span>
                <span>
                  Average: <strong>{marksSummary.avgPercentage}%</strong>
                </span>
                <span>
                  Pass Rate: <strong>{marksSummary.passRate}%</strong>
                </span>
              </div>
            )}

            {roster.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#6E6E66]">
                No students enrolled in this course.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {roster.map((s) => {
                  const draft = marksDrafts[s._id] || {
                    obtainedMarks: '',
                    remarks: '',
                    grade: '',
                  };
                  const locked = marksTarget?.isPublished && !isAdmin;
                  return (
                    <div
                      key={s._id}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-2.5 rounded-xl border border-[#E5E0D5]"
                    >
                      <div className="sm:col-span-5">
                        <p className="text-sm font-medium">{s.fullName}</p>
                        <p className="text-xs font-mono text-[#6E6E66]">
                          {s.rollNumber}
                        </p>
                      </div>
                      <input
                        type="number"
                        min="0"
                        max={marksTarget?.maxMarks || 100}
                        disabled={locked}
                        placeholder={`0-${marksTarget?.maxMarks || 100}`}
                        value={draft.obtainedMarks}
                        onChange={(e) =>
                          setMarksDrafts((p) => ({
                            ...p,
                            [s._id]: { ...draft, obtainedMarks: e.target.value },
                          }))
                        }
                        className="sm:col-span-3 h-9 rounded-lg border border-[#E5E0D5] bg-[#FFFDF7] px-3 text-xs"
                      />
                      <input
                        type="text"
                        disabled={locked}
                        placeholder="Remarks..."
                        value={draft.remarks}
                        onChange={(e) =>
                          setMarksDrafts((p) => ({
                            ...p,
                            [s._id]: { ...draft, remarks: e.target.value },
                          }))
                        }
                        className="sm:col-span-4 h-9 rounded-lg border border-[#E5E0D5] bg-[#FFFDF7] px-3 text-xs"
                      />
                    </div>
                  );
                })}
              </div>
            )}

            <div className="pt-4 border-t border-[#E5E0D5] flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setMarksTarget(null)}
              >
                Close
              </Button>
              {!(marksTarget?.isPublished && !isAdmin) && roster.length > 0 && (
                <Button type="submit" variant="primary" isLoading={isSavingMarks}>
                  {marksTarget?.isPublished && <Lock className="h-3.5 w-3.5" />}
                  Save Results
                </Button>
              )}
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
