import { useEffect, useState } from 'react';
import Modal from '../ui/Modal.jsx';
import Input from '../ui/Input.jsx';
import Select from '../ui/Select.jsx';
import Button from '../ui/Button.jsx';
import Alert from '../ui/Alert.jsx';
import { studentService } from '../../services/api.js';

export const DEPARTMENT_OPTIONS = [
  'CSE',
  'CSE-AIML',
  'CSE-DS',
  'ECE',
  'ELCE',
  'ME',
  'MCA',
  'MBA',
  'BCA',
];

export const COURSE_OPTIONS = ['B.Tech', 'M.Tech', 'MCA', 'MBA', 'BCA'];
export const GENDER_OPTIONS = ['Male', 'Female', 'Other'];
export const STATUS_OPTIONS = ['Active', 'On Leave', 'Graduated', 'Suspended'];
export const SEMESTER_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8].map((sem) => ({
  value: String(sem),
  label: `Semester ${sem}`,
}));

const INITIAL_FORM = {
  fullName: '',
  email: '',
  phone: '',
  rollNumber: '',
  dateOfBirth: '',
  gender: 'Male',
  address: '',
  department: 'CSE',
  course: 'B.Tech',
  semester: '1',
  admissionDate: new Date().toISOString().split('T')[0],
  enrollmentStatus: 'Active',
  profileImage: '',
};

const toDateInput = (value) => {
  if (!value) return '';
  return new Date(value).toISOString().split('T')[0];
};

export default function StudentFormModal({
  isOpen,
  onClose,
  student = null,
  onSuccess,
}) {
  const isEditing = Boolean(student?._id);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    if (student) {
      setFormData({
        fullName: student.fullName || '',
        email: student.email || '',
        phone: student.phone || '',
        rollNumber: student.rollNumber || '',
        dateOfBirth: toDateInput(student.dateOfBirth),
        gender: student.gender || 'Male',
        address: student.address || '',
        department: student.department || 'CSE',
        course: student.course || 'B.Tech',
        semester: String(student.semester || '1'),
        admissionDate: toDateInput(student.admissionDate),
        enrollmentStatus: student.enrollmentStatus || 'Active',
        profileImage: student.profileImage || '',
      });
    } else {
      setFormData({
        ...INITIAL_FORM,
        admissionDate: new Date().toISOString().split('T')[0],
      });
    }
    setErrors({});
    setServerError('');
  }, [isOpen, student]);

  const validate = () => {
    const nextErrors = {};
    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      nextErrors.fullName = 'Full name must be at least 2 characters.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!/^[0-9+\-\s()]{10,15}$/.test(formData.phone.trim())) {
      nextErrors.phone = 'Enter a valid 10-15 digit phone number.';
    }
    if (!formData.rollNumber.trim() || formData.rollNumber.trim().length < 3) {
      nextErrors.rollNumber = 'Roll number must be at least 3 characters.';
    }
    if (!formData.dateOfBirth) {
      nextErrors.dateOfBirth = 'Date of birth is required.';
    }
    if (!formData.address.trim()) {
      nextErrors.address = 'Address is required.';
    }
    if (!formData.admissionDate) {
      nextErrors.admissionDate = 'Admission date is required.';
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
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        rollNumber: formData.rollNumber.trim().toUpperCase(),
        address: formData.address.trim(),
        semester: Number(formData.semester),
      };

      const data = isEditing
        ? await studentService.update(student._id, payload)
        : await studentService.create(payload);

      onSuccess(data);
      onClose();
    } catch (error) {
      setServerError(
        error.response?.data?.message || 'Unable to save student record.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Student Record' : 'Add New Student'}
      subtitle={
        isEditing
          ? `Updating academic record for ${student.rollNumber}`
          : 'Enroll a new student into ABES Engineering College'
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Alert variant="error" message={serverError} />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id="fullName"
            name="fullName"
            label="Full Name"
            placeholder="e.g. Riya Verma"
            value={formData.fullName}
            onChange={handleChange}
            error={errors.fullName}
          />
          <Input
            id="rollNumber"
            name="rollNumber"
            label="Roll Number"
            placeholder="e.g. 2026CS101"
            value={formData.rollNumber}
            onChange={handleChange}
            error={errors.rollNumber}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id="email"
            name="email"
            type="email"
            label="Email Address"
            placeholder="student@abes.ac.in"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
          />
          <Input
            id="phone"
            name="phone"
            label="Phone Number"
            placeholder="e.g. 9876543210"
            value={formData.phone}
            onChange={handleChange}
            error={errors.phone}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Select
            id="department"
            name="department"
            label="Department"
            options={DEPARTMENT_OPTIONS}
            value={formData.department}
            onChange={handleChange}
          />
          <Select
            id="course"
            name="course"
            label="Course"
            options={COURSE_OPTIONS}
            value={formData.course}
            onChange={handleChange}
          />
          <Select
            id="semester"
            name="semester"
            label="Semester"
            options={SEMESTER_OPTIONS}
            value={formData.semester}
            onChange={handleChange}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            id="dateOfBirth"
            name="dateOfBirth"
            type="date"
            label="Date of Birth"
            value={formData.dateOfBirth}
            onChange={handleChange}
            error={errors.dateOfBirth}
          />
          <Select
            id="gender"
            name="gender"
            label="Gender"
            options={GENDER_OPTIONS}
            value={formData.gender}
            onChange={handleChange}
          />
          <Input
            id="admissionDate"
            name="admissionDate"
            type="date"
            label="Admission Date"
            value={formData.admissionDate}
            onChange={handleChange}
            error={errors.admissionDate}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            id="enrollmentStatus"
            name="enrollmentStatus"
            label="Enrollment Status"
            options={STATUS_OPTIONS}
            value={formData.enrollmentStatus}
            onChange={handleChange}
          />
          <Input
            id="profileImage"
            name="profileImage"
            label="Profile Image URL (Optional)"
            placeholder="https://..."
            value={formData.profileImage}
            onChange={handleChange}
          />
        </div>

        <Input
          id="address"
          name="address"
          label="Residential Address"
          placeholder="Street, City, State"
          value={formData.address}
          onChange={handleChange}
          error={errors.address}
        />

        <div className="pt-4 border-t border-[#E5E0D5] flex items-center justify-end gap-3">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            {isEditing ? 'Save Changes' : 'Create Student'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
