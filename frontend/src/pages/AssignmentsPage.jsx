import { useCallback, useEffect, useState } from 'react';
import {
  FileText,
  Plus,
  Trash2,
  Upload,
  Download,
  CheckCircle2,
  Loader2,
  ClipboardCheck,
} from 'lucide-react';
import PortalHeader from '../components/layout/PortalHeader.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import Select from '../components/ui/Select.jsx';
import Modal from '../components/ui/Modal.jsx';
import Alert from '../components/ui/Alert.jsx';
import {
  assignmentService,
  courseService,
  getFileUrl,
} from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function AssignmentsPage() {
  const { user } = useAuth();
  const isStaff = user?.role === 'Admin' || user?.role === 'Teacher';

  const [assignments, setAssignments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [courseFilter, setCourseFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Create Assignment Modal
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    title: '',
    description: '',
    courseId: '',
    dueDate: '',
    maxMarks: '100',
    allowResubmission: false,
  });
  const [createFile, setCreateFile] = useState(null);
  const [isSubmittingCreate, setIsSubmittingCreate] = useState(false);
  const [createError, setCreateError] = useState('');

  // Student Submission Modal
  const [submitTarget, setSubmitTarget] = useState(null);
  const [submitFile, setSubmitFile] = useState(null);
  const [isSubmittingFile, setIsSubmittingFile] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Staff Submissions & Evaluation Modal
  const [evalTarget, setEvalTarget] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [evalLoading, setEvalLoading] = useState(false);
  const [evalDrafts, setEvalDrafts] = useState({});
  const [savingEvalId, setSavingEvalId] = useState(null);

  const fetchAll = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const params = {};
      if (courseFilter) params.courseId = courseFilter;

      const [assRes, courseRes] = await Promise.all([
        assignmentService.getAll(params),
        courseService.getAll({ limit: 50 }),
      ]);
      setAssignments(assRes.assignments || []);
      const courseList = courseRes.courses || [];
      setCourses(courseList);
      if (courseList.length > 0 && !createForm.courseId) {
        setCreateForm((prev) => ({ ...prev, courseId: courseList[0]._id }));
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load assignments.');
    } finally {
      setIsLoading(false);
    }
  }, [courseFilter, createForm.courseId]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!createForm.title.trim() || !createForm.courseId || !createForm.dueDate) {
      setCreateError('Please fill in title, course, and due date.');
      return;
    }

    setIsSubmittingCreate(true);
    setCreateError('');
    try {
      const fd = new FormData();
      fd.append('title', createForm.title.trim());
      fd.append('description', createForm.description.trim() || 'See attached instructions.');
      fd.append('courseId', createForm.courseId);
      fd.append('dueDate', createForm.dueDate);
      fd.append('maxMarks', createForm.maxMarks);
      fd.append('allowResubmission', String(createForm.allowResubmission));
      if (createFile) fd.append('attachment', createFile);

      const data = await assignmentService.create(fd);
      setNotice(data.message || 'Assignment created.');
      setIsCreateOpen(false);
      setCreateForm((prev) => ({
        ...prev,
        title: '',
        description: '',
        dueDate: '',
      }));
      setCreateFile(null);
      fetchAll();
    } catch (err) {
      setCreateError(
        err.response?.data?.message || 'Failed to create assignment.'
      );
    } finally {
      setIsSubmittingCreate(false);
    }
  };

  const handleDeleteAssignment = async (id) => {
    try {
      await assignmentService.remove(id);
      setNotice('Assignment deleted.');
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete assignment.');
    }
  };

  const handleStudentSubmit = async (e) => {
    e.preventDefault();
    if (!submitTarget || !submitFile) {
      setSubmitError('Please select a file to upload.');
      return;
    }
    setIsSubmittingFile(true);
    setSubmitError('');
    try {
      const fd = new FormData();
      fd.append('file', submitFile);
      const data = await assignmentService.submit(submitTarget._id, fd);
      setNotice(data.message || 'Assignment submitted.');
      setSubmitTarget(null);
      setSubmitFile(null);
      fetchAll();
    } catch (err) {
      setSubmitError(
        err.response?.data?.message || 'Failed to submit assignment.'
      );
    } finally {
      setIsSubmittingFile(false);
    }
  };

  const openEvaluations = async (assignment) => {
    setEvalTarget(assignment);
    setEvalLoading(true);
    try {
      const data = await assignmentService.getSubmissions(assignment._id);
      const list = data.submissions || [];
      setSubmissions(list);
      const drafts = {};
      for (const s of list) {
        drafts[s._id] = {
          marks: s.marks ?? '',
          feedback: s.feedback || '',
        };
      }
      setEvalDrafts(drafts);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load submissions.');
      setEvalTarget(null);
    } finally {
      setEvalLoading(false);
    }
  };

  const handleEvaluate = async (submissionId) => {
    const draft = evalDrafts[submissionId];
    if (!draft || draft.marks === '') return;

    setSavingEvalId(submissionId);
    try {
      const data = await assignmentService.evaluate(submissionId, {
        marks: Number(draft.marks),
        feedback: draft.feedback,
      });
      setSubmissions((prev) =>
        prev.map((s) => (s._id === submissionId ? data.submission : s))
      );
      setNotice('Submission evaluated.');
    } catch (err) {
      setError(err.response?.data?.message || 'Evaluation failed.');
    } finally {
      setSavingEvalId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F4ED] text-[#252622]">
      <PortalHeader />

      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#89977A]">
              Coursework &amp; Evaluations
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">
              Assignments
            </h1>
            <p className="mt-1.5 text-sm text-[#6E6E66]">
              {isStaff
                ? 'Publish coursework, manage deadlines, and evaluate student submissions.'
                : 'View instructions, upload submissions, and check faculty feedback.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="w-52">
              <Select
                id="assCourseFilter"
                placeholder="All Courses"
                options={courses.map((c) => ({
                  value: c._id,
                  label: `${c.courseCode} — ${c.courseName}`,
                }))}
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
              />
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
                New Assignment
              </Button>
            )}
          </div>
        </div>

        {notice && <Alert variant="success" message={notice} className="mb-6" />}
        {error && <Alert variant="error" message={error} className="mb-6" />}

        {isLoading ? (
          <Card className="py-16 flex flex-col items-center justify-center gap-3 text-[#6E6E66]">
            <Loader2 className="h-6 w-6 animate-spin text-[#C76D4E]" />
            <p className="text-sm">Loading assignments...</p>
          </Card>
        ) : assignments.length === 0 ? (
          <Card className="py-16 text-center">
            <FileText className="h-8 w-8 mx-auto text-[#6E6E66] mb-3" />
            <h2 className="text-base font-semibold">No assignments found</h2>
            <p className="mt-1 text-sm text-[#6E6E66]">
              {isStaff
                ? 'Create an assignment for one of your courses.'
                : 'No assignments have been posted for your enrolled courses yet.'}
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {assignments.map((a) => {
              const due = new Date(a.dueDate);
              const mySub = a.mySubmission;
              return (
                <Card key={a._id} className="flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#89977A]/18 text-[#49553E]">
                        {a.course?.courseCode} &middot; Max {a.maxMarks} marks
                      </span>
                      <span className="text-xs font-mono text-[#6E6E66]">
                        Due {due.toLocaleDateString('en-IN')}
                      </span>
                    </div>
                    <h2 className="mt-3 text-lg font-bold text-[#252622]">
                      {a.title}
                    </h2>
                    <p className="mt-2 text-sm text-[#6E6E66] leading-relaxed">
                      {a.description}
                    </p>

                    {a.attachment?.url && (
                      <a
                        href={getFileUrl(a.attachment.url)}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#C76D4E] hover:underline"
                      >
                        <Download className="h-3.5 w-3.5" />
                        {a.attachment.originalName || 'Download Attachment'}
                      </a>
                    )}
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#E5E0D5] flex flex-wrap items-center justify-between gap-3">
                    {isStaff ? (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEvaluations(a)}
                        >
                          <ClipboardCheck className="h-4 w-4" />
                          Submissions
                        </Button>
                        <button
                          type="button"
                          onClick={() => handleDeleteAssignment(a._id)}
                          className="h-8 px-2.5 rounded-lg text-xs text-[#9B492E] hover:bg-[#C76D4E]/10 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </>
                    ) : mySub ? (
                      <div className="w-full space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="inline-flex items-center gap-1 font-semibold text-[#49553E]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Status: {mySub.status}
                          </span>
                          {mySub.marks !== null && (
                            <span className="font-bold text-[#252622]">
                              Score: {mySub.marks} / {a.maxMarks}
                            </span>
                          )}
                        </div>
                        {mySub.feedback && (
                          <p className="text-xs text-[#6E6E66] bg-[#F7F4ED] p-2.5 rounded-lg">
                            Feedback: {mySub.feedback}
                          </p>
                        )}
                        {a.allowResubmission && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSubmitError('');
                              setSubmitTarget(a);
                            }}
                          >
                            <Upload className="h-3.5 w-3.5" />
                            Resubmit
                          </Button>
                        )}
                      </div>
                    ) : (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => {
                          setSubmitError('');
                          setSubmitTarget(a);
                        }}
                      >
                        <Upload className="h-4 w-4" />
                        Submit Assignment
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </main>

      {/* Create Assignment Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Create Assignment"
        subtitle="Publish coursework to enrolled students"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <Alert variant="error" message={createError} />

          <Input
            id="assTitle"
            label="Assignment Title"
            placeholder="e.g. Lab 3: Binary Search Trees"
            value={createForm.title}
            onChange={(e) =>
              setCreateForm((p) => ({ ...p, title: e.target.value }))
            }
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Select
              id="assCourse"
              label="Course"
              options={courses.map((c) => ({
                value: c._id,
                label: `${c.courseCode} — ${c.courseName}`,
              }))}
              value={createForm.courseId}
              onChange={(e) =>
                setCreateForm((p) => ({ ...p, courseId: e.target.value }))
              }
            />
            <Input
              id="assDueDate"
              type="date"
              label="Due Date"
              value={createForm.dueDate}
              onChange={(e) =>
                setCreateForm((p) => ({ ...p, dueDate: e.target.value }))
              }
            />
            <Input
              id="assMaxMarks"
              type="number"
              min="1"
              max="1000"
              label="Max Marks"
              value={createForm.maxMarks}
              onChange={(e) =>
                setCreateForm((p) => ({ ...p, maxMarks: e.target.value }))
              }
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="assDesc"
              className="block text-sm font-medium text-[#252622]"
            >
              Instructions
            </label>
            <textarea
              id="assDesc"
              rows={3}
              value={createForm.description}
              onChange={(e) =>
                setCreateForm((p) => ({ ...p, description: e.target.value }))
              }
              className="w-full rounded-xl bg-[#FFFDF7] text-sm p-3.5 border border-[#E5E0D5] focus:outline-none focus:border-[#C76D4E]"
              placeholder="Assignment instructions and grading rubric..."
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-[#252622]">
              Attachment (Optional, PDF/DOCX/Image up to 5MB)
            </label>
            <input
              type="file"
              onChange={(e) => setCreateFile(e.target.files?.[0] || null)}
              className="block w-full text-xs text-[#6E6E66]"
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-[#252622]">
            <input
              type="checkbox"
              checked={createForm.allowResubmission}
              onChange={(e) =>
                setCreateForm((p) => ({
                  ...p,
                  allowResubmission: e.target.checked,
                }))
              }
              className="accent-[#C76D4E]"
            />
            Allow student resubmissions
          </label>

          <div className="pt-4 border-t border-[#E5E0D5] flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isSubmittingCreate}
            >
              Publish Assignment
            </Button>
          </div>
        </form>
      </Modal>

      {/* Student Submission Modal */}
      <Modal
        isOpen={Boolean(submitTarget)}
        onClose={() => setSubmitTarget(null)}
        title="Submit Assignment"
        subtitle={submitTarget?.title}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleStudentSubmit} className="space-y-4">
          <Alert variant="error" message={submitError} />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-[#252622]">
              Upload File (PDF, DOCX, TXT, or Image up to 5MB)
            </label>
            <input
              type="file"
              onChange={(e) => setSubmitFile(e.target.files?.[0] || null)}
              className="block w-full text-xs text-[#6E6E66]"
            />
          </div>
          <div className="pt-4 border-t border-[#E5E0D5] flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setSubmitTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isSubmittingFile}
            >
              Upload Submission
            </Button>
          </div>
        </form>
      </Modal>

      {/* Staff Submissions & Evaluation Modal */}
      <Modal
        isOpen={Boolean(evalTarget)}
        onClose={() => setEvalTarget(null)}
        title="Student Submissions"
        subtitle={
          evalTarget
            ? `${evalTarget.title} (Max ${evalTarget.maxMarks} marks)`
            : ''
        }
      >
        {evalLoading ? (
          <div className="py-10 flex items-center justify-center gap-2 text-sm text-[#6E6E66]">
            <Loader2 className="h-4 w-4 animate-spin text-[#C76D4E]" />
            <span>Loading submissions...</span>
          </div>
        ) : submissions.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#6E6E66]">
            No students have submitted this assignment yet.
          </p>
        ) : (
          <div className="space-y-4">
            {submissions.map((sub) => {
              const draft = evalDrafts[sub._id] || { marks: '', feedback: '' };
              return (
                <div
                  key={sub._id}
                  className="p-4 rounded-xl border border-[#E5E0D5] bg-[#F7F4ED]/40 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-sm">
                        {sub.student?.fullName}{' '}
                        <span className="font-mono text-xs text-[#6E6E66]">
                          ({sub.student?.rollNumber})
                        </span>
                      </p>
                      <p className="text-xs text-[#6E6E66]">
                        Submitted {new Date(sub.submittedAt).toLocaleString('en-IN')} &middot;{' '}
                        {sub.status}
                      </p>
                    </div>
                    {sub.submittedFile?.url && (
                      <a
                        href={getFileUrl(sub.submittedFile.url)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#C76D4E] hover:underline"
                      >
                        <Download className="h-3.5 w-3.5" />
                        {sub.submittedFile.originalName}
                      </a>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <input
                      type="number"
                      min="0"
                      max={evalTarget?.maxMarks || 100}
                      placeholder="Marks"
                      value={draft.marks}
                      onChange={(e) =>
                        setEvalDrafts((p) => ({
                          ...p,
                          [sub._id]: { ...draft, marks: e.target.value },
                        }))
                      }
                      className="sm:col-span-3 h-9 rounded-lg border border-[#E5E0D5] bg-[#FFFDF7] px-3 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Feedback..."
                      value={draft.feedback}
                      onChange={(e) =>
                        setEvalDrafts((p) => ({
                          ...p,
                          [sub._id]: { ...draft, feedback: e.target.value },
                        }))
                      }
                      className="sm:col-span-6 h-9 rounded-lg border border-[#E5E0D5] bg-[#FFFDF7] px-3 text-xs"
                    />
                    <Button
                      variant="secondary"
                      size="sm"
                      className="sm:col-span-3"
                      isLoading={savingEvalId === sub._id}
                      onClick={() => handleEvaluate(sub._id)}
                    >
                      Save Grade
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Modal>
    </div>
  );
}
