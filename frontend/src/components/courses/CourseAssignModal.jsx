import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import Modal from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';
import Alert from '../ui/Alert.jsx';
import {
  courseService,
  teacherService,
  studentService,
} from '../../services/api.js';

export default function CourseAssignModal({
  isOpen,
  onClose,
  course,
  mode = 'teachers',
  onSuccess,
}) {
  const isTeachers = mode === 'teachers';
  const [items, setItems] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen || !course) return;

    const existing = isTeachers
      ? (course.assignedTeachers || []).map((t) => (typeof t === 'object' ? t._id : t))
      : (course.enrolledStudents || []).map((s) => (typeof s === 'object' ? s._id : s));
    setSelectedIds(existing);
    setError('');

    let mounted = true;
    const load = async () => {
      setIsLoading(true);
      try {
        if (isTeachers) {
          const data = await teacherService.getAll({ limit: 50 });
          if (mounted) setItems(data.teachers || []);
        } else {
          const data = await studentService.getAll({ limit: 50 });
          if (mounted) setItems(data.students || []);
        }
      } catch (err) {
        if (mounted) {
          setError(err.response?.data?.message || 'Failed to load list.');
        }
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, [isOpen, course, isTeachers]);

  const toggleId = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError('');
    try {
      const data = isTeachers
        ? await courseService.assignTeachers(course._id, selectedIds)
        : await courseService.enrollStudents(course._id, selectedIds);
      onSuccess(data);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update assignments.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isTeachers ? 'Assign Faculty to Course' : 'Enroll Students in Course'}
      subtitle={course ? `${course.courseCode} — ${course.courseName}` : ''}
      maxWidth="max-w-lg"
    >
      <div className="space-y-4">
        <Alert variant="error" message={error} />

        {isLoading ? (
          <div className="py-10 flex items-center justify-center gap-2 text-sm text-[#6E6E66]">
            <Loader2 className="h-4 w-4 animate-spin text-[#C76D4E]" />
            <span>Loading {isTeachers ? 'faculty' : 'students'}...</span>
          </div>
        ) : items.length === 0 ? (
          <p className="text-sm text-[#6E6E66] py-6 text-center">
            No {isTeachers ? 'faculty members' : 'students'} available to assign.
          </p>
        ) : (
          <div className="max-h-72 overflow-y-auto divide-y divide-[#E5E0D5] border border-[#E5E0D5] rounded-xl">
            {items.map((item) => {
              const checked = selectedIds.includes(item._id);
              return (
                <label
                  key={item._id}
                  className="flex items-center justify-between px-4 py-3 hover:bg-[#F7F4ED]/60 cursor-pointer text-sm"
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleId(item._id)}
                      className="h-4 w-4 accent-[#C76D4E] rounded"
                    />
                    <div>
                      <span className="font-medium text-[#252622] block">
                        {item.fullName}
                      </span>
                      <span className="text-xs text-[#6E6E66]">
                        {isTeachers ? item.employeeId : item.rollNumber} &middot;{' '}
                        {item.department}
                      </span>
                    </div>
                  </div>
                </label>
              );
            })}
          </div>
        )}

        <div className="pt-4 border-t border-[#E5E0D5] flex items-center justify-between">
          <span className="text-xs text-[#6E6E66]">
            {selectedIds.length} selected
          </span>
          <div className="flex items-center gap-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={handleSave}
              isLoading={isSaving}
            >
              Save Changes
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
