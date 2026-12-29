import { useEffect, useState } from 'react';
import Modal from '../ui/Modal.jsx';
import Input from '../ui/Input.jsx';
import Select from '../ui/Select.jsx';
import Button from '../ui/Button.jsx';
import Alert from '../ui/Alert.jsx';
import {
  DEPARTMENT_OPTIONS,
  SEMESTER_OPTIONS,
} from '../students/StudentFormModal.jsx';
import { courseService } from '../../services/api.js';

export const COURSE_STATUS_OPTIONS = ['Active', 'Inactive', 'Archived'];

const INITIAL_FORM = {
  courseName: '',
  courseCode: '',
  description: '',
  department: 'CSE',
  duration: '1 Semester',
  semester: '1',
  status: 'Active',
};

export default function CourseFormModal({
  isOpen,
  onClose,
  course = null,
  onSuccess,
}) {
  const isEditing = Boolean(course?._id);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    if (course) {
      setFormData({
        courseName: course.courseName || '',
        courseCode: course.courseCode || '',
        description: course.description || '',
        department: course.department || 'CSE',
        duration: course.duration || '1 Semester',
        semester: String(course.semester || '1'),
        status: course.status || 'Active',
      });
    } else {
      setFormData(INITIAL_FORM);
    }
    setErrors({});
    setServerError('');
  }, [isOpen, course]);

  const validate = () => {
    const nextErrors = {};
    if (!formData.courseName.trim() || formData.courseName.trim().length < 2) {
      nextErrors.courseName = 'Course name must be at least 2 characters.';
    }
    if (!formData.courseCode.trim() || formData.courseCode.trim().length < 2) {
      nextErrors.courseCode = 'Course code is required.';
    }
    if (!formData.description.trim()) {
      nextErrors.description = 'Course description is required.';
    }
    if (!formData.duration.trim()) {
      nextErrors.duration = 'Duration is required.';
    }
    return nextErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setServerError('');
    try {
      const payload = {
        ...formData,
        courseName: formData.courseName.trim(),
        courseCode: formData.courseCode.trim().toUpperCase(),
        description: formData.description.trim(),
        duration: formData.duration.trim(),
        semester: Number(formData.semester),
      };

      const data = isEditing
        ? await courseService.update(course._id, payload)
        : await courseService.create(payload);

      onSuccess(data);
      onClose();
    } catch (error) {
      setServerError(
        error.response?.data?.message || 'Unable to save course.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Course' : 'Create New Course'}
      subtitle={
        isEditing
          ? `Updating ${course.courseCode}`
          : 'Add an academic course to the ABES Engineering College catalog'
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Alert variant="error" message={serverError} />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id="courseName"
            name="courseName"
            label="Course Name"
            placeholder="e.g. Data Structures & Algorithms"
            value={formData.courseName}
            onChange={handleChange}
            error={errors.courseName}
          />
          <Input
            id="courseCode"
            name="courseCode"
            label="Course Code"
            placeholder="e.g. KCS-301"
            value={formData.courseCode}
            onChange={handleChange}
            error={errors.courseCode}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Select
            id="courseDepartment"
            name="department"
            label="Department"
            options={DEPARTMENT_OPTIONS}
            value={formData.department}
            onChange={handleChange}
          />
          <Select
            id="courseSemester"
            name="semester"
            label="Semester"
            options={SEMESTER_OPTIONS}
            value={formData.semester}
            onChange={handleChange}
          />
          <Input
            id="duration"
            name="duration"
            label="Duration"
            placeholder="e.g. 1 Semester"
            value={formData.duration}
            onChange={handleChange}
            error={errors.duration}
          />
        </div>

        <Select
          id="courseStatus"
          name="status"
          label="Course Status"
          options={COURSE_STATUS_OPTIONS}
          value={formData.status}
          onChange={handleChange}
        />

        <div className="space-y-1.5">
          <label
            htmlFor="courseDescription"
            className="block text-sm font-medium text-[#252622] tracking-tight"
          >
            Description
          </label>
          <textarea
            id="courseDescription"
            name="description"
            rows={3}
            placeholder="Brief syllabus overview and learning objectives..."
            value={formData.description}
            onChange={handleChange}
            className="w-full rounded-xl bg-[#FFFDF7] text-[#252622] text-sm p-3.5 border border-[#E5E0D5] focus:outline-none focus:ring-2 focus:ring-[#C76D4E]/25 focus:border-[#C76D4E]"
          />
          {errors.description && (
            <p className="text-xs font-medium text-[#C76D4E]" role="alert">
              {errors.description}
            </p>
          )}
        </div>

        <div className="pt-4 border-t border-[#E5E0D5] flex items-center justify-end gap-3">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            {isEditing ? 'Save Changes' : 'Create Course'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
