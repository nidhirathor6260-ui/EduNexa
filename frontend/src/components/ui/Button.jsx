import { Loader2 } from 'lucide-react';

const VARIANT_CLASSES = {
  primary:
    'bg-[#C76D4E] text-[#FFFDF7] hover:bg-[#B55D3F] active:bg-[#A35236] border border-transparent shadow-sm',
  secondary:
    'bg-[#252622] text-[#FFFDF7] hover:bg-[#34372F] active:bg-[#1C1D1A] border border-transparent shadow-sm',
  sage:
    'bg-[#89977A] text-[#FFFDF7] hover:bg-[#768567] active:bg-[#667458] border border-transparent shadow-sm',
  outline:
    'bg-[#FFFDF7] text-[#252622] border border-[#E5E0D5] hover:bg-[#F7F4ED] hover:border-[#D5CFC2]',
  ghost:
    'bg-transparent text-[#252622] hover:bg-[#E5E0D5]/50 border border-transparent',
};

const SIZE_CLASSES = {
  sm: 'h-9 px-3.5 text-sm rounded-lg',
  md: 'h-11 px-5 text-sm font-medium rounded-xl',
  lg: 'h-12 px-6 text-base font-medium rounded-xl',
};

export default function Button({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  fullWidth = false,
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={[
        'inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 cursor-pointer',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C76D4E]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F4ED]',
        'disabled:opacity-55 disabled:cursor-not-allowed',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
