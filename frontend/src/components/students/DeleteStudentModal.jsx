import { useState } from 'react';
import Modal from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';
import Alert from '../ui/Alert.jsx';
import { studentService } from '../../services/api.js';

export default function DeleteStudentModal({
  isOpen,
  onClose,
  student,
  onDeleted,
}) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState('');

  if (!student) return null;

  const handleDelete = async () => {
    setIsDeleting(true);
    setError('');
    try {
      await studentService.remove(student._id);
      onDeleted(student);
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to delete student record.'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Remove Student Record"
      subtitle="This action permanently deletes the student record."
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        <Alert variant="error" message={error} />

        <p className="text-sm text-[#252622] leading-relaxed">
          Are you sure you want to delete{' '}
          <span className="font-semibold">{student.fullName}</span> (
          <span className="font-mono text-xs">{student.rollNumber}</span>)? This
          cannot be undone.
        </p>

        <div className="pt-4 border-t border-[#E5E0D5] flex items-center justify-end gap-3">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={handleDelete}
            isLoading={isDeleting}
          >
            Delete Student
          </Button>
        </div>
      </div>
    </Modal>
  );
}
