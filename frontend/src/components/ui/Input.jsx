import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function Input({
  id,
  label,
  type = 'text',
  icon: Icon,
  error,
  helperText,
  className = '',
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword && showPassword ? 'text' : type;

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-[#252622] tracking-tight"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#6E6E66]">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </div>
        )}
        <input
          id={id}
          type={inputType}
          className={[
            'w-full h-11 rounded-xl bg-[#FFFDF7] text-[#252622] text-sm placeholder:text-[#9A988E]',
            'border transition-colors duration-200',
            'focus:outline-none focus:ring-2 focus:ring-[#C76D4E]/25 focus:border-[#C76D4E]',
            Icon ? 'pl-10' : 'pl-3.5',
            isPassword ? 'pr-11' : 'pr-3.5',
            error
              ? 'border-[#C76D4E] bg-[#C76D4E]/[0.03]'
              : 'border-[#E5E0D5] hover:border-[#CFC9BC]',
          ].join(' ')}
          aria-invalid={Boolean(error)}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-[#6E6E66] hover:text-[#252622] transition-colors cursor-pointer"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>
      {error ? (
        <p className="text-xs font-medium text-[#C76D4E]" role="alert">
          {error}
        </p>
      ) : helperText ? (
        <p className="text-xs text-[#6E6E66]">{helperText}</p>
      ) : null}
    </div>
  );
}
