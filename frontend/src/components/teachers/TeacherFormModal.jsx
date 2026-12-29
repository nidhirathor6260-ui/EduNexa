import { useEffect, useState } from 'react';
import Modal from '../ui/Modal.jsx';
import Input from '../ui/Input.jsx';
import Select from '../ui/Select.jsx';
import Button from '../ui/Button.jsx';
import Alert from '../ui/Alert.jsx';
import { DEPARTMENT_OPTIONS } from '../students/StudentFormModal.jsx';
import { teacherService } from '../../services/api.js';

export const EMPLOYMENT_STATUS_OPTIONS = ['Active', 'On Leave', 'Resigned'];

const INITIAL_FORM = {
  fullName: '',
  email: '',
  phone: '',
  employeeId: '',
  department: 'CSE',
  qualification: '',
  experience: '0',
  joiningDate: new Date().toISOString().split('T')[0],
  employmentStatus: 'Active',
  profileImage: '',
};

const toDateInput = (value) => {
  if (!value) return '';
  return new Date(value).toISOString().split('T')[0];
};

export default function TeacherFormModal({
  isOpen,
  onClose,
  teacher = null,
  onSuccess,
}) {
  const isEditing = Boolean(teacher?._id);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    if (teacher) {
      setFormData({
        fullName: teacher.fullName || '',
        email: teacher.email || '',
        phone: teacher.phone || '',
        employeeId: teacher.employeeId || '',
        department: teacher.department || 'CSE',
        qualification: teacher.qualification || '',
        experience: String(teacher.experience ?? 0),
        joiningDate: toDateInput(teacher.joiningDate),
        employmentStatus: teacher.employmentStatus || 'Active',
        profileImage: teacher.profileImage || '',
      });
    } else {
      setFormData({
        ...INITIAL_FORM,
        joiningDate: new Date().toISOString().split('T')[0],
      });
    }
    setErrors({});
    setServerError('');
  }, [isOpen, teacher]);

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
    if (!formData.employeeId.trim() || formData.employeeId.trim().length < 3) {
      nextErrors.employeeId = 'Employee ID must be at least 3 characters.';
    }
    if (!formData.qualification.trim()) {
      nextErrors.qualification = 'Qualification is required.';
    }
    const exp = Number(formData.experience);
    if (Number.isNaN(exp) || exp < 0 || exp > 60) {
      nextErrors.experience = 'Experience must be between 0 and 60 years.';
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
        employeeId: formData.employeeId.trim().toUpperCase(),
        qualification: formData.qualification.trim(),
        experience: Number(formData.experience),
      };

      const data = isEditing
        ? await teacherService.update(teacher._id, payload)
        : await teacherService.create(payload);

      onSuccess(data);
      onClose();
    } catch (error) {
      setServerError(
        error.response?.data?.message || 'Unable to save teacher record.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Faculty Record' : 'Add New Faculty Member'}
      subtitle={
        isEditing
          ? `Updating profile for ${teacher.employeeId}`
          : 'Onboard a new faculty member at ABES Engineering College'
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Alert variant="error" message={serverError} />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id="teacherFullName"
            name="fullName"
            label="Full Name"
            placeholder="e.g. Dr. Meera Nair"
            value={formData.fullName}
            onChange={handleChange}
            error={errors.fullName}
          />
          <Input
            id="employeeId"
            name="employeeId"
            label="Employee ID"
            placeholder="e.g. ABES-FAC-104"
            value={formData.employeeId}
            onChange={handleChange}
            error={errors.employeeId}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id="teacherEmail"
            name="email"
            type="email"
            label="Institutional Email"
            placeholder="faculty@abes.ac.in"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
          />
          <Input
            id="teacherPhone"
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
            id="teacherDepartment"
            name="department"
            label="Department"
            options={DEPARTMENT_OPTIONS}
            value={formData.department}
            onChange={handleChange}
          />
          <Input
            id="qualification"
            name="qualification"
            label="Qualification"
            placeholder="e.g. Ph.D. Computer Science"
            value={formData.qualification}
            onChange={handleChange}
            error={errors.qualification}
          />
          <Input
            id="experience"
            name="experience"
            type="number"
            min="0"
            max="60"
            label="Experience (Years)"
            value={formData.experience}
            onChange={handleChange}
            error={errors.experience}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            id="joiningDate"
            name="joiningDate"
            type="date"
            label="Joining Date"
            value={formData.joiningDate}
            onChange={handleChange}
          />
          <Select
            id="employmentStatus"
            name="employmentStatus"
            label="Employment Status"
            options={EMPLOYMENT_STATUS_OPTIONS}
            value={formData.employmentStatus}
            onChange={handleChange}
          />
          <Input
            id="teacherProfileImage"
            name="profileImage"
            label="Profile Image URL (Optional)"
            placeholder="https://..."
            value={formData.profileImage}
            onChange={handleChange}
          />
        </div>

        <div className="pt-4 border-t border-[#E5E0D5] flex items-center justify-end gap-3">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            {isEditing ? 'Save Changes' : 'Add Faculty'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
