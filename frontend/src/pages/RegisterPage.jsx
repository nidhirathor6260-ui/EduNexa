import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, GraduationCap, BookOpen, ArrowRight } from 'lucide-react';
import AuthLayout from '../components/layout/AuthLayout.jsx';
import Card from '../components/ui/Card.jsx';
import Input from '../components/ui/Input.jsx';
import Button from '../components/ui/Button.jsx';
import Alert from '../components/ui/Alert.jsx';
import { useAuth, getDashboardPathForRole } from '../context/AuthContext.jsx';

const ROLE_OPTIONS = [
  {
    value: 'Student',
    label: 'Student',
    description: 'Access courses, grades, and schedules',
    icon: GraduationCap,
  },
  {
    value: 'Teacher',
    label: 'Faculty',
    description: 'Manage classes, attendance, and grading',
    icon: BookOpen,
  },
];

export default function RegisterPage() {
  const { register, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'Student',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated && user) {
    return <Navigate to={getDashboardPathForRole(user.role)} replace />;
  }

  const validate = () => {
    const errors = {};
    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      errors.fullName = 'Full name must be at least 2 characters.';
    }
    if (!formData.email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!formData.password || formData.password.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    }
    if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }
    return errors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    setServerError('');
    try {
      const data = await register({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role: formData.role,
      });
      navigate(getDashboardPathForRole(data.user.role), { replace: true });
    } catch (error) {
      setServerError(
        error.response?.data?.message || 'Registration failed. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Portal Registration"
      subtitle="Activate your ABES Engineering College account as a Student or Faculty member."
    >
      <Card>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Alert variant="error" message={serverError} />

          <div className="space-y-1.5">
            <span className="block text-sm font-medium text-[#252622]">
              I am registering as
            </span>
            <div className="grid grid-cols-2 gap-3">
              {ROLE_OPTIONS.map(({ value, label, description, icon: Icon }) => {
                const selected = formData.role === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, role: value }))}
                    className={[
                      'text-left p-3 rounded-xl border transition-all duration-200 cursor-pointer',
                      selected
                        ? 'border-[#C76D4E] bg-[#C76D4E]/[0.06] ring-1 ring-[#C76D4E]'
                        : 'border-[#E5E0D5] bg-[#FFFDF7] hover:border-[#CFC9BC]',
                    ].join(' ')}
                  >
                    <div className="flex items-center gap-2">
                      <Icon
                        className={`h-4 w-4 ${selected ? 'text-[#C76D4E]' : 'text-[#6E6E66]'}`}
                        aria-hidden="true"
                      />
                      <span className="text-sm font-semibold text-[#252622]">
                        {label}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-[#6E6E66]">
                      {description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <Input
            id="fullName"
            name="fullName"
            type="text"
            label="Full name"
            placeholder="e.g. Aarav Sharma"
            icon={User}
            value={formData.fullName}
            onChange={handleChange}
            error={fieldErrors.fullName}
            autoComplete="name"
          />

          <Input
            id="email"
            name="email"
            type="email"
            label="Institutional Email"
            placeholder="name@abes.ac.in"
            icon={Mail}
            value={formData.email}
            onChange={handleChange}
            error={fieldErrors.email}
            autoComplete="email"
          />

          <Input
            id="password"
            name="password"
            type="password"
            label="Password"
            placeholder="Minimum 8 characters"
            icon={Lock}
            value={formData.password}
            onChange={handleChange}
            error={fieldErrors.password}
            autoComplete="new-password"
          />

          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            label="Confirm password"
            placeholder="Re-enter your password"
            icon={Lock}
            value={formData.confirmPassword}
            onChange={handleChange}
            error={fieldErrors.confirmPassword}
            autoComplete="new-password"
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            isLoading={isSubmitting}
            className="mt-2"
          >
            Create account
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </form>

        <div className="mt-6 pt-6 border-t border-[#E5E0D5] text-center text-sm text-[#6E6E66]">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-[#C76D4E] hover:text-[#B55D3F] transition-colors"
          >
            Sign in
          </Link>
        </div>
      </Card>
    </AuthLayout>
  );
}
