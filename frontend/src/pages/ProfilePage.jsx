import { useEffect, useState } from 'react';
import { Camera, CheckCircle2, Loader2, Save } from 'lucide-react';
import PortalHeader from '../components/layout/PortalHeader.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import Alert from '../components/ui/Alert.jsx';
import { profileService, getFileUrl } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProfilePage() {
  const { refreshUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [academic, setAcademic] = useState(null);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    address: '',
    qualification: '',
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setIsLoading(true);
      try {
        const data = await profileService.get();
        if (!mounted) return;
        setProfile(data.user);
        setAcademic(data.academicProfile);
        setFormData({
          fullName: data.user?.fullName || '',
          phone: data.academicProfile?.phone || '',
          address: data.academicProfile?.address || '',
          qualification: data.academicProfile?.qualification || '',
        });
      } catch (err) {
        if (mounted) {
          setError(err.response?.data?.message || 'Unable to load profile.');
        }
      } finally {
        if (mounted) setIsLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }

    setIsSaving(true);
    setError('');
    setNotice('');
    try {
      const data = await profileService.update(formData);
      setProfile(data.user);
      setAcademic(data.academicProfile);
      setNotice(data.message || 'Profile updated.');
      await refreshUser();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setError('');
    setNotice('');
    try {
      const fd = new FormData();
      fd.append('avatar', file);
      const data = await profileService.uploadAvatar(fd);
      setProfile(data.user);
      setNotice(data.message || 'Profile image updated.');
      await refreshUser();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload image.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F4ED] text-[#252622]">
      <PortalHeader />

      <main className="max-w-4xl mx-auto px-6 py-10">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#89977A]">
            Account Settings
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">My Profile</h1>
          <p className="mt-1.5 text-sm text-[#6E6E66]">
            Manage your ABES Engineering College personal information and avatar.
          </p>
        </div>

        {notice && <Alert variant="success" message={notice} className="mb-6" />}
        {error && <Alert variant="error" message={error} className="mb-6" />}

        {isLoading ? (
          <Card className="py-16 flex flex-col items-center justify-center gap-3 text-[#6E6E66]">
            <Loader2 className="h-6 w-6 animate-spin text-[#C76D4E]" />
            <p className="text-sm">Loading profile...</p>
          </Card>
        ) : profile ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <Card className="md:col-span-4 flex flex-col items-center text-center">
              {profile.profileImage ? (
                <img
                  src={getFileUrl(profile.profileImage)}
                  alt={profile.fullName}
                  className="h-24 w-24 rounded-2xl object-cover border border-[#E5E0D5]"
                />
              ) : (
                <div className="h-24 w-24 rounded-2xl bg-[#34372F] text-[#FFFDF7] flex items-center justify-center text-2xl font-bold font-[Manrope]">
                  {profile.fullName
                    .split(' ')
                    .map((p) => p[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase()}
                </div>
              )}

              <h2 className="mt-4 text-lg font-bold">{profile.fullName}</h2>
              <p className="text-xs text-[#6E6E66]">{profile.email}</p>
              <span className="mt-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#89977A]/18 text-[#49553E]">
                <CheckCircle2 className="h-3 w-3" />
                {profile.role} &middot; {profile.status}
              </span>

              <label className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#E5E0D5] bg-[#FFFDF7] hover:bg-[#F7F4ED] text-xs font-medium cursor-pointer transition-colors">
                {isUploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#C76D4E]" />
                ) : (
                  <Camera className="h-3.5 w-3.5 text-[#C76D4E]" />
                )}
                <span>{isUploading ? 'Uploading...' : 'Change Photo'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </label>
              <p className="mt-2 text-[11px] text-[#6E6E66]">
                PNG, JPG or WEBP up to 2MB
              </p>
            </Card>

            <Card className="md:col-span-8">
              <h2 className="text-base font-semibold mb-4">
                Personal &amp; Contact Information
              </h2>
              <form onSubmit={handleSave} className="space-y-4">
                <Input
                  id="profFullName"
                  label="Full Name"
                  value={formData.fullName}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, fullName: e.target.value }))
                  }
                />

                {academic && (
                  <>
                    <Input
                      id="profPhone"
                      label="Phone Number"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, phone: e.target.value }))
                      }
                    />
                    {profile.role === 'Student' && (
                      <Input
                        id="profAddress"
                        label="Address"
                        value={formData.address}
                        onChange={(e) =>
                          setFormData((p) => ({ ...p, address: e.target.value }))
                        }
                      />
                    )}
                    {profile.role === 'Teacher' && (
                      <Input
                        id="profQual"
                        label="Qualification"
                        value={formData.qualification}
                        onChange={(e) =>
                          setFormData((p) => ({
                            ...p,
                            qualification: e.target.value,
                          }))
                        }
                      />
                    )}
                  </>
                )}

                <div className="pt-4 border-t border-[#E5E0D5] flex justify-end">
                  <Button type="submit" variant="primary" isLoading={isSaving}>
                    <Save className="h-4 w-4" />
                    Save Profile
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        ) : null}
      </main>
    </div>
  );
}
