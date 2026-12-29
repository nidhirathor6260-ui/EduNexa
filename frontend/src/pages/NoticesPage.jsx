import { useCallback, useEffect, useState } from 'react';
import { Bell, Plus, Pencil, Trash2, Loader2 } from 'lucide-react';
import PortalHeader from '../components/layout/PortalHeader.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import Select from '../components/ui/Select.jsx';
import Modal from '../components/ui/Modal.jsx';
import Alert from '../components/ui/Alert.jsx';
import { DEPARTMENT_OPTIONS } from '../components/students/StudentFormModal.jsx';
import { noticeService } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const TARGET_ROLES = ['All', 'Student', 'Teacher', 'Admin'];
const NOTICE_STATUSES = ['Published', 'Draft', 'Archived'];

const INITIAL_FORM = {
  title: '',
  description: '',
  targetRole: 'All',
  targetDepartment: 'All',
  expiryDate: '',
  status: 'Published',
};

export default function NoticesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';

  const [notices, setNotices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const fetchNotices = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await noticeService.getAll();
      setNotices(data.notices || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load notices.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotices();
  }, [fetchNotices]);

  const openCreate = () => {
    setEditingNotice(null);
    setFormData(INITIAL_FORM);
    setFormError('');
    setIsModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingNotice(item);
    setFormData({
      title: item.title || '',
      description: item.description || '',
      targetRole: item.targetRole || 'All',
      targetDepartment: item.targetDepartment || 'All',
      expiryDate: item.expiryDate
        ? new Date(item.expiryDate).toISOString().split('T')[0]
        : '',
      status: item.status || 'Published',
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.description.trim()) {
      setFormError('Title and description are required.');
      return;
    }

    setIsSaving(true);
    setFormError('');
    try {
      const payload = {
        ...formData,
        title: formData.title.trim(),
        description: formData.description.trim(),
        expiryDate: formData.expiryDate || null,
      };
      const data = editingNotice
        ? await noticeService.update(editingNotice._id, payload)
        : await noticeService.create(payload);

      setFeedback(data.message || 'Notice saved.');
      setIsModalOpen(false);
      fetchNotices();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Unable to save notice.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await noticeService.remove(id);
      setFeedback('Notice removed.');
      fetchNotices();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete notice.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F4ED] text-[#252622]">
      <PortalHeader />

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#89977A]">
              Campus Circulars
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">
              Notice Board
            </h1>
            <p className="mt-1.5 text-sm text-[#6E6E66]">
              Official announcements from ABES Engineering College administration.
            </p>
          </div>

          {isAdmin && (
            <Button variant="primary" size="md" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Publish Notice
            </Button>
          )}
        </div>

        {feedback && <Alert variant="success" message={feedback} className="mb-6" />}
        {error && <Alert variant="error" message={error} className="mb-6" />}

        {isLoading ? (
          <Card className="py-16 flex flex-col items-center justify-center gap-3 text-[#6E6E66]">
            <Loader2 className="h-6 w-6 animate-spin text-[#C76D4E]" />
            <p className="text-sm">Loading notices...</p>
          </Card>
        ) : notices.length === 0 ? (
          <Card className="py-16 text-center">
            <Bell className="h-8 w-8 mx-auto text-[#6E6E66] mb-3" />
            <h2 className="text-base font-semibold">No notices posted</h2>
            <p className="mt-1 text-sm text-[#6E6E66]">
              There are no active circulars for your role or department right now.
            </p>
          </Card>
        ) : (
          <div className="space-y-4">
            {notices.map((item) => (
              <Card key={item._id}>
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="px-2.5 py-0.5 rounded-full font-semibold bg-[#89977A]/18 text-[#49553E]">
                        {item.targetRole === 'All' ? 'All Roles' : item.targetRole}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full font-semibold bg-[#D5AD61]/22 text-[#7A5B1F]">
                        {item.targetDepartment === 'All'
                          ? 'All Departments'
                          : item.targetDepartment}
                      </span>
                      {isAdmin && (
                        <span className="px-2.5 py-0.5 rounded-full font-semibold bg-[#34372F]/10 text-[#252622]">
                          {item.status}
                        </span>
                      )}
                      <span className="text-[#6E6E66] font-mono">
                        {new Date(item.publishDate).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-[#252622]">
                      {item.title}
                    </h2>
                    <p className="text-sm text-[#6E6E66] leading-relaxed whitespace-pre-line">
                      {item.description}
                    </p>
                  </div>

                  {isAdmin && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-[#6E6E66] hover:text-[#C76D4E] hover:bg-[#C76D4E]/10 cursor-pointer"
                        title="Edit notice"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item._id)}
                        className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-[#6E6E66] hover:text-[#9B492E] hover:bg-[#C76D4E]/12 cursor-pointer"
                        title="Delete notice"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingNotice ? 'Edit Notice' : 'Publish Notice'}
        subtitle="Target specific roles or departments across ABES Engineering College"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Alert variant="error" message={formError} />

          <Input
            id="noticeTitle"
            label="Notice Title"
            placeholder="e.g. Mid-Semester Practical Examination Schedule"
            value={formData.title}
            onChange={(e) =>
              setFormData((p) => ({ ...p, title: e.target.value }))
            }
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Select
              id="noticeRole"
              label="Target Role"
              options={TARGET_ROLES}
              value={formData.targetRole}
              onChange={(e) =>
                setFormData((p) => ({ ...p, targetRole: e.target.value }))
              }
            />
            <Select
              id="noticeDept"
              label="Target Department"
              options={['All', ...DEPARTMENT_OPTIONS]}
              value={formData.targetDepartment}
              onChange={(e) =>
                setFormData((p) => ({ ...p, targetDepartment: e.target.value }))
              }
            />
            <Select
              id="noticeStatus"
              label="Status"
              options={NOTICE_STATUSES}
              value={formData.status}
              onChange={(e) =>
                setFormData((p) => ({ ...p, status: e.target.value }))
              }
            />
          </div>

          <Input
            id="noticeExpiry"
            type="date"
            label="Expiry Date (Optional)"
            value={formData.expiryDate}
            onChange={(e) =>
              setFormData((p) => ({ ...p, expiryDate: e.target.value }))
            }
          />

          <div className="space-y-1.5">
            <label
              htmlFor="noticeDesc"
              className="block text-sm font-medium text-[#252622]"
            >
              Description
            </label>
            <textarea
              id="noticeDesc"
              rows={4}
              value={formData.description}
              onChange={(e) =>
                setFormData((p) => ({ ...p, description: e.target.value }))
              }
              className="w-full rounded-xl bg-[#FFFDF7] text-sm p-3.5 border border-[#E5E0D5] focus:outline-none focus:border-[#C76D4E]"
              placeholder="Write the full circular details..."
            />
          </div>

          <div className="pt-4 border-t border-[#E5E0D5] flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSaving}>
              {editingNotice ? 'Save Changes' : 'Publish Notice'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
