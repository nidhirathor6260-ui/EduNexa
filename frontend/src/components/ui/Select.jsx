export default function Select({
  id,
  label,
  options = [],
  placeholder,
  error,
  className = '',
  ...props
}) {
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
      <select
        id={id}
        className={[
          'w-full h-11 rounded-xl bg-[#FFFDF7] text-[#252622] text-sm px-3.5',
          'border transition-colors duration-200',
          'focus:outline-none focus:ring-2 focus:ring-[#C76D4E]/25 focus:border-[#C76D4E]',
          error
            ? 'border-[#C76D4E] bg-[#C76D4E]/[0.03]'
            : 'border-[#E5E0D5] hover:border-[#CFC9BC]',
        ].join(' ')}
        aria-invalid={Boolean(error)}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => {
          const value = typeof opt === 'object' ? opt.value : opt;
          const text = typeof opt === 'object' ? opt.label : opt;
          return (
            <option key={value} value={value}>
              {text}
            </option>
          );
        })}
      </select>
      {error && (
        <p className="text-xs font-medium text-[#C76D4E]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
