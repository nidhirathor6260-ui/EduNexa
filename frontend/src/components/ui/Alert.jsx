import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

const ALERT_STYLES = {
  error: {
    container: 'bg-[#C76D4E]/10 border-[#C76D4E]/30 text-[#9B492E]',
    Icon: AlertCircle,
  },
  success: {
    container: 'bg-[#89977A]/15 border-[#89977A]/35 text-[#49553E]',
    Icon: CheckCircle2,
  },
  warning: {
    container: 'bg-[#D5AD61]/15 border-[#D5AD61]/40 text-[#7A5B1F]',
    Icon: Info,
  },
};

export default function Alert({ variant = 'error', message, className = '' }) {
  if (!message) return null;

  const style = ALERT_STYLES[variant] || ALERT_STYLES.error;
  const Icon = style.Icon;

  return (
    <div
      role="alert"
      className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm ${style.container} ${className}`}
    >
      <Icon className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
